import { IdGenerator } from "../../types/id-generator.type"
import { SYNC_PAIRING_TTL_MS, SYNC_PROTOCOL_VERSION, SyncPlatform } from "../constants/sync.constants"
import {
	base64ToBytes,
	bytesToBase64,
	computePinProof,
	constantTimeEqual,
	decryptJson,
	defaultRandomBytes,
	derivePairingKey,
	deriveSharedSecret,
	encryptJson,
	generateGroupSecret,
	generateKeyPair,
	KeyPair,
	RandomBytesFn,
} from "../helpers/sync-crypto.helper"
import { LocalSyncAddress } from "../interfaces/lan-sync-transport.interface"
import {
	PairRequest,
	PairRequestSchema,
	PairResponse,
	PairResponseSchema,
	PairSecretPayload,
	PairSecretPayloadSchema,
} from "../schemas/sync-protocol.schema"

export interface ActivePairingSession {
	sessionId: string
	pin: string
	formattedPin: string
	expiresAt: number
	qrPayload: string
	hostKeyPair: KeyPair
	address: LocalSyncAddress | null
}

export interface PairingQrData {
	sessionId: string
	host: string
	port: number
	pin: string
	deviceId: string
	deviceName: string
}

export interface HostGroupInfo {
	deviceId: string
	deviceName: string
	platform: SyncPlatform
	syncGroupId: string
	groupSecretB64: string
}

export interface PairRequestResult {
	response: PairResponse
	peer: {
		deviceId: string
		deviceName: string
		platform: SyncPlatform
	}
	group: {
		syncGroupId: string
		groupSecretB64: string
	}
}

export interface PairingServiceOptions {
	generateId?: IdGenerator
	nowMs?: () => number
	randomBytes?: RandomBytesFn
	ttlMs?: number
}

function generateSixDigitPin(randomBytes: RandomBytesFn): string {
	const bytes = randomBytes(4)
	const value = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0
	return String(value % 1_000_000).padStart(6, "0")
}

export function formatPairingPin(pin: string): string {
	const digits = pin.replace(/\D/g, "").slice(0, 6)
	if (digits.length <= 3) return digits
	return `${digits.slice(0, 3)}-${digits.slice(3)}`
}

export function buildPairingQrUri(data: PairingQrData): string {
	const params = new URLSearchParams({
		s: data.sessionId,
		h: data.host,
		p: String(data.port),
		pin: data.pin,
		id: data.deviceId,
		n: data.deviceName,
	})
	return `cashfluence://pair?${params.toString()}`
}

export function parsePairingQrUri(uri: string): PairingQrData | null {
	try {
		if (!uri.startsWith("cashfluence://pair?")) return null
		const query = uri.slice("cashfluence://pair?".length)
		const params = new URLSearchParams(query)
		const sessionId = params.get("s")
		const host = params.get("h")
		const port = Number.parseInt(params.get("p") ?? "", 10)
		const pin = params.get("pin")
		const deviceId = params.get("id")
		const deviceName = params.get("n") ?? "Dispositivo"

		if (!sessionId || !host || !Number.isInteger(port) || port <= 0 || port > 65535 || !pin || !deviceId) {
			return null
		}

		return {
			sessionId,
			host,
			port,
			pin: pin.replace(/\D/g, ""),
			deviceId,
			deviceName,
		}
	} catch {
		return null
	}
}

export class PairingService {
	private activeSession: ActivePairingSession | null = null
	private lastCompletedPair: {
		sessionId: string
		deviceId: string
		result: PairRequestResult
		expiresAt: number
	} | null = null
	private readonly generateId: IdGenerator
	private readonly nowMs: () => number
	private readonly randomBytes: RandomBytesFn
	private readonly ttlMs: number

	constructor(options: PairingServiceOptions = {}) {
		this.generateId = options.generateId ?? (() => globalThis.crypto.randomUUID())
		this.nowMs = options.nowMs ?? (() => Date.now())
		this.randomBytes = options.randomBytes ?? defaultRandomBytes
		this.ttlMs = options.ttlMs ?? SYNC_PAIRING_TTL_MS
	}

	startSession(params: {
		deviceId: string
		deviceName: string
		address: LocalSyncAddress | null
	}): ActivePairingSession {
		const sessionId = this.generateId()
		const pin = generateSixDigitPin(this.randomBytes)
		const hostKeyPair = generateKeyPair(this.randomBytes)
		const expiresAt = this.nowMs() + this.ttlMs

		const qrPayload = params.address
			? buildPairingQrUri({
					sessionId,
					host: params.address.host,
					port: params.address.port,
					pin,
					deviceId: params.deviceId,
					deviceName: params.deviceName,
				})
			: ""

		this.activeSession = {
			sessionId,
			pin,
			formattedPin: formatPairingPin(pin),
			expiresAt,
			qrPayload,
			hostKeyPair,
			address: params.address,
		}

		return this.activeSession
	}

	getActiveSession(): ActivePairingSession | null {
		if (!this.activeSession) return null
		if (this.nowMs() > this.activeSession.expiresAt) {
			this.activeSession = null
			return null
		}
		return this.activeSession
	}

	cancelSession(): void {
		this.activeSession = null
	}

