import { gcm } from "@noble/ciphers/aes.js"
import { x25519 } from "@noble/curves/ed25519.js"
import { hkdf } from "@noble/hashes/hkdf.js"
import { sha256 } from "@noble/hashes/sha2.js"

const AES_NONCE_LENGTH = 12
const KEY_LENGTH = 32
const encoder = new TextEncoder()
const decoder = new TextDecoder()

export interface EncryptedEnvelope {
	nonce: string
	ciphertext: string
}

export interface KeyPair {
	privateKey: Uint8Array
	publicKey: Uint8Array
}

export type RandomBytesFn = (length: number) => Uint8Array

export function defaultRandomBytes(length: number): Uint8Array {
	const bytes = new Uint8Array(length)
	globalThis.crypto.getRandomValues(bytes)
	return bytes
}

export function bytesToBase64(bytes: Uint8Array): string {
	let binary = ""
	for (let i = 0; i < bytes.length; i += 1) {
		binary += String.fromCharCode(bytes[i])
	}
	return btoa(binary)
}

export function base64ToBytes(base64: string): Uint8Array {
	const binary = atob(base64)
	const bytes = new Uint8Array(binary.length)
	for (let i = 0; i < binary.length; i += 1) {
		bytes[i] = binary.charCodeAt(i)
	}
	return bytes
}

export function bytesToHex(bytes: Uint8Array): string {
	return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

export function generateGroupSecret(randomBytes: RandomBytesFn = defaultRandomBytes): string {
	return bytesToBase64(randomBytes(KEY_LENGTH))
}

export function generateKeyPair(randomBytes: RandomBytesFn = defaultRandomBytes): KeyPair {
	const privateKey = randomBytes(KEY_LENGTH)
	const publicKey = x25519.getPublicKey(privateKey)
	return { privateKey, publicKey }
}

export function deriveSharedSecret(privateKey: Uint8Array, peerPublicKey: Uint8Array): Uint8Array {
	return x25519.getSharedSecret(privateKey, peerPublicKey)
}

export function derivePairingKey(sharedSecret: Uint8Array, pin: string): Uint8Array {
	const normalizedPin = pin.replace(/\D/g, "")
	return hkdf(
		sha256,
		sharedSecret,
		encoder.encode(`cash-fluence-pin:${normalizedPin}`),
		encoder.encode("pairing-v1"),
		KEY_LENGTH
	)
}

export function computePinProof(pairingKey: Uint8Array, deviceId: string): string {
	const data = new Uint8Array([...pairingKey, ...encoder.encode(`:proof:${deviceId}`)])
	return bytesToBase64(sha256(data))
}

export function computeGroupHash(syncGroupId: string): string {
	const digest = sha256(encoder.encode(`cash-fluence-group:${syncGroupId}`))
	return bytesToHex(digest).slice(0, 12)
}

export function encryptJson(
	payload: unknown,
	keyBytes: Uint8Array,
	randomBytes: RandomBytesFn = defaultRandomBytes
): EncryptedEnvelope {
	const nonce = randomBytes(AES_NONCE_LENGTH)
	const plaintext = encoder.encode(JSON.stringify(payload))
	const cipher = gcm(keyBytes, nonce)
	const ciphertext = cipher.encrypt(plaintext)
	return {
		nonce: bytesToBase64(nonce),
		ciphertext: bytesToBase64(ciphertext),
	}
}

export function decryptJson<TData>(envelope: EncryptedEnvelope, keyBytes: Uint8Array): TData {
	const nonce = base64ToBytes(envelope.nonce)
	const ciphertext = base64ToBytes(envelope.ciphertext)
	const cipher = gcm(keyBytes, nonce)
	const plaintext = cipher.decrypt(ciphertext)
	return JSON.parse(decoder.decode(plaintext)) as TData
}

export function encryptJsonWithGroupSecret(
	payload: unknown,
	groupSecretB64: string,
	randomBytes: RandomBytesFn = defaultRandomBytes
): EncryptedEnvelope {
	return encryptJson(payload, base64ToBytes(groupSecretB64), randomBytes)
}

export function decryptJsonWithGroupSecret<TData>(envelope: EncryptedEnvelope, groupSecretB64: string): TData {
	return decryptJson<TData>(envelope, base64ToBytes(groupSecretB64))
}

export function constantTimeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false
	let diff = 0
	for (let i = 0; i < a.length; i += 1) {
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
	}
	return diff === 0
}
