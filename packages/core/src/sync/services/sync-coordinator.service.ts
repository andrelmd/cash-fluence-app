import { Logger } from "../../logger/interfaces/logger.interface"
import { IdGenerator } from "../../types/id-generator.type"
import {
	SYNC_AUTO_DEBOUNCE_MS,
	SYNC_EXCHANGE_ENDPOINT,
	SYNC_PAIR_ENDPOINT,
	SYNC_PROTOCOL_VERSION,
	SyncPlatform,
} from "../constants/sync.constants"
import { SyncDeviceState } from "../entities/sync-device-state.model"
import { SyncPeer } from "../entities/sync-peer.model"
import { SyncPeerRepository } from "../entities/sync-peer-repository"
import { SyncStateRepository } from "../entities/sync-state-repository"
import { HlcClock, maxHlc } from "../helpers/hlc-clock.helper"
import {
	computeGroupHash,
	decryptJsonWithGroupSecret,
	defaultRandomBytes,
	encryptJsonWithGroupSecret,
	RandomBytesFn,
} from "../helpers/sync-crypto.helper"
import {
	DiscoveredPeer,
	IncomingSyncRequest,
	LanSyncTransport,
	LocalSyncAddress,
	OutgoingSyncResponse,
} from "../interfaces/lan-sync-transport.interface"
import {
	SyncExchangePayload,
	SyncExchangePayloadSchema,
	SyncExchangeResponsePayload,
	SyncExchangeResponsePayloadSchema,
	SyncWireEnvelope,
	SyncWireEnvelopeSchema,
} from "../schemas/sync-protocol.schema"
import { ActivePairingSession, PairingService } from "./pairing.service"
import { SyncEngine } from "./sync-engine.service"

export interface SyncStatusSnapshot {
	isRunning: boolean
	isSyncing: boolean
	deviceState: SyncDeviceState | null
	localAddress: LocalSyncAddress | null
	peers: SyncPeer[]
	onlinePeerIds: string[]
	pairingCandidates: DiscoveredPeer[]
	activePairingSession: ActivePairingSession | null
	lastPairedEvent: { deviceId: string; deviceName: string; at: number } | null
	lastSyncAt: string | null
	lastError: string | null
}

export type SyncStatusListener = (snapshot: SyncStatusSnapshot) => void
export type DataChangedListener = () => void

export interface SyncCoordinatorOptions {
	stateRepository: SyncStateRepository
	peerRepository: SyncPeerRepository
	syncEngine: SyncEngine
	pairingService: PairingService
	transport: LanSyncTransport
	logger: Logger
	platform: SyncPlatform
	defaultDeviceName: string
	generateId?: IdGenerator
	randomBytes?: RandomBytesFn
	now?: () => Date
}

export class SyncCoordinator {
	private isRunning = false
	private startPromise: Promise<void> | null = null
	private isSyncing = false
	private deviceState: SyncDeviceState | null = null
	private localAddress: LocalSyncAddress | null = null
	private peers: SyncPeer[] = []
	private onlinePeers = new Map<string, DiscoveredPeer>()
	private pairingCandidates = new Map<string, DiscoveredPeer>()
	private lastPairedEvent: { deviceId: string; deviceName: string; at: number } | null = null
	private lastSyncAt: string | null = null
	private lastError: string | null = null
	private clock: HlcClock | null = null
	private debounceTimer: ReturnType<typeof setTimeout> | null = null
	private unsubscribers: (() => void)[] = []
	private statusListeners = new Set<SyncStatusListener>()
	private dataChangedListeners = new Set<DataChangedListener>()
	private readonly inFlightPeers = new Set<string>()
	private readonly generateId: IdGenerator
	private readonly randomBytes: RandomBytesFn
	private readonly now: () => Date

	constructor(private readonly options: SyncCoordinatorOptions) {
		this.generateId = options.generateId ?? (() => globalThis.crypto.randomUUID())
		this.randomBytes = options.randomBytes ?? defaultRandomBytes
		this.now = options.now ?? (() => new Date())
	}

