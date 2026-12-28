-- Add transaction/recurrence author, independent payment HLC, and local profile owner name
ALTER TABLE transactions ADD COLUMN created_by TEXT;
ALTER TABLE transactions ADD COLUMN payment_updated_at_hlc TEXT NOT NULL DEFAULT '';
ALTER TABLE recurrences ADD COLUMN created_by TEXT;
ALTER TABLE sync_device_state ADD COLUMN owner_name TEXT;
