use std::collections::HashMap;
use std::str::FromStr;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex as StdMutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::Serialize;
use serde_json::{Map as JsonMap, Value as JsonValue};
use sqlx::sqlite::{SqliteArguments, SqliteConnectOptions, SqliteConnection, SqliteValueRef};
use sqlx::{Column, Connection, Row, Sqlite, TypeInfo, Value, ValueRef};
use tokio::sync::Mutex as AsyncMutex;

static TX_COUNTER: AtomicU64 = AtomicU64::new(1);

#[derive(Default)]
pub struct SqlTransactionState {
    transactions: StdMutex<HashMap<String, Arc<AsyncMutex<Option<SqliteConnection>>>>>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TxMutationResult {
    pub rows_affected: u64,
    pub last_insert_id: Option<i64>,
}

fn next_tx_id() -> String {
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_nanos())
        .unwrap_or(0);
    let counter = TX_COUNTER.fetch_add(1, Ordering::SeqCst);
    format!("tx-{timestamp}-{counter}")
}

fn get_transaction_handle(
    state: &SqlTransactionState,
    tx_id: &str,
) -> Result<Arc<AsyncMutex<Option<SqliteConnection>>>, String> {
    let guard = state
        .transactions
        .lock()
        .map_err(|_| "Falha ao acessar o estado das transações.".to_string())?;
    guard
        .get(tx_id)
        .cloned()
        .ok_or_else(|| format!("Transação não encontrada: {tx_id}"))
}

fn remove_transaction_handle(
    state: &SqlTransactionState,
    tx_id: &str,
) -> Result<Arc<AsyncMutex<Option<SqliteConnection>>>, String> {
    let mut guard = state
        .transactions
        .lock()
        .map_err(|_| "Falha ao acessar o estado das transações.".to_string())?;
    guard
        .remove(tx_id)
        .ok_or_else(|| format!("Transação não encontrada: {tx_id}"))
}

fn bind_json_values<'q>(
    mut query: sqlx::query::Query<'q, Sqlite, SqliteArguments<'q>>,
    values: Vec<JsonValue>,
) -> sqlx::query::Query<'q, Sqlite, SqliteArguments<'q>> {
    for value in values {
        query = match value {
            JsonValue::Null => query.bind(None::<String>),
            JsonValue::Bool(boolean) => query.bind(boolean),
            JsonValue::Number(number) => {
                if let Some(int_val) = number.as_i64() {
                    query.bind(int_val)
                } else if let Some(uint_val) = number.as_u64() {
                    if let Ok(int_val) = i64::try_from(uint_val) {
                        query.bind(int_val)
                    } else {
                        query.bind(uint_val as f64)
                    }
                } else if let Some(float_val) = number.as_f64() {
                    query.bind(float_val)
                } else {
                    query.bind(None::<String>)
                }
            }
            JsonValue::String(text) => query.bind(text),
            JsonValue::Array(_) | JsonValue::Object(_) => query.bind(value.to_string()),
        };
    }

    query
}

fn sqlite_value_to_json(value: SqliteValueRef<'_>) -> Result<JsonValue, String> {
    if value.is_null() {
        return Ok(JsonValue::Null);
    }

    let type_name = value.type_info().name().to_string();
    let decoded = match type_name.as_str() {
        "TEXT" => value
            .to_owned()
            .try_decode::<String>()
            .map(JsonValue::String)
            .map_err(|err| format!("Falha ao decodificar TEXT: {err}"))?,
        "REAL" => value
            .to_owned()
            .try_decode::<f64>()
            .map(JsonValue::from)
            .map_err(|err| format!("Falha ao decodificar REAL: {err}"))?,
        "INTEGER" | "NUMERIC" => {
            if let Ok(int_val) = value.to_owned().try_decode::<i64>() {
                JsonValue::Number(int_val.into())
            } else {
                value
                    .to_owned()
                    .try_decode::<f64>()
                    .map(JsonValue::from)
                    .map_err(|err| format!("Falha ao decodificar {type_name}: {err}"))?
            }
        }
        "BOOLEAN" => value
            .to_owned()
            .try_decode::<bool>()
            .map(JsonValue::Bool)
            .map_err(|err| format!("Falha ao decodificar BOOLEAN: {err}"))?,
        "BLOB" => value
            .to_owned()
            .try_decode::<Vec<u8>>()
            .map(|bytes| {
                JsonValue::Array(
                    bytes
                        .into_iter()
                        .map(|byte| JsonValue::Number(byte.into()))
                        .collect(),
                )
            })
            .map_err(|err| format!("Falha ao decodificar BLOB: {err}"))?,
        "NULL" => JsonValue::Null,
        other => {
            if let Ok(text) = value.to_owned().try_decode::<String>() {
                JsonValue::String(text)
            } else {
                return Err(format!("Tipo SQLite não suportado: {other}"));
            }
        }
    };

    Ok(decoded)
}

