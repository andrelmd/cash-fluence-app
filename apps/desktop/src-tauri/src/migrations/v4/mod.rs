use tauri_plugin_sql::{Migration, MigrationKind};

pub fn execute_migration() -> Migration {
    Migration {
        version: 4,
        description: "add multi-category support for recurrences and transactions",
        sql: include_str!("../../../../../../packages/core/src/database/sql/v4.sql"),
        kind: MigrationKind::Up,
    }
}
