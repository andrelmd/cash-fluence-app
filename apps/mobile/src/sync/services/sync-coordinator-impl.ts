import {
	BackupTransactionalScope,
	DatabaseUnitOfWork,
	PairingService,
	SyncCoordinator,
	SyncEngine,
	SyncPeerRepository,
	SyncStateRepository,
} from "@cash-fluence/core"
import * as Crypto from "expo-crypto"
import { coreServices } from "../../services/core-services-impl"
import { MobileLanSyncAdapter } from "../adapters/mobile-lan-sync.adapter"

const stateRepository = new SyncStateRepository(coreServices.databaseService)
const peerRepository = new SyncPeerRepository(coreServices.databaseService)
const syncUnitOfWork = new DatabaseUnitOfWork<BackupTransactionalScope>(coreServices.databaseService, (tx) => ({
	tx,
}))
const syncEngine = new SyncEngine(coreServices.databaseService, syncUnitOfWork, () => Crypto.randomUUID())
const pairingService = new PairingService({
	generateId: () => Crypto.randomUUID(),
	randomBytes: (length) => Crypto.getRandomBytes(length),
})
const transport = new MobileLanSyncAdapter()

export const mobileSyncCoordinator = new SyncCoordinator({
	stateRepository,
	peerRepository,
	syncEngine,
	pairingService,
	transport,
	logger: coreServices.logger,
	platform: "mobile",
	defaultDeviceName: "Celular",
	generateId: () => Crypto.randomUUID(),
	randomBytes: (length) => Crypto.getRandomBytes(length),
})

coreServices.databaseService.setSyncTracker?.(mobileSyncCoordinator.createMutationTracker())
