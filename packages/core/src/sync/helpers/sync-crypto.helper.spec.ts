import { describe, expect, it } from "vitest"
import {
	computeGroupHash,
	decryptJson,
	decryptJsonWithGroupSecret,
	derivePairingKey,
	deriveSharedSecret,
	encryptJson,
	encryptJsonWithGroupSecret,
	generateGroupSecret,
	generateKeyPair,
} from "./sync-crypto.helper"

describe("sync-crypto.helper", () => {
	it("encrypts and decrypts payloads with a group secret", () => {
		const secret = generateGroupSecret()
		const payload = { hello: "world", amount: 123.45 }

		const envelope = encryptJsonWithGroupSecret(payload, secret)
		expect(envelope.ciphertext).not.toContain("world")
		expect(decryptJsonWithGroupSecret<typeof payload>(envelope, secret)).toEqual(payload)
	})

	it("rejects decryption with a different group secret", () => {
		const secretA = generateGroupSecret()
		const secretB = generateGroupSecret()
		const envelope = encryptJsonWithGroupSecret({ secret: true }, secretA)

		expect(() => decryptJsonWithGroupSecret(envelope, secretB)).toThrow()
	})

	it("derives matching pairing keys via X25519 + HKDF with the same PIN", () => {
		const host = generateKeyPair()
		const client = generateKeyPair()

		const hostKey = derivePairingKey(deriveSharedSecret(host.privateKey, client.publicKey), "123-456")
		const clientKey = derivePairingKey(deriveSharedSecret(client.privateKey, host.publicKey), "123456")

		const envelope = encryptJson({ groupId: "g-1" }, hostKey)
		expect(decryptJson<{ groupId: string }>(envelope, clientKey)).toEqual({ groupId: "g-1" })

		const wrongPinKey = derivePairingKey(deriveSharedSecret(client.privateKey, host.publicKey), "000000")
		expect(() => decryptJson(envelope, wrongPinKey)).toThrow()
	})

	it("computes a stable 12-char hex group hash", () => {
		const h1 = computeGroupHash("group-abc")
		const h2 = computeGroupHash("group-abc")
		const h3 = computeGroupHash("group-xyz")

		expect(h1).toHaveLength(12)
		expect(h1).toBe(h2)
		expect(h1).not.toBe(h3)
	})
})
