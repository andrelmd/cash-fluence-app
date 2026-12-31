export const SYNC_SERVICE_TYPE = "_cashfluence._tcp."
export const SYNC_PROTOCOL_VERSION = 1
export const SYNC_PAIR_ENDPOINT = "/sync/v1/pair"
export const SYNC_EXCHANGE_ENDPOINT = "/sync/v1/exchange"
export const SYNC_PAIRING_TTL_MS = 2 * 60 * 1000
export const SYNC_AUTO_DEBOUNCE_MS = 1_500
export const SYNC_REQUEST_TIMEOUT_MS = 15_000
export const SYNC_MAX_CLOCK_DRIFT_MS = 60_000

export const SYNC_ENTITY_TYPES = ["category", "planning", "recurrence", "transaction"] as const
export type SyncEntityType = (typeof SYNC_ENTITY_TYPES)[number]

export type SyncPlatform = "desktop" | "mobile"
