import {
	BackupTransactionalScope,
	DatabaseUnitOfWork,
	PairingService,
	SyncCoordinator,
	SyncEngine,
	SyncPeerRepository,
	SyncStateRepository,
} from "@cash-fluence/core"
import { coreServices } from "../../services/core-services-impl"
import { TauriLanSyncAdapter } from "../adapters/tauri-lan-sync.adapter"

const stateRepository = new SyncStateRepository(coreServices.databaseService)
const peerRepository = new SyncPeerRepository(coreServices.databaseService)
const syncUnitOfWork = new DatabaseUnitOfWork<BackupTransactionalScope>(coreServices.databaseService, (tx) => ({
	tx,
}))
const syncEngine = new SyncEngine(coreServices.databaseService, syncUnitOfWork)
const pairingService = new PairingService()
const transport = new TauriLanSyncAdapter()

export const desktopSyncCoordinator = new SyncCoordinator({
	stateRepository,
	peerRepository,
	syncEngine,
	pairingService,
	transport,
	logger: coreServices.logger,
	platform: "desktop",
	defaultDeviceName: "Desktop",
})

coreServices.databaseService.setSyncTracker?.(desktopSyncCoordinator.createMutationTracker())
