export interface SyncMutationTracker {
	nextHlc(): Promise<string>
	generateSyncId(): string
	isApplyingRemote(): boolean
	notifyLocalChange(): void
}
