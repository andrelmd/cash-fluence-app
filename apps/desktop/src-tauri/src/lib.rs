use dotenv::dotenv;

pub mod database;
pub mod lan_sync;
pub mod sql_transaction;
pub mod migrations {
    pub mod v1;
    pub mod v2;
	pub mod v3;
	pub mod v4;
	pub mod v5;
	pub mod v6;
}

pub mod logger;

use crate::migrations::v1::execute_migration as execute_migration_v1;
use crate::migrations::v2::execute_migration as execute_migration_v2;
use crate::migrations::v3::execute_migration as execute_migration_v3;
use crate::migrations::v4::execute_migration as execute_migration_v4;
use crate::migrations::v5::execute_migration as execute_migration_v5;
use crate::migrations::v6::execute_migration as execute_migration_v6;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenv().ok();

    let context = tauri::generate_context!();
    let app_identifier = context.config().identifier.clone();
    let config_dir = database::app_config_dir(&app_identifier)
        .expect("No App config path was found!");
    let default_db_host = database::default_db_host();
    let (database_path, _) = database::resolve_database_path(&config_dir, &default_db_host)
        .unwrap_or_else(|err| {
            eprintln!("Failed to load database configuration: {err}");
            (
                database::default_database_path(&config_dir, &default_db_host),
                false,
            )
        });
    let database_url = database::database_url(&database_path);

    tauri::Builder::default()
        .manage(sql_transaction::SqlTransactionState::default())
        .manage(lan_sync::LanSyncState::default())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_sql::Builder::new()
                .add_migrations(
                    &database_url,
                    vec![
                        execute_migration_v1(),
                        execute_migration_v2(),
                        execute_migration_v3(),
                        execute_migration_v4(),
                        execute_migration_v5(),
                        execute_migration_v6(),
                    ],
                )
                .build(),
        )
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            logger::log,
            database::get_database_info,
            database::ensure_database_directory,
            database::check_move_destination,
            database::move_database,
            database::delete_database,
            database::reset_database_location,
            database::write_backup_file,
            database::read_backup_file,
            sql_transaction::begin_sql_transaction,
            sql_transaction::tx_select,
            sql_transaction::tx_execute,
            sql_transaction::commit_sql_transaction,
            sql_transaction::rollback_sql_transaction,
            lan_sync::lan_sync_start,
            lan_sync::lan_sync_stop,
            lan_sync::lan_sync_update_txt,
            lan_sync::lan_sync_get_local_address,
            lan_sync::lan_sync_send_request,
            lan_sync::lan_sync_respond_request
        ])
        .run(context)
        .expect("error while running tauri application");
}
