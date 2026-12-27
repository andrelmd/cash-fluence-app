use tauri_plugin_sql::{Migration, MigrationKind};

pub fn execute_migration() -> Migration {
    Migration {
        version: 2,
        description: "adds recurrences and locks table",
        sql: include_str!("../../../../../../packages/core/src/database/sql/v2.sql"),
        kind: MigrationKind::Up,
    }
}
