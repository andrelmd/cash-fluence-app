use tauri_plugin_sql::{Migration, MigrationKind};

pub fn execute_migration() -> Migration {
    Migration {
        version: 6,
        description: "add created_by, payment_updated_at_hlc, and owner_name",
        sql: include_str!("../../../../../../packages/core/src/database/sql/v6.sql"),
        kind: MigrationKind::Up,
    }
}