	async ensureDeviceState(): Promise<SyncDeviceState> {
		if (this.deviceState) return this.deviceState

		let state = await this.options.stateRepository.get()
		if (!state) {
			state = new SyncDeviceState({
				id: 1,
				deviceId: this.generateId(),
				deviceName: this.options.defaultDeviceName,
				syncGroupId: null,
				groupSecretB64: null,
				lastHlc: "",
				autoSyncEnabled: true,
			})
			await this.options.stateRepository.save(state)
		}

		this.deviceState = state
		this.clock = new HlcClock(state.deviceId, state.lastHlc, () => this.now().getTime())
		return state
	}

	getClock(): HlcClock | null {
		return this.clock
	}

	createMutationTracker() {
		return {
			nextHlc: () => this.nextHlc(),
			generateSyncId: () => this.generateId(),
			isApplyingRemote: () => this.options.syncEngine.isApplyingRemote(),
			notifyLocalChange: () => this.notifyLocalChange(),
		}
	}

	async nextHlc(): Promise<string> {
		const state = await this.ensureDeviceState()
		const clock = this.clock ?? new HlcClock(state.deviceId, state.lastHlc, () => this.now().getTime())
		this.clock = clock
		const hlc = clock.now()
		state.lastHlc = hlc
		await this.options.stateRepository.save(state)
		return hlc
	}

	async start(): Promise<void> {
		if (this.isRunning) return
		if (this.startPromise) return this.startPromise

		this.startPromise = this.startInternal().finally(() => {
			this.startPromise = null
		})
		return this.startPromise
	}

	private async startInternal(): Promise<void> {
		if (this.isRunning) return

		const state = await this.ensureDeviceState()
		this.peers = await this.options.peerRepository.getAll()

		this.options.transport.setIncomingRequestHandler((req) => this.handleIncomingRequest(req))
		this.unsubscribers.push(
			this.options.transport.onPeerDiscovered((peer) => this.handlePeerDiscovered(peer)),
			this.options.transport.onPeerLost((deviceId) => this.handlePeerLost(deviceId))
		)

		const groupHash = state.syncGroupId ? computeGroupHash(state.syncGroupId) : ""
		try {
			const address = await this.options.transport.start({
				deviceId: state.deviceId,
				deviceName: state.deviceName,
				platform: this.options.platform,
				groupHash,
				pairingActive: this.options.pairingService.getActiveSession() !== null,
				hlc: state.lastHlc,
			})

			this.localAddress = address
			this.isRunning = true
			this.lastError = null
			this.emitStatus()
		} catch (error) {
			this.lastError = error instanceof Error ? error.message : String(error)
			this.options.logger.error(`Failed to start LAN sync transport: ${this.lastError}`)
			this.emitStatus()
			throw error
		}
	}