	createPairRequest(params: {
		sessionId?: string
		deviceId: string
		deviceName: string
		platform: SyncPlatform
		pin: string
	}): { request: PairRequest; clientKeyPair: KeyPair } {
		const clientKeyPair = generateKeyPair(this.randomBytes)
		const request: PairRequest = {
			protocolVersion: SYNC_PROTOCOL_VERSION,
			...(params.sessionId ? { sessionId: params.sessionId } : {}),
			deviceId: params.deviceId,
			deviceName: params.deviceName,
			platform: params.platform,
			publicKeyB64: bytesToBase64(clientKeyPair.publicKey),
			pinProof: params.pin.replace(/\D/g, ""),
		}
		return { request, clientKeyPair }
	}

	createEncryptedPairRequest(params: {
		sessionId: string
		deviceId: string
		deviceName: string
		platform: SyncPlatform
		pin: string
		hostPublicKeyB64?: string
	}): { request: PairRequest; clientKeyPair: KeyPair } {
		const clientKeyPair = generateKeyPair(this.randomBytes)
		const normalizedPin = params.pin.replace(/\D/g, "")
		const pinProof = params.hostPublicKeyB64
			? computePinProof(
					derivePairingKey(
						deriveSharedSecret(clientKeyPair.privateKey, base64ToBytes(params.hostPublicKeyB64)),
						normalizedPin
					),
					params.deviceId
				)
			: computePinProof(derivePairingKey(new Uint8Array(32), normalizedPin), params.deviceId)

		const request: PairRequest = {
			protocolVersion: SYNC_PROTOCOL_VERSION,
			sessionId: params.sessionId,
			deviceId: params.deviceId,
			deviceName: params.deviceName,
			platform: params.platform,
			publicKeyB64: bytesToBase64(clientKeyPair.publicKey),
			pinProof,
		}
		return { request, clientKeyPair }
	}

	handlePairRequest(
		rawRequest: unknown,
		host: {
			deviceId: string
			deviceName: string
			platform: SyncPlatform
			syncGroupId: string | null
			groupSecretB64: string | null
		}
	): PairRequestResult {
		const request = PairRequestSchema.parse(rawRequest)

		if (
			this.lastCompletedPair &&
			this.nowMs() <= this.lastCompletedPair.expiresAt &&
			this.lastCompletedPair.deviceId === request.deviceId &&
			(!request.sessionId || this.lastCompletedPair.sessionId === request.sessionId)
		) {
			return this.lastCompletedPair.result
		}

		const session = this.getActiveSession()
		if (!session) {
			throw new Error("Nenhuma sessão de pareamento ativa ou sessão expirada.")
		}

		if (request.sessionId && request.sessionId !== session.sessionId) {
			throw new Error("Sessão de pareamento inválida.")
		}

		const normalizedPin = session.pin.replace(/\D/g, "")
		const clientPublicKey = base64ToBytes(request.publicKeyB64)
		const sharedSecret = deriveSharedSecret(session.hostKeyPair.privateKey, clientPublicKey)
		const pairingKey = derivePairingKey(sharedSecret, normalizedPin)

		const expectedFallbackProof = computePinProof(
			derivePairingKey(new Uint8Array(32), normalizedPin),
			request.deviceId
		)
		const expectedEcdhProof = computePinProof(pairingKey, request.deviceId)

		const isPinValid =
			constantTimeEqual(request.pinProof, expectedEcdhProof) ||
			constantTimeEqual(request.pinProof, expectedFallbackProof) ||
			constantTimeEqual(request.pinProof, normalizedPin)

		if (!isPinValid) {
			throw new Error("Código de pareamento incorreto.")
		}

		const syncGroupId = host.syncGroupId ?? this.generateId()
		const groupSecretB64 = host.groupSecretB64 ?? generateGroupSecret(this.randomBytes)

		const secretPayload: PairSecretPayload = {
			syncGroupId,
			groupSecretB64,
			hostDeviceId: host.deviceId,
			hostDeviceName: host.deviceName,
			hostPlatform: host.platform,
		}

		const encryptedPayload = encryptJson(secretPayload, pairingKey, this.randomBytes)
		const response: PairResponse = {
			protocolVersion: SYNC_PROTOCOL_VERSION,
			hostPublicKeyB64: bytesToBase64(session.hostKeyPair.publicKey),
			encryptedPayload,
		}

		this.activeSession = null

		const result: PairRequestResult = {
			response,
			peer: {
				deviceId: request.deviceId,
				deviceName: request.deviceName,
				platform: request.platform,
			},
			group: {
				syncGroupId,
				groupSecretB64,
			},
		}

		this.lastCompletedPair = {
			sessionId: session.sessionId,
			deviceId: request.deviceId,
			result,
			expiresAt: this.nowMs() + 15_000,
		}

		return result
	}

	completePairingFromResponse(rawResponse: unknown, clientKeyPair: KeyPair, pin: string): PairSecretPayload {
		const response = PairResponseSchema.parse(rawResponse)
		const hostPublicKey = base64ToBytes(response.hostPublicKeyB64)
		const sharedSecret = deriveSharedSecret(clientKeyPair.privateKey, hostPublicKey)
		const pairingKey = derivePairingKey(sharedSecret, pin)

		const decrypted = decryptJson<unknown>(response.encryptedPayload, pairingKey)
		return PairSecretPayloadSchema.parse(decrypted)
	}
}
