use tauri_plugin_sql::{Migration, MigrationKind};

pub fn execute_migration() -> Migration {
    Migration {
        version: 5,
        description: "add lan sync identity, hlc columns, and sync metadata tables",
        sql: include_str!("../../../../../../packages/core/src/database/sql/v5.sql"),
        kind: MigrationKind::Up,
    }
}