pub(crate) async fn begin_transaction_with_url(
    state: &SqlTransactionState,
    url: &str,
) -> Result<String, String> {
    let options = SqliteConnectOptions::from_str(url)
        .map_err(|err| format!("URL do banco de dados inválida: {err}"))?
        .foreign_keys(true)
        .busy_timeout(Duration::from_secs(5));

    let mut conn = SqliteConnection::connect_with(&options)
        .await
        .map_err(|err| format!("Falha ao abrir conexão da transação: {err}"))?;

    if let Err(err) = sqlx::query("BEGIN IMMEDIATE").execute(&mut conn).await {
        let _ = conn.close().await;
        return Err(format!("Falha ao iniciar transação: {err}"));
    }

    let tx_id = next_tx_id();
    let mut guard = state
        .transactions
        .lock()
        .map_err(|_| "Falha ao registrar transação.".to_string())?;
    guard.insert(tx_id.clone(), Arc::new(AsyncMutex::new(Some(conn))));

    Ok(tx_id)
}

pub(crate) async fn select_in_transaction(
    state: &SqlTransactionState,
    tx_id: &str,
    query: &str,
    values: Vec<JsonValue>,
) -> Result<Vec<JsonMap<String, JsonValue>>, String> {
    let handle = get_transaction_handle(state, tx_id)?;
    let mut conn_guard = handle.lock().await;
    let conn = conn_guard
        .as_mut()
        .ok_or_else(|| format!("Conexão da transação já foi encerrada: {tx_id}"))?;

    let bound_query = bind_json_values(sqlx::query(query), values);
    let rows = bound_query
        .fetch_all(&mut *conn)
        .await
        .map_err(|err| format!("Falha ao executar SELECT na transação: {err}"))?;

    let mut result = Vec::with_capacity(rows.len());
    for row in rows {
        let mut map = JsonMap::new();
        for (index, column) in row.columns().iter().enumerate() {
            let raw = row
                .try_get_raw(index)
                .map_err(|err| format!("Falha ao ler coluna '{}': {err}", column.name()))?;
            let decoded = sqlite_value_to_json(raw)?;
            map.insert(column.name().to_string(), decoded);
        }
        result.push(map);
    }

    Ok(result)
}

pub(crate) async fn execute_in_transaction(
    state: &SqlTransactionState,
    tx_id: &str,
    query: &str,
    values: Vec<JsonValue>,
) -> Result<TxMutationResult, String> {
    let handle = get_transaction_handle(state, tx_id)?;
    let mut conn_guard = handle.lock().await;
    let conn = conn_guard
        .as_mut()
        .ok_or_else(|| format!("Conexão da transação já foi encerrada: {tx_id}"))?;

    let bound_query = bind_json_values(sqlx::query(query), values);
    let execution = bound_query
        .execute(&mut *conn)
        .await
        .map_err(|err| format!("Falha ao executar comando na transação: {err}"))?;

    let rows_affected = execution.rows_affected();
    let raw_last_insert_id = execution.last_insert_rowid();
    let last_insert_id = if rows_affected > 0 && raw_last_insert_id > 0 {
        Some(raw_last_insert_id)
    } else {
        None
    };

    Ok(TxMutationResult {
        rows_affected,
        last_insert_id,
    })
}