	async stop(): Promise<void> {
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer)
			this.debounceTimer = null
		}

		for (const unsub of this.unsubscribers) {
			unsub()
		}
		this.unsubscribers = []
		this.options.transport.setIncomingRequestHandler(null)

		if (this.isRunning) {
			await this.options.transport.stop()
		}

		this.isRunning = false
		this.onlinePeers.clear()
		this.pairingCandidates.clear()
		this.emitStatus()
	}

	async setDeviceName(name: string): Promise<void> {
		const trimmed = name.trim()
		if (!trimmed) return
		const state = await this.ensureDeviceState()
		state.deviceName = trimmed
		await this.options.stateRepository.save(state)
		this.deviceState = state
		this.emitStatus()
	}

	async setOwnerName(name: string | null): Promise<void> {
		const normalized = name?.trim() || null
		const state = await this.ensureDeviceState()
		state.ownerName = normalized
		await this.options.stateRepository.save(state)
		this.deviceState = state
		this.emitStatus()
	}

	async setAutoSyncEnabled(enabled: boolean): Promise<void> {
		const state = await this.ensureDeviceState()
		state.autoSyncEnabled = enabled
		await this.options.stateRepository.save(state)
		this.deviceState = state
		this.emitStatus()
	}

	async startPairingSession(): Promise<ActivePairingSession> {
		const state = await this.ensureDeviceState()
		if (!this.isRunning) {
			await this.start()
		}

		const address = (await this.options.transport.getLocalAddress()) ?? this.localAddress
		this.localAddress = address

		const session = this.options.pairingService.startSession({
			deviceId: state.deviceId,
			deviceName: state.deviceName,
			address,
		})

		if (this.isRunning) {
			await this.options.transport.updateTxtRecords({
				groupHash: state.syncGroupId ? computeGroupHash(state.syncGroupId) : "",
				pairingActive: true,
				hlc: state.lastHlc,
			})
		}

		this.emitStatus()
		return session
	}

	async cancelPairingSession(): Promise<void> {
		this.options.pairingService.cancelSession()
		const state = await this.ensureDeviceState()
		if (this.isRunning) {
			await this.options.transport.updateTxtRecords({
				groupHash: state.syncGroupId ? computeGroupHash(state.syncGroupId) : "",
				pairingActive: false,
				hlc: state.lastHlc,
			})
		}
		this.emitStatus()
	}

	async pairWithHost(params: {
		host: string
		port: number
		sessionId?: string
		pin: string
		hostDeviceId?: string
		hostDeviceName?: string
		hostPlatform?: SyncPlatform
	}): Promise<SyncPeer> {
		const state = await this.ensureDeviceState()
		const { request, clientKeyPair } = this.options.pairingService.createPairRequest({
			sessionId: params.sessionId,
			deviceId: state.deviceId,
			deviceName: state.deviceName,
			platform: this.options.platform,
			pin: params.pin,
		})

		const response = await this.options.transport.sendRequest(
			params.host,
			params.port,
			SYNC_PAIR_ENDPOINT,
			JSON.stringify(request)
		)

		if (response.status < 200 || response.status >= 300) {
			const message = extractErrorMessage(response.body) ?? "Falha ao parear dispositivo."
			throw new Error(message)
		}

		const parsedResponse = JSON.parse(response.body) as unknown
		const secret = this.options.pairingService.completePairingFromResponse(
			parsedResponse,
			clientKeyPair,
			params.pin
		)

		state.syncGroupId = secret.syncGroupId
		state.groupSecretB64 = secret.groupSecretB64
		await this.options.stateRepository.save(state)
		this.deviceState = state

		const peer = new SyncPeer({
			deviceId: secret.hostDeviceId,
			deviceName: secret.hostDeviceName,
			platform: secret.hostPlatform,
			lastHost: params.host,
			lastPort: params.port,
			lastSeenAt: this.now().toISOString(),
			pairedAt: this.now().toISOString(),
			lastSyncedHlc: "",
			lastReceivedHlc: "",
			revoked: false,
		})
		await this.options.peerRepository.upsert(peer)
		this.peers = await this.options.peerRepository.getAll()

		if (this.isRunning) {
			await this.options.transport.updateTxtRecords({
				groupHash: computeGroupHash(secret.syncGroupId),
				pairingActive: false,
				hlc: state.lastHlc,
			})
		}

		this.emitStatus()
		void this.syncWithPeer(peer).catch((error) => {
			this.lastError = error instanceof Error ? error.message : String(error)
			this.options.logger.error(`Initial LAN sync after pairing failed: ${this.lastError}`)
			this.emitStatus()
		})
		return peer
	}

	async removePeer(deviceId: string): Promise<void> {
		await this.options.peerRepository.delete(deviceId)
		this.peers = await this.options.peerRepository.getAll()
		this.onlinePeers.delete(deviceId)
		this.emitStatus()
	}

	async leaveGroup(): Promise<void> {
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer)
			this.debounceTimer = null
		}

		this.options.pairingService.cancelSession()

		const state = await this.ensureDeviceState()
		state.syncGroupId = null
		state.groupSecretB64 = null
		await this.options.stateRepository.save(state)
		this.deviceState = state

		const existingPeers = await this.options.peerRepository.getAll()
		for (const peer of existingPeers) {
			await this.options.peerRepository.delete(peer.deviceId)
		}

		this.peers = []
		this.onlinePeers.clear()
		this.lastSyncAt = null
		this.lastError = null

		if (this.isRunning) {
			await this.options.transport.updateTxtRecords({
				groupHash: "",
				pairingActive: false,
				hlc: state.lastHlc,
			})
		}

		this.emitStatus()
	}

	notifyLocalChange(): void {
		if (!this.deviceState?.autoSyncEnabled || !this.isRunning) return
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer)
		}
		this.debounceTimer = setTimeout(() => {
			this.debounceTimer = null
			void this.syncAllOnlinePeers()
		}, SYNC_AUTO_DEBOUNCE_MS)
	}

	async syncNow(): Promise<number> {
		return this.syncAllOnlinePeers()
	}

	async syncAllOnlinePeers(): Promise<number> {
		if (!this.deviceState?.syncGroupId || !this.deviceState.groupSecretB64) {
			return 0
		}

		const targets = this.peers.filter(
			(peer) => !peer.revoked && (this.onlinePeers.has(peer.deviceId) || (peer.lastHost && peer.lastPort))
		)
		let totalApplied = 0

		for (const peer of targets) {
			try {
				totalApplied += await this.syncWithPeer(peer)
			} catch (error) {
				this.lastError = error instanceof Error ? error.message : String(error)
				this.options.logger.error(`LAN sync failed for peer ${peer.deviceId}: ${this.lastError}`)
			}
		}

		this.emitStatus()
		return totalApplied
	}

	async syncWithPeer(peer: SyncPeer): Promise<number> {
		const state = await this.ensureDeviceState()
		if (!state.syncGroupId || !state.groupSecretB64) {
			return 0
		}

		if (this.inFlightPeers.has(peer.deviceId)) {
			return 0
		}

		const discovered = this.onlinePeers.get(peer.deviceId)
		const host = discovered?.host ?? peer.lastHost
		const port = discovered?.port ?? peer.lastPort
		if (!host || !port) {
			return 0
		}

		this.inFlightPeers.add(peer.deviceId)
		this.isSyncing = true
		this.emitStatus()

		try {
			const fallbackHlc = await this.nextHlc()
			const outgoingChanges = await this.options.syncEngine.collectChangesSince(peer.lastSyncedHlc, fallbackHlc)
			const payload: SyncExchangePayload = {
				protocolVersion: SYNC_PROTOCOL_VERSION,
				senderDeviceId: state.deviceId,
				senderDeviceName: state.deviceName,
				senderPlatform: this.options.platform,
				senderHlc: state.lastHlc,
				sinceHlc: peer.lastReceivedHlc,
				changes: outgoingChanges,
			}

			const wire: SyncWireEnvelope = {
				protocolVersion: SYNC_PROTOCOL_VERSION,
				groupHash: computeGroupHash(state.syncGroupId),
				senderDeviceId: state.deviceId,
				envelope: encryptJsonWithGroupSecret(payload, state.groupSecretB64, this.randomBytes),
			}

			const httpResponse = await this.options.transport.sendRequest(
				host,
				port,
				SYNC_EXCHANGE_ENDPOINT,
				JSON.stringify(wire)
			)

			if (httpResponse.status < 200 || httpResponse.status >= 300) {
				throw new Error(extractErrorMessage(httpResponse.body) ?? `Erro HTTP ${httpResponse.status}`)
			}

			const responseWire = SyncWireEnvelopeSchema.parse(JSON.parse(httpResponse.body))
			const responsePayload = SyncExchangeResponsePayloadSchema.parse(
				decryptJsonWithGroupSecret<unknown>(responseWire.envelope, state.groupSecretB64)
			)

			const applyResult = await this.options.syncEngine.applyChanges(responsePayload.changes)
			const nextRemoteHlc = maxHlc(
				peer.lastReceivedHlc,
				maxHlc(responsePayload.responderHlc, applyResult.highestHlc)
			)
			const nextLocalHlc = this.clock ? this.clock.receive(nextRemoteHlc) : state.lastHlc

			state.lastHlc = maxHlc(state.lastHlc, nextLocalHlc)
			await this.options.stateRepository.save(state)
			this.deviceState = state

			const updatedPeer = new SyncPeer({
				...peer,
				deviceName: responsePayload.responderDeviceName,
				platform: responsePayload.responderPlatform,
				lastSyncedHlc: payload.senderHlc,
				lastReceivedHlc: nextRemoteHlc,
				lastHost: host,
				lastPort: port,
				lastSeenAt: this.now().toISOString(),
			})
			await this.options.peerRepository.upsert(updatedPeer)
			this.peers = await this.options.peerRepository.getAll()

			this.lastSyncAt = this.now().toISOString()
			this.lastError = null

			if (applyResult.appliedCount > 0) {
				this.emitDataChanged()
			}

			return applyResult.appliedCount
		} finally {
			this.inFlightPeers.delete(peer.deviceId)
			this.isSyncing = this.inFlightPeers.size > 0
			this.emitStatus()
		}
	}

	getSnapshot(): SyncStatusSnapshot {
		return {
			isRunning: this.isRunning,
			isSyncing: this.isSyncing,
			deviceState: this.deviceState,
			localAddress: this.localAddress,
			peers: [...this.peers],
			onlinePeerIds: Array.from(this.onlinePeers.keys()),
			pairingCandidates: Array.from(this.pairingCandidates.values()),
			activePairingSession: this.options.pairingService.getActiveSession(),
			lastPairedEvent: this.lastPairedEvent,
			lastSyncAt: this.lastSyncAt,
			lastError: this.lastError,
		}
	}

	onStatusChange(listener: SyncStatusListener): () => void {
		this.statusListeners.add(listener)
		listener(this.getSnapshot())
		return () => {
			this.statusListeners.delete(listener)
		}
	}

	onDataChanged(listener: DataChangedListener): () => void {
		this.dataChangedListeners.add(listener)
		return () => {
			this.dataChangedListeners.delete(listener)
		}
	}

	private async handleIncomingRequest(request: IncomingSyncRequest): Promise<OutgoingSyncResponse> {
		try {
			if (request.path === SYNC_PAIR_ENDPOINT) {
				return await this.handleIncomingPair(request.body)
			}

			if (request.path === SYNC_EXCHANGE_ENDPOINT) {
				return await this.handleIncomingExchange(request.body)
			}

			return { status: 404, body: JSON.stringify({ error: "Endpoint não encontrado." }) }
		} catch (error) {
			const message = error instanceof Error ? error.message : "Erro interno de sincronização."
			this.options.logger.error(`Incoming LAN sync error on ${request.path}: ${message}`)
			return { status: 400, body: JSON.stringify({ error: message }) }
		}
	}

	private async handleIncomingPair(rawBody: string): Promise<OutgoingSyncResponse> {
		const state = await this.ensureDeviceState()
		const result = this.options.pairingService.handlePairRequest(JSON.parse(rawBody), {
			deviceId: state.deviceId,
			deviceName: state.deviceName,
			platform: this.options.platform,
			syncGroupId: state.syncGroupId,
			groupSecretB64: state.groupSecretB64,
		})

		state.syncGroupId = result.group.syncGroupId
		state.groupSecretB64 = result.group.groupSecretB64
		await this.options.stateRepository.save(state)
		this.deviceState = state

		const peer = new SyncPeer({
			deviceId: result.peer.deviceId,
			deviceName: result.peer.deviceName,
			platform: result.peer.platform,
			lastSeenAt: this.now().toISOString(),
			pairedAt: this.now().toISOString(),
			lastSyncedHlc: "",
			lastReceivedHlc: "",
			revoked: false,
		})
		await this.options.peerRepository.upsert(peer)
		this.peers = await this.options.peerRepository.getAll()

		if (this.isRunning) {
			await this.options.transport.updateTxtRecords({
				groupHash: computeGroupHash(result.group.syncGroupId),
				pairingActive: false,
				hlc: state.lastHlc,
			})
		}

		this.lastPairedEvent = {
			deviceId: peer.deviceId,
			deviceName: peer.deviceName,
			at: this.now().getTime(),
		}
		this.emitStatus()
		return { status: 200, body: JSON.stringify(result.response) }
	}

	private async handleIncomingExchange(rawBody: string): Promise<OutgoingSyncResponse> {
		const state = await this.ensureDeviceState()
		if (!state.syncGroupId || !state.groupSecretB64) {
			return { status: 403, body: JSON.stringify({ error: "Dispositivo não pareado." }) }
		}

		const wire = SyncWireEnvelopeSchema.parse(JSON.parse(rawBody))
		if (wire.groupHash !== computeGroupHash(state.syncGroupId)) {
			return { status: 403, body: JSON.stringify({ error: "Grupo de sincronização diferente." }) }
		}

		const payload = SyncExchangePayloadSchema.parse(
			decryptJsonWithGroupSecret<unknown>(wire.envelope, state.groupSecretB64)
		)

		const applyResult = await this.options.syncEngine.applyChanges(payload.changes)
		const fallbackHlc = await this.nextHlc()
		const outgoingChanges = await this.options.syncEngine.collectChangesSince(payload.sinceHlc, fallbackHlc)

		const receivedHlc = maxHlc(payload.senderHlc, applyResult.highestHlc)
		if (this.clock) {
			state.lastHlc = maxHlc(state.lastHlc, this.clock.receive(receivedHlc))
			await this.options.stateRepository.save(state)
			this.deviceState = state
		}

		const existingPeer = await this.options.peerRepository.getByDeviceId(payload.senderDeviceId)
		const peer = new SyncPeer({
			deviceId: payload.senderDeviceId,
			deviceName: payload.senderDeviceName,
			platform: payload.senderPlatform,
			lastSyncedHlc: existingPeer?.lastSyncedHlc ?? "",
			lastReceivedHlc: maxHlc(existingPeer?.lastReceivedHlc ?? "", receivedHlc),
			lastHost: existingPeer?.lastHost ?? null,
			lastPort: existingPeer?.lastPort ?? null,
			lastSeenAt: this.now().toISOString(),
			pairedAt: existingPeer?.pairedAt ?? this.now().toISOString(),
			revoked: false,
		})
		await this.options.peerRepository.upsert(peer)
		this.peers = await this.options.peerRepository.getAll()

		this.lastSyncAt = this.now().toISOString()
		this.lastError = null
		if (applyResult.appliedCount > 0) {
			this.emitDataChanged()
		}
		this.emitStatus()

		const responsePayload: SyncExchangeResponsePayload = {
			protocolVersion: SYNC_PROTOCOL_VERSION,
			responderDeviceId: state.deviceId,
			responderDeviceName: state.deviceName,
			responderPlatform: this.options.platform,
			responderHlc: state.lastHlc,
			appliedCount: applyResult.appliedCount,
			changes: outgoingChanges,
		}

		const responseWire: SyncWireEnvelope = {
			protocolVersion: SYNC_PROTOCOL_VERSION,
			groupHash: computeGroupHash(state.syncGroupId),
			senderDeviceId: state.deviceId,
			envelope: encryptJsonWithGroupSecret(responsePayload, state.groupSecretB64, this.randomBytes),
		}

		return { status: 200, body: JSON.stringify(responseWire) }
	}

	private handlePeerDiscovered(peer: DiscoveredPeer): void {
		if (this.deviceState && peer.deviceId === this.deviceState.deviceId) {
			return
		}

		if (peer.pairingActive) {
			this.pairingCandidates.set(peer.deviceId, peer)
		} else {
			this.pairingCandidates.delete(peer.deviceId)
		}

		const localGroupHash = this.deviceState?.syncGroupId ? computeGroupHash(this.deviceState.syncGroupId) : null
		if (localGroupHash && peer.groupHash === localGroupHash) {
			this.onlinePeers.set(peer.deviceId, peer)
			const knownPeer = this.peers.find((p) => p.deviceId === peer.deviceId)
			if (this.deviceState?.autoSyncEnabled && (!knownPeer || !knownPeer.revoked)) {
				const targetPeer =
					knownPeer ??
					new SyncPeer({
						deviceId: peer.deviceId,
						deviceName: peer.deviceName,
						platform: peer.platform,
						lastHost: peer.host,
						lastPort: peer.port,
						lastSeenAt: this.now().toISOString(),
						pairedAt: this.now().toISOString(),
					})
				void this.syncWithPeer(targetPeer)
			}
		}

		this.emitStatus()
	}

	private handlePeerLost(deviceId: string): void {
		this.onlinePeers.delete(deviceId)
		this.pairingCandidates.delete(deviceId)
		this.emitStatus()
	}

	private emitStatus(): void {
		const snapshot = this.getSnapshot()
		for (const listener of this.statusListeners) {
			listener(snapshot)
		}
	}

	private emitDataChanged(): void {
		for (const listener of this.dataChangedListeners) {
			listener()
		}
	}
}

function extractErrorMessage(body: string): string | null {
	try {
		const parsed = JSON.parse(body) as { error?: unknown }
		return typeof parsed.error === "string" ? parsed.error : null
	} catch {
		return null
	}
}
