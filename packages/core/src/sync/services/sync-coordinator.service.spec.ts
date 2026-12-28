import { describe, expect, it, vi } from "vitest"
import { ConsoleLoggerAdapter } from "../../logger/adapters/console-logger.adapter"
import { LoggerService } from "../../logger/services/logger.service"
import { SyncDeviceState } from "../entities/sync-device-state.model"
import { SyncPeer } from "../entities/sync-peer.model"
import { SyncPeerRepository } from "../entities/sync-peer-repository"
import { SyncStateRepository } from "../entities/sync-state-repository"
import { LanSyncTransport } from "../interfaces/lan-sync-transport.interface"
import { PairingService } from "./pairing.service"
import { SyncCoordinator } from "./sync-coordinator.service"
import { SyncEngine } from "./sync-engine.service"

function createMockTransport(): LanSyncTransport {
	return {
		start: vi.fn(async () => ({ host: "192.168.1.10", port: 45123 })),
		stop: vi.fn(async () => undefined),
		updateTxtRecords: vi.fn(async () => undefined),
		getLocalAddress: vi.fn(async () => ({ host: "192.168.1.10", port: 45123 })),
		sendRequest: vi.fn(async () => ({ status: 200, body: "{}" })),
		setIncomingRequestHandler: vi.fn(),
		onPeerDiscovered: vi.fn(() => () => undefined),
		onPeerLost: vi.fn(() => () => undefined),
	}
}

describe("SyncCoordinator.leaveGroup", () => {
	it("clears group credentials, removes all peers, and clears mDNS group hash", async () => {
		let state: SyncDeviceState | null = new SyncDeviceState({
			id: 1,
			deviceId: "dev-a",
			deviceName: "Desktop",
			syncGroupId: "group-1",
			groupSecretB64: "c2VjcmV0",
			lastHlc: "0001700000000000-0001-dev-a",
			autoSyncEnabled: true,
		})

		const peers = new Map<string, SyncPeer>([
			[
				"dev-b",
				new SyncPeer({
					deviceId: "dev-b",
					deviceName: "Celular",
					platform: "mobile",
					pairedAt: "2026-12-28T00:00:00.000Z",
				}),
			],
		])

		const stateRepository = {
			get: vi.fn(async () => state),
			save: vi.fn(async (next: SyncDeviceState) => {
				state = next
			}),
		} as unknown as SyncStateRepository

		const peerRepository = {
			getAll: vi.fn(async () => Array.from(peers.values())),
			getByDeviceId: vi.fn(async (id: string) => peers.get(id) ?? null),
			upsert: vi.fn(async (peer: SyncPeer) => {
				peers.set(peer.deviceId, peer)
			}),
			delete: vi.fn(async (id: string) => {
				peers.delete(id)
			}),
		} as unknown as SyncPeerRepository

		const transport = createMockTransport()
		const pairingService = new PairingService()
		const coordinator = new SyncCoordinator({
			stateRepository,
			peerRepository,
			syncEngine: {} as SyncEngine,
			pairingService,
			transport,
			logger: new LoggerService(new ConsoleLoggerAdapter()),
			platform: "desktop",
			defaultDeviceName: "Desktop",
		})

		await coordinator.start()
		await coordinator.leaveGroup()

		const snapshot = coordinator.getSnapshot()
		expect(snapshot.deviceState?.syncGroupId).toBeNull()
		expect(snapshot.deviceState?.groupSecretB64).toBeNull()
		expect(snapshot.peers).toEqual([])
		expect(snapshot.onlinePeerIds).toEqual([])
		expect(snapshot.lastSyncAt).toBeNull()
		expect(transport.updateTxtRecords).toHaveBeenCalledWith({
			groupHash: "",
			pairingActive: false,
			hlc: "0001700000000000-0001-dev-a",
		})
	})
})
