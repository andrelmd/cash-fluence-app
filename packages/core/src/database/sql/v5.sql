-- Add global sync identity and Hybrid Logical Clock columns to domain tables
ALTER TABLE categories ADD COLUMN sync_id TEXT;
ALTER TABLE categories ADD COLUMN updated_at_hlc TEXT NOT NULL DEFAULT '';

ALTER TABLE transactions ADD COLUMN sync_id TEXT;
ALTER TABLE transactions ADD COLUMN updated_at_hlc TEXT NOT NULL DEFAULT '';

ALTER TABLE plannings ADD COLUMN sync_id TEXT;
ALTER TABLE plannings ADD COLUMN updated_at_hlc TEXT NOT NULL DEFAULT '';

ALTER TABLE recurrences ADD COLUMN sync_id TEXT;
ALTER TABLE recurrences ADD COLUMN updated_at_hlc TEXT NOT NULL DEFAULT '';

-- Backfill UUID v4-like sync_id for pre-existing rows
UPDATE categories
SET sync_id = lower(
	hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
	substr(hex(randomblob(2)), 2) || '-' ||
	substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' ||
	hex(randomblob(6))
)
WHERE sync_id IS NULL;

UPDATE transactions
SET sync_id = lower(
	hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
	substr(hex(randomblob(2)), 2) || '-' ||
	substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' ||
	hex(randomblob(6))
)
WHERE sync_id IS NULL;

UPDATE plannings
SET sync_id = lower(
	hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
	substr(hex(randomblob(2)), 2) || '-' ||
	substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' ||
	hex(randomblob(6))
)
WHERE sync_id IS NULL;

UPDATE recurrences
SET sync_id = lower(
	hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' ||
	substr(hex(randomblob(2)), 2) || '-' ||
	substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' ||
	hex(randomblob(6))
)
WHERE sync_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_sync_id ON categories (sync_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_transactions_sync_id ON transactions (sync_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_plannings_sync_id ON plannings (sync_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_recurrences_sync_id ON recurrences (sync_id);

-- Local device identity and sync group configuration
CREATE TABLE IF NOT EXISTS sync_device_state (
	id INTEGER PRIMARY KEY CHECK (id = 1),
	device_id TEXT NOT NULL,
	device_name TEXT NOT NULL,
	sync_group_id TEXT,
	group_secret_b64 TEXT,
	last_hlc TEXT NOT NULL DEFAULT '',
	auto_sync_enabled INTEGER NOT NULL DEFAULT 1
);

-- Paired devices and per-peer sync watermarks
CREATE TABLE IF NOT EXISTS sync_peers (
	device_id TEXT PRIMARY KEY,
	device_name TEXT NOT NULL,
	platform TEXT NOT NULL,
	last_synced_hlc TEXT NOT NULL DEFAULT '',
	last_received_hlc TEXT NOT NULL DEFAULT '',
	last_seen_at TEXT,
	last_host TEXT,
	last_port INTEGER,
	paired_at TEXT NOT NULL,
	revoked INTEGER NOT NULL DEFAULT 0
);

-- Tombstones for propagating deletions across N devices
CREATE TABLE IF NOT EXISTS sync_tombstones (
	entity_type TEXT NOT NULL,
	sync_id TEXT NOT NULL,
	deleted_at_hlc TEXT NOT NULL,
	PRIMARY KEY (entity_type, sync_id)
);

CREATE INDEX IF NOT EXISTS idx_sync_tombstones_hlc ON sync_tombstones (deleted_at_hlc);