pub(crate) async fn commit_transaction(
    state: &SqlTransactionState,
    tx_id: &str,
) -> Result<(), String> {
    let handle = remove_transaction_handle(state, tx_id)?;
    let mut conn_guard = handle.lock().await;
    let mut conn = conn_guard
        .take()
        .ok_or_else(|| format!("Conexão da transação já foi encerrada: {tx_id}"))?;
    drop(conn_guard);

    let commit_result = sqlx::query("COMMIT").execute(&mut conn).await;
    if let Err(err) = commit_result {
        let _ = sqlx::query("ROLLBACK").execute(&mut conn).await;
        let _ = conn.close().await;
        return Err(format!("Falha ao confirmar transação: {err}"));
    }

    conn.close()
        .await
        .map_err(|err| format!("Falha ao fechar conexão após commit: {err}"))?;

    Ok(())
}

pub(crate) async fn rollback_transaction(
    state: &SqlTransactionState,
    tx_id: &str,
) -> Result<(), String> {
    let handle = remove_transaction_handle(state, tx_id)?;
    let mut conn_guard = handle.lock().await;
    let mut conn = conn_guard
        .take()
        .ok_or_else(|| format!("Conexão da transação já foi encerrada: {tx_id}"))?;
    drop(conn_guard);

    let rollback_result = sqlx::query("ROLLBACK").execute(&mut conn).await;
    let close_result = conn.close().await;

    rollback_result.map_err(|err| format!("Falha ao reverter transação: {err}"))?;
    close_result.map_err(|err| format!("Falha ao fechar conexão após rollback: {err}"))?;

    Ok(())
}

#[tauri::command]
pub async fn begin_sql_transaction(
    app: tauri::AppHandle,
    state: tauri::State<'_, SqlTransactionState>,
) -> Result<String, String> {
    let (_, path, _) = crate::database::current_database_path(&app)?;
    let url = crate::database::database_url(&path);
    begin_transaction_with_url(&state, &url).await
}

#[tauri::command]
pub async fn tx_select(
    state: tauri::State<'_, SqlTransactionState>,
    tx_id: String,
    query: String,
    values: Vec<JsonValue>,
) -> Result<Vec<JsonMap<String, JsonValue>>, String> {
    select_in_transaction(&state, &tx_id, &query, values).await
}

#[tauri::command]
pub async fn tx_execute(
    state: tauri::State<'_, SqlTransactionState>,
    tx_id: String,
    query: String,
    values: Vec<JsonValue>,
) -> Result<TxMutationResult, String> {
    execute_in_transaction(&state, &tx_id, &query, values).await
}

#[tauri::command]
pub async fn commit_sql_transaction(
    state: tauri::State<'_, SqlTransactionState>,
    tx_id: String,
) -> Result<(), String> {
    commit_transaction(&state, &tx_id).await
}

