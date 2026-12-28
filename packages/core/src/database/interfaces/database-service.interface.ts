import { SyncMutationTracker } from "../../sync/interfaces/sync-mutation-tracker.interface"
import { DatabaseAdapter } from "./database-adapter.interface"

export interface DatabaseService extends DatabaseAdapter {
	setSyncTracker?(tracker: SyncMutationTracker | null): void
}
