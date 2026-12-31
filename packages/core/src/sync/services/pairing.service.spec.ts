import { describe, expect, it } from "vitest"
import { PairingService, parsePairingQrUri } from "./pairing.service"

describe("PairingService", () => {
	it("completes pairing and shares the same group secret with a 3rd device", () => {
		const now = 1_000_000
		const hostService = new PairingService({ nowMs: () => now })
		const deviceBService = new PairingService({ nowMs: () => now })
		const deviceCService = new PairingService({ nowMs: () => now })

		const session1 = hostService.startSession({
			deviceId: "dev-a",
			deviceName: "Desktop Casa",
			address: { host: "192.168.1.10", port: 45123 },
		})

		const qr = parsePairingQrUri(session1.qrPayload)
		expect(qr?.host).toBe("192.168.1.10")
		expect(qr?.port).toBe(45123)
		expect(qr?.pin).toBe(session1.pin)

		const { request: reqB, clientKeyPair: kpB } = deviceBService.createPairRequest({
			sessionId: session1.sessionId,
			deviceId: "dev-b",
			deviceName: "Android",
			platform: "mobile",
			pin: session1.pin,
		})

		const resB = hostService.handlePairRequest(reqB, {
			deviceId: "dev-a",
			deviceName: "Desktop Casa",
			platform: "desktop",
			syncGroupId: null,
			groupSecretB64: null,
		})

		const secretB = deviceBService.completePairingFromResponse(resB.response, kpB, session1.pin)
		expect(secretB.syncGroupId).toBe(resB.group.syncGroupId)
		expect(secretB.groupSecretB64).toBe(resB.group.groupSecretB64)

		// Device B now pairs Device C — sharing the SAME group without touching Device A
		const session2 = deviceBService.startSession({
			deviceId: "dev-b",
			deviceName: "Android",
			address: { host: "192.168.1.11", port: 45124 },
		})

		const { request: reqC, clientKeyPair: kpC } = deviceCService.createPairRequest({
			sessionId: session2.sessionId,
			deviceId: "dev-c",
			deviceName: "Notebook",
			platform: "desktop",
			pin: session2.pin,
		})

		const resC = deviceBService.handlePairRequest(reqC, {
			deviceId: "dev-b",
			deviceName: "Android",
			platform: "mobile",
			syncGroupId: secretB.syncGroupId,
			groupSecretB64: secretB.groupSecretB64,
		})

		const secretC = deviceCService.completePairingFromResponse(resC.response, kpC, session2.pin)
		expect(secretC.syncGroupId).toBe(resB.group.syncGroupId)
		expect(secretC.groupSecretB64).toBe(resB.group.groupSecretB64)
	})

	it("rejects wrong PIN and expired sessions", () => {
		let now = 1_000_000
		const host = new PairingService({ nowMs: () => now, ttlMs: 10_000 })
		const client = new PairingService({ nowMs: () => now })

		const session = host.startSession({ deviceId: "a", deviceName: "A", address: null })
		const { request } = client.createPairRequest({
			sessionId: session.sessionId,
			deviceId: "b",
			deviceName: "B",
			platform: "mobile",
			pin: "999999" === session.pin ? "111111" : "999999",
		})

		expect(() =>
			host.handlePairRequest(request, {
				deviceId: "a",
				deviceName: "A",
				platform: "desktop",
				syncGroupId: null,
				groupSecretB64: null,
			})
		).toThrow(/incorreto/i)

		now += 15_000
		expect(host.getActiveSession()).toBeNull()
	})

	it("pairs with PIN alone without requiring a sessionId", () => {
		const host = new PairingService()
		const client = new PairingService()

		const session = host.startSession({
			deviceId: "dev-a",
			deviceName: "Desktop",
			address: { host: "192.168.1.10", port: 47831 },
		})

		const { request, clientKeyPair } = client.createPairRequest({
			deviceId: "dev-b",
			deviceName: "Celular",
			platform: "mobile",
			pin: session.pin,
		})

		const result = host.handlePairRequest(request, {
			deviceId: "dev-a",
			deviceName: "Desktop",
			platform: "desktop",
			syncGroupId: null,
			groupSecretB64: null,
		})

		const secret = client.completePairingFromResponse(result.response, clientKeyPair, session.pin)
		expect(secret.syncGroupId).toBe(result.group.syncGroupId)
	})
})