#[tauri::command]
pub async fn rollback_sql_transaction(
    state: tauri::State<'_, SqlTransactionState>,
    tx_id: String,
) -> Result<(), String> {
    rollback_transaction(&state, &tx_id).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::path::PathBuf;

    static TEST_DIR_COUNTER: AtomicU64 = AtomicU64::new(0);

    fn create_temp_db_dir() -> PathBuf {
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .expect("system time should be after unix epoch")
            .as_nanos();
        let counter = TEST_DIR_COUNTER.fetch_add(1, Ordering::SeqCst);
        let dir = std::env::temp_dir().join(format!(
            "cash-fluence-sql-tx-test-{}-{}-{}",
            std::process::id(),
            timestamp,
            counter
        ));
        fs::create_dir_all(&dir).expect("temp dir should be created");
        dir
    }

    async fn setup_migrated_db(db_path: &std::path::Path) -> String {
        let url = crate::database::database_url(db_path);
        let options = SqliteConnectOptions::from_str(&url)
            .expect("valid sqlite url")
            .create_if_missing(true)
            .foreign_keys(true);
        let mut conn = SqliteConnection::connect_with(&options)
            .await
            .expect("should connect to temp sqlite db");

        let migrations = [
            include_str!("../../../../packages/core/src/database/sql/v1.sql"),
            include_str!("../../../../packages/core/src/database/sql/v2.sql"),
            include_str!("../../../../packages/core/src/database/sql/v3.sql"),
            include_str!("../../../../packages/core/src/database/sql/v4.sql"),
        ];

        for sql in migrations {
            sqlx::raw_sql(sql)
                .execute(&mut conn)
                .await
                .expect("migration should execute cleanly");
        }

        conn.close().await.expect("setup connection should close");
        url
    }

    #[test]
    fn commits_transaction_and_persists_changes() {
        tauri::async_runtime::block_on(async {
            let dir = create_temp_db_dir();
            let db_path = dir.join("test.db");
            let url = setup_migrated_db(&db_path).await;
            let state = SqlTransactionState::default();

            let tx_id = begin_transaction_with_url(&state, &url)
                .await
                .expect("begin should succeed");

            let insert_res = execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO categories (name, color, monthly_limit) VALUES ($1, $2, $3) RETURNING *;",
                vec![
                    JsonValue::String("Alimentação".to_string()),
                    JsonValue::String("#FF0000".to_string()),
                    serde_json::json!(1250.5),
                ],
            )
            .await
            .expect("insert should succeed");

            assert_eq!(insert_res.rows_affected, 1);
            assert!(insert_res.last_insert_id.is_some());
            let serialized = serde_json::to_value(&insert_res).expect("should serialize");
            assert_eq!(serialized.get("rowsAffected"), Some(&serde_json::json!(1)));
            assert_eq!(
                serialized.get("lastInsertId"),
                Some(&serde_json::json!(insert_res.last_insert_id.unwrap()))
            );

            let rows = select_in_transaction(
                &state,
                &tx_id,
                "SELECT id, name, color, monthly_limit FROM categories WHERE id = $1;",
                vec![serde_json::json!(insert_res.last_insert_id.unwrap())],
            )
            .await
            .expect("select inside tx should succeed");

            assert_eq!(rows.len(), 1);
            assert_eq!(rows[0].get("name"), Some(&JsonValue::String("Alimentação".to_string())));
            assert_eq!(rows[0].get("color"), Some(&JsonValue::String("#FF0000".to_string())));
            assert_eq!(rows[0].get("monthly_limit"), Some(&serde_json::json!(1250.5)));

            commit_transaction(&state, &tx_id)
                .await
                .expect("commit should succeed");

            // Double commit must fail
            let double_commit = commit_transaction(&state, &tx_id).await;
            assert!(double_commit.is_err());

            let verify_tx = begin_transaction_with_url(&state, &url)
                .await
                .expect("new tx should open");
            let persisted = select_in_transaction(
                &state,
                &verify_tx,
                "SELECT id, name FROM categories;",
                vec![],
            )
            .await
            .expect("select after commit should succeed");
            assert_eq!(persisted.len(), 1);
            commit_transaction(&state, &verify_tx).await.ok();

            fs::remove_dir_all(dir).ok();
        });
    }

    #[test]
    fn rolls_back_transaction_and_discards_changes() {
        tauri::async_runtime::block_on(async {
            let dir = create_temp_db_dir();
            let db_path = dir.join("test.db");
            let url = setup_migrated_db(&db_path).await;
            let state = SqlTransactionState::default();

            let tx_id = begin_transaction_with_url(&state, &url)
                .await
                .expect("begin should succeed");

            execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO categories (name, color, monthly_limit) VALUES ($1, $2, $3) RETURNING *;",
                vec![
                    JsonValue::String("Temporária".to_string()),
                    JsonValue::String("#00FF00".to_string()),
                    JsonValue::Null,
                ],
            )
            .await
            .expect("insert should succeed");

            rollback_transaction(&state, &tx_id)
                .await
                .expect("rollback should succeed");

            let verify_tx = begin_transaction_with_url(&state, &url)
                .await
                .expect("new tx should open");
            let rows = select_in_transaction(
                &state,
                &verify_tx,
                "SELECT * FROM categories;",
                vec![],
            )
            .await
            .expect("select should succeed");
            assert!(rows.is_empty(), "rolled-back insert must not persist");
            commit_transaction(&state, &verify_tx).await.ok();

            fs::remove_dir_all(dir).ok();
        });
    }

    #[test]
    fn enforces_foreign_keys_inside_transaction() {
        tauri::async_runtime::block_on(async {
            let dir = create_temp_db_dir();
            let db_path = dir.join("test.db");
            let url = setup_migrated_db(&db_path).await;
            let state = SqlTransactionState::default();

            let tx_id = begin_transaction_with_url(&state, &url)
                .await
                .expect("begin should succeed");

            let err = execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO plannings (amount, category_id, month, year) VALUES ($1, $2, $3, $4) RETURNING *;",
                vec![
                    serde_json::json!(500.0),
                    serde_json::json!(99999),
                    serde_json::json!(1),
                    serde_json::json!(2026),
                ],
            )
            .await
            .expect_err("foreign key violation must fail when foreign_keys(true) is active");

            assert!(
                err.to_lowercase().contains("foreign key"),
                "expected foreign key error, got: {err}"
            );

            rollback_transaction(&state, &tx_id)
                .await
                .expect("rollback should succeed");
            fs::remove_dir_all(dir).ok();
        });
    }

    #[test]
    fn tx_execute_reports_accurate_rows_affected_and_last_insert_id_for_returning_and_non_returning() {
        tauri::async_runtime::block_on(async {
            let dir = create_temp_db_dir();
            let db_path = dir.join("test.db");
            let url = setup_migrated_db(&db_path).await;
            let state = SqlTransactionState::default();

            let tx_id = begin_transaction_with_url(&state, &url)
                .await
                .expect("begin should succeed");

            let c1 = execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO categories (name, color, monthly_limit) VALUES ($1, $2, $3) RETURNING *;",
                vec![
                    JsonValue::String("Cat 1".to_string()),
                    JsonValue::String("#111111".to_string()),
                    JsonValue::Null,
                ],
            )
            .await
            .expect("insert 1 should succeed");
            assert_eq!(c1.rows_affected, 1);
            assert_eq!(c1.last_insert_id, Some(1));

            let c2 = execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO categories (name, color, monthly_limit) VALUES ($1, $2, $3) RETURNING *;",
                vec![
                    JsonValue::String("Cat 2".to_string()),
                    JsonValue::String("#222222".to_string()),
                    JsonValue::Null,
                ],
            )
            .await
            .expect("insert 2 should succeed");
            assert_eq!(c2.rows_affected, 1);
            assert_eq!(c2.last_insert_id, Some(2));

            let multi_update = execute_in_transaction(
                &state,
                &tx_id,
                "UPDATE categories SET color = $1 WHERE id IN ($2, $3) RETURNING *;",
                vec![
                    JsonValue::String("#333333".to_string()),
                    serde_json::json!(1),
                    serde_json::json!(2),
                ],
            )
            .await
            .expect("multi update should succeed");
            assert_eq!(multi_update.rows_affected, 2);

            let zero_update = execute_in_transaction(
                &state,
                &tx_id,
                "UPDATE categories SET color = $1 WHERE id = $2 RETURNING *;",
                vec![JsonValue::String("#444444".to_string()), serde_json::json!(999)],
            )
            .await
            .expect("zero-match update should succeed");
            assert_eq!(zero_update.rows_affected, 0);
            assert_eq!(zero_update.last_insert_id, None);

            // Conditional upsert like LockService.acquireLock
            let lock_acquire = execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO locks (key, expires_at) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET expires_at = excluded.expires_at WHERE expires_at < $3 RETURNING *;",
                vec![
                    JsonValue::String("recurrence_processor".to_string()),
                    JsonValue::String("2026-12-31T23:59:59Z".to_string()),
                    JsonValue::String("2026-12-27T00:00:00Z".to_string()),
                ],
            )
            .await
            .expect("initial lock insert should succeed");
            assert_eq!(lock_acquire.rows_affected, 1);

            // Contended lock: expires_at is NOT < $3, so 0 rows affected
            let lock_contended = execute_in_transaction(
                &state,
                &tx_id,
                "INSERT INTO locks (key, expires_at) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET expires_at = excluded.expires_at WHERE expires_at < $3 RETURNING *;",
                vec![
                    JsonValue::String("recurrence_processor".to_string()),
                    JsonValue::String("2027-01-01T00:00:00Z".to_string()),
                    JsonValue::String("2026-12-27T12:00:00Z".to_string()),
                ],
            )
            .await
            .expect("contended lock upsert should succeed with 0 rows");
            assert_eq!(lock_contended.rows_affected, 0);
            assert_eq!(lock_contended.last_insert_id, None);

            // Non-RETURNING DELETE
            let delete_res = execute_in_transaction(
                &state,
                &tx_id,
                "DELETE FROM categories WHERE id IN ($1, $2);",
                vec![serde_json::json!(1), serde_json::json!(2)],
            )
            .await
            .expect("delete should succeed");
            assert_eq!(delete_res.rows_affected, 2);

            commit_transaction(&state, &tx_id)
                .await
                .expect("commit should succeed");
            fs::remove_dir_all(dir).ok();
        });
    }

    #[test]
    fn closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete() {
        tauri::async_runtime::block_on(async {
            let dir = create_temp_db_dir();
            let db_path = dir.join("source.db");
            let moved_path = dir.join("moved.db");
            let url = setup_migrated_db(&db_path).await;
            let state = SqlTransactionState::default();

            let tx1 = begin_transaction_with_url(&state, &url)
                .await
                .expect("begin tx1 should succeed");
            execute_in_transaction(
                &state,
                &tx1,
                "INSERT INTO categories (name, color) VALUES ($1, $2) RETURNING *;",
                vec![
                    JsonValue::String("Move test".to_string()),
                    JsonValue::String("#ABCDEF".to_string()),
                ],
            )
            .await
            .expect("insert should succeed");
            commit_transaction(&state, &tx1)
                .await
                .expect("commit should succeed");

            assert!(state.transactions.lock().expect("lock").is_empty());

            // Must succeed immediately with no lingering open handle
            fs::rename(&db_path, &moved_path).expect("moving committed db must succeed");

            let moved_url = crate::database::database_url(&moved_path);
            let tx2 = begin_transaction_with_url(&state, &moved_url)
                .await
                .expect("begin tx2 should succeed");
            rollback_transaction(&state, &tx2)
                .await
                .expect("rollback should succeed");

            assert!(state.transactions.lock().expect("lock").is_empty());

            // Delete db and any sidecar files immediately
            for suffix in ["", "-wal", "-shm"] {
                let candidate = PathBuf::from(format!("{}{}", moved_path.display(), suffix));
                if candidate.exists() {
                    fs::remove_file(&candidate).expect("deleting rolled-back db must succeed");
                }
            }
            assert!(!moved_path.exists());

            fs::remove_dir_all(dir).ok();
        });
    }

    #[test]
    fn tx_select_decodes_sqlite_types_and_rejects_unknown_tx_id() {
        tauri::async_runtime::block_on(async {
            let dir = create_temp_db_dir();
            let db_path = dir.join("types.db");
            let url = setup_migrated_db(&db_path).await;
            let state = SqlTransactionState::default();

            let err = select_in_transaction(&state, "missing-tx", "SELECT 1;", vec![])
                .await
                .expect_err("unknown tx_id should fail");
            assert!(!err.is_empty());

            let tx_id = begin_transaction_with_url(&state, &url)
                .await
                .expect("begin should succeed");

            let rows = select_in_transaction(
                &state,
                &tx_id,
                "SELECT NULL AS null_col, $1 AS int_col, $2 AS real_col, $3 AS text_col, $4 AS bool_col, X'0102FF' AS blob_col;",
                vec![
                    serde_json::json!(42),
                    serde_json::json!(3.14),
                    JsonValue::String("olá".to_string()),
                    JsonValue::Bool(true),
                ],
            )
            .await
            .expect("select should decode all sqlite types");

            assert_eq!(rows.len(), 1);
            assert_eq!(rows[0].get("null_col"), Some(&JsonValue::Null));
            assert_eq!(rows[0].get("int_col"), Some(&serde_json::json!(42)));
            assert_eq!(rows[0].get("real_col"), Some(&serde_json::json!(3.14)));
            assert_eq!(rows[0].get("text_col"), Some(&JsonValue::String("olá".to_string())));
            assert_eq!(rows[0].get("bool_col"), Some(&serde_json::json!(1)));
            assert_eq!(rows[0].get("blob_col"), Some(&serde_json::json!([1, 2, 255])));

            rollback_transaction(&state, &tx_id).await.ok();
            fs::remove_dir_all(dir).ok();
        });
    }
}
