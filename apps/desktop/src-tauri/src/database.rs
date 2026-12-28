use std::fs;
use std::io;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

const DEFAULT_DB_HOST: &str = "cash_fluence";
const CONFIG_FILE_NAME: &str = "database-config.json";
const SIDECAR_SUFFIXES: [&str; 2] = ["-wal", "-shm"];

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DatabaseInfo {
    pub path: String,
    pub url: String,
    pub is_custom: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DatabaseMoveDestination {
    pub target_path: String,
    pub exists: bool,
    pub is_same_location: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct DatabaseConfig {
    path: String,
}

pub fn app_config_dir(identifier: &str) -> Result<PathBuf, String> {
    dirs::config_dir()
        .map(|dir| dir.join(identifier))
        .ok_or_else(|| "Não foi possível determinar o diretório de configuração do aplicativo.".to_string())
}

pub fn default_db_host() -> String {
    dotenv::var("VITE_DB_HOST").unwrap_or_else(|_| DEFAULT_DB_HOST.to_string())
}

pub fn default_database_path(config_dir: &Path, db_host: &str) -> PathBuf {
    config_dir.join(format!("{db_host}.db"))
}

pub fn database_url(path: &Path) -> String {
    format!("sqlite:{}", path.to_string_lossy())
}

pub fn resolve_database_path(config_dir: &Path, db_host: &str) -> Result<(PathBuf, bool), String> {
    if let Some(custom_path) = read_configured_path(config_dir)? {
        return Ok((custom_path, true));
    }

    Ok((default_database_path(config_dir, db_host), false))
}

fn config_file_path(config_dir: &Path) -> PathBuf {
    config_dir.join(CONFIG_FILE_NAME)
}

fn read_configured_path(config_dir: &Path) -> Result<Option<PathBuf>, String> {
    let config_path = config_file_path(config_dir);
    if !config_path.exists() {
        return Ok(None);
    }

    let content = fs::read_to_string(&config_path)
        .map_err(|err| format!("Não foi possível ler a configuração do banco de dados: {err}"))?;
    let config: DatabaseConfig = serde_json::from_str(&content)
        .map_err(|err| format!("Configuração do banco de dados inválida: {err}"))?;
    let configured_path = config.path.trim();

    if configured_path.is_empty() {
        return Ok(None);
    }

    Ok(Some(PathBuf::from(configured_path)))
}

fn write_database_config(config_dir: &Path, database_path: &Path) -> Result<(), String> {
    fs::create_dir_all(config_dir).map_err(|err| {
        format!("Não foi possível criar o diretório de configuração do banco de dados: {err}")
    })?;

    let payload = DatabaseConfig {
        path: database_path.to_string_lossy().to_string(),
    };
    let content = serde_json::to_string_pretty(&payload)
        .map_err(|err| format!("Não foi possível serializar a configuração do banco de dados: {err}"))?;
    let config_path = config_file_path(config_dir);
    let temp_path = config_path.with_extension("json.tmp");

    fs::write(&temp_path, content).map_err(|err| {
        format!("Não foi possível salvar a configuração do banco de dados: {err}")
    })?;

    if let Err(err) = fs::rename(&temp_path, &config_path) {
        let _ = fs::remove_file(&temp_path);
        return Err(format!("Não foi possível salvar a configuração do banco de dados: {err}"));
    }

    Ok(())
}

fn database_info(path: &Path, is_custom: bool) -> DatabaseInfo {
    DatabaseInfo {
        path: path.to_string_lossy().to_string(),
        url: database_url(path),
        is_custom,
    }
}

fn database_file_variants(path: &Path) -> Vec<PathBuf> {
    let mut variants = vec![path.to_path_buf()];

    for suffix in SIDECAR_SUFFIXES {
        let mut os_path = path.as_os_str().to_os_string();
        os_path.push(suffix);
        variants.push(PathBuf::from(os_path));
    }

    variants
}

fn remove_file_if_exists(path: &Path) -> io::Result<()> {
    match fs::remove_file(path) {
        Ok(()) => Ok(()),
        Err(err) if err.kind() == io::ErrorKind::NotFound => Ok(()),
        Err(err) => Err(err),
    }
}

fn remove_database_files(path: &Path) -> Result<(), String> {
    for variant in database_file_variants(path) {
        remove_file_if_exists(&variant)
            .map_err(|err| format!("Não foi possível excluir o banco de dados: {err}"))?;
    }

    Ok(())
}

fn ensure_parent_directory(path: &Path, is_custom: bool) -> Result<(), String> {
    let parent = path
        .parent()
        .ok_or_else(|| "Caminho do banco de dados inválido.".to_string())?;

    if is_custom {
        if !parent.is_dir() {
            return Err(format!(
                "O diretório do banco de dados não está disponível: {}",
                parent.display()
            ));
        }
        return Ok(());
    }

    fs::create_dir_all(parent).map_err(|err| {
        format!("Não foi possível criar o diretório do banco de dados: {err}")
    })?;

    if !parent.is_dir() {
        return Err(format!(
            "O diretório do banco de dados não está disponível: {}",
            parent.display()
        ));
    }

    Ok(())
}

fn validate_target_folder(folder: &Path) -> Result<(), String> {
    if !folder.is_dir() {
        return Err("A pasta selecionada não existe ou não está disponível.".to_string());
    }

    Ok(())
}

fn build_target_path(source: &Path, target_folder: &Path) -> Result<PathBuf, String> {
    let file_name = source
        .file_name()
        .ok_or_else(|| "Nome do arquivo do banco de dados inválido.".to_string())?;

    Ok(target_folder.join(file_name))
}

fn same_location(source: &Path, target: &Path) -> bool {
    if source == target {
        return true;
    }

    let source_parent = source.parent().and_then(|parent| fs::canonicalize(parent).ok());
    let target_parent = target.parent().and_then(|parent| fs::canonicalize(parent).ok());

    match (source_parent, target_parent) {
        (Some(source_parent), Some(target_parent)) => {
            source_parent == target_parent && source.file_name() == target.file_name()
        }
        _ => false,
    }
}

fn move_file(source: &Path, target: &Path) -> io::Result<()> {
    match fs::rename(source, target) {
        Ok(()) => Ok(()),
        Err(err) if err.kind() == io::ErrorKind::CrossesDevices => {
            fs::copy(source, target)?;
            fs::remove_file(source)?;
            Ok(())
        }
        Err(err) => Err(err),
    }
}

fn move_database_files(source: &Path, target: &Path, overwrite: bool) -> Result<(), String> {
    let source_files = database_file_variants(source);
    let target_files = database_file_variants(target);

    if !overwrite && target_files.iter().any(|path| path.exists()) {
        return Err("Já existe um banco de dados na pasta selecionada.".to_string());
    }

    if overwrite {
        for path in &target_files {
            remove_file_if_exists(path)
                .map_err(|err| format!("Não foi possível sobrescrever o banco de dados: {err}"))?;
        }
    }

    let mut moved_files: Vec<(PathBuf, PathBuf)> = Vec::new();

    for (source_file, target_file) in source_files.iter().zip(target_files.iter()) {
        if !source_file.exists() {
            continue;
        }

        if let Err(err) = move_file(source_file, target_file) {
            for (moved_source, moved_target) in moved_files.iter().rev() {
                if moved_source.exists() {
                    let _ = remove_file_if_exists(moved_target);
                } else {
                    let _ = move_file(moved_target, moved_source);
                }
            }
            return Err(format!("Não foi possível mover o banco de dados: {err}"));
        }

        moved_files.push((source_file.clone(), target_file.clone()));
    }

    Ok(())
}

pub(crate) fn current_database_path(app: &AppHandle) -> Result<(PathBuf, PathBuf, bool), String> {
    let config_dir = app
        .path()
        .app_config_dir()
        .map_err(|_| "Não foi possível determinar o diretório de configuração do aplicativo.".to_string())?;
    let (path, is_custom) = resolve_database_path(&config_dir, &default_db_host())?;

    Ok((config_dir, path, is_custom))
}

#[tauri::command]
pub fn get_database_info(app: AppHandle) -> Result<DatabaseInfo, String> {
    let (_, path, is_custom) = current_database_path(&app)?;
    Ok(database_info(&path, is_custom))
}

#[tauri::command]
pub fn ensure_database_directory(app: AppHandle) -> Result<(), String> {
    let (_, path, is_custom) = current_database_path(&app)?;
    ensure_parent_directory(&path, is_custom)
}

#[tauri::command]
pub fn check_move_destination(app: AppHandle, target_folder: String) -> Result<DatabaseMoveDestination, String> {
    let (_, source, _) = current_database_path(&app)?;
    let target_folder_path = PathBuf::from(target_folder);
    validate_target_folder(&target_folder_path)?;
    let target = build_target_path(&source, &target_folder_path)?;
    let target_files = database_file_variants(&target);

    Ok(DatabaseMoveDestination {
        target_path: target.to_string_lossy().to_string(),
        exists: target_files.iter().any(|path| path.exists()),
        is_same_location: same_location(&source, &target),
    })
}

#[tauri::command]
pub fn move_database(app: AppHandle, target_folder: String, overwrite: bool) -> Result<DatabaseInfo, String> {
    let (config_dir, source, _) = current_database_path(&app)?;
    let target_folder_path = PathBuf::from(target_folder);
    validate_target_folder(&target_folder_path)?;
    let target = build_target_path(&source, &target_folder_path)?;

    if same_location(&source, &target) {
        return Err("O banco de dados já está salvo nesta pasta.".to_string());
    }

    if !source.exists() {
        return Err(format!("Arquivo do banco de dados não encontrado: {}", source.display()));
    }

    move_database_files(&source, &target, overwrite)?;

    if let Err(err) = write_database_config(&config_dir, &target) {
        let _ = move_database_files(&target, &source, true);
        return Err(err);
    }

    Ok(database_info(&target, true))
}

#[tauri::command]
pub fn delete_database(app: AppHandle) -> Result<(), String> {
    let (_, path, _) = current_database_path(&app)?;
    remove_database_files(&path)
}

#[tauri::command]
pub fn reset_database_location(app: AppHandle) -> Result<DatabaseInfo, String> {
    let config_dir = app
        .path()
        .app_config_dir()
        .map_err(|_| "Não foi possível determinar o diretório de configuração do aplicativo.".to_string())?;
    let config_path = config_file_path(&config_dir);

    if config_path.exists() {
        fs::remove_file(&config_path)
            .map_err(|err| format!("Não foi possível redefinir o local do banco de dados: {err}"))?;
    }

    let path = default_database_path(&config_dir, &default_db_host());
    Ok(database_info(&path, false))
}

#[tauri::command]
pub fn write_backup_file(path: String, content: String) -> Result<(), String> {
    if path.trim().is_empty() {
        return Err("Caminho do arquivo de backup inválido.".to_string());
    }

    fs::write(&path, content)
        .map_err(|err| format!("Não foi possível salvar o arquivo de backup '{path}': {err}"))
}

#[tauri::command]
pub fn read_backup_file(path: String) -> Result<String, String> {
    if path.trim().is_empty() {
        return Err("Caminho do arquivo de backup inválido.".to_string());
    }

    fs::read_to_string(&path)
        .map_err(|err| format!("Não foi possível ler o arquivo de backup '{path}': {err}"))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicU64, Ordering};
    use std::time::{SystemTime, UNIX_EPOCH};

    static TEST_COUNTER: AtomicU64 = AtomicU64::new(0);

    fn create_temp_dir() -> PathBuf {
        let timestamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .expect("system time should be after unix epoch")
            .as_nanos();
        let counter = TEST_COUNTER.fetch_add(1, Ordering::SeqCst);
        let dir = std::env::temp_dir().join(format!(
            "cash-fluence-database-test-{}-{}-{}",
            std::process::id(),
            timestamp,
            counter
        ));
        fs::create_dir_all(&dir).expect("temp dir should be created");
        dir
    }

    fn write_file(path: &Path, content: &str) {
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent).expect("parent dir should be created");
        }
        fs::write(path, content).expect("file should be written");
    }

    #[test]
    fn resolves_default_database_path_without_config() {
        let config_dir = create_temp_dir();
        let (path, is_custom) =
            resolve_database_path(&config_dir, "cash_fluence").expect("path should resolve");

        assert_eq!(path, config_dir.join("cash_fluence.db"));
        assert!(!is_custom);

        fs::remove_dir_all(config_dir).ok();
    }

    #[test]
    fn resolves_custom_database_path_from_config_file() {
        let config_dir = create_temp_dir();
        let custom_path = config_dir.join("external").join("custom.db");
        write_database_config(&config_dir, &custom_path).expect("config should be written");

        let (path, is_custom) =
            resolve_database_path(&config_dir, "cash_fluence").expect("path should resolve");

        assert_eq!(path, custom_path);
        assert!(is_custom);

        fs::remove_dir_all(config_dir).ok();
    }

    #[test]
    fn creates_default_parent_directory_and_rejects_missing_custom_directory() {
        let config_dir = create_temp_dir();
        let default_path = config_dir.join("nested").join("cash_fluence.db");

        ensure_parent_directory(&default_path, false).expect("default parent should be created");
        assert!(config_dir.join("nested").is_dir());

        let missing_custom_path = config_dir.join("missing").join("cash_fluence.db");
        let error = ensure_parent_directory(&missing_custom_path, true)
            .expect_err("missing custom directory should block initialization");
        assert!(error.contains("não está disponível"));

        fs::remove_dir_all(config_dir).ok();
    }

    #[test]
    fn moves_database_and_sidecar_files() {
        let root = create_temp_dir();
        let source = root.join("source").join("cash_fluence.db");
        let target_dir = root.join("target");
        let target = target_dir.join("cash_fluence.db");
        write_file(&source, "db");
        write_file(&PathBuf::from(format!("{}-wal", source.display())), "wal");
        write_file(&PathBuf::from(format!("{}-shm", source.display())), "shm");
        fs::create_dir_all(&target_dir).expect("target dir should exist");

        move_database_files(&source, &target, false).expect("files should move");

        assert!(!source.exists());
        assert!(target.exists());
        assert!(PathBuf::from(format!("{}-wal", target.display())).exists());
        assert!(PathBuf::from(format!("{}-shm", target.display())).exists());

        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn refuses_to_overwrite_destination_unless_allowed() {
        let root = create_temp_dir();
        let source = root.join("source").join("cash_fluence.db");
        let target = root.join("target").join("cash_fluence.db");
        write_file(&source, "source");
        write_file(&target, "target");

        let error = move_database_files(&source, &target, false)
            .expect_err("existing destination should require overwrite");
        assert!(error.contains("Já existe"));

        move_database_files(&source, &target, true).expect("overwrite should move files");
        assert_eq!(fs::read_to_string(&target).expect("target should be readable"), "source");
        assert!(!source.exists());

        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn deletes_database_and_sidecar_files_ignoring_missing_files() {
        let root = create_temp_dir();
        let path = root.join("cash_fluence.db");
        write_file(&path, "db");
        write_file(&PathBuf::from(format!("{}-wal", path.display())), "wal");

        remove_database_files(&path).expect("files should be deleted");
        assert!(!path.exists());
        assert!(!PathBuf::from(format!("{}-wal", path.display())).exists());

        remove_database_files(&path).expect("missing files should be ignored");

        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn writes_and_reads_utf8_json_backup_file_round_trip() {
        let root = create_temp_dir();
        let backup_path = root.join("backup-cash-fluence.json");
        let path_str = backup_path.to_string_lossy().to_string();
        let payload = r#"{
  "format": "cash-fluence-backup",
  "version": 1,
  "data": {
    "categories": [
      { "id": 1, "name": "Alimentação & Café" }
    ]
  }
}"#;

        write_backup_file(path_str.clone(), payload.to_string())
            .expect("backup file should be created and written");
        let read_back = read_backup_file(path_str.clone()).expect("backup file should be readable");
        assert_eq!(read_back, payload);

        let updated_payload = r#"{"format":"cash-fluence-backup","version":1,"data":{}}"#;
        write_backup_file(path_str.clone(), updated_payload.to_string())
            .expect("existing backup file should be overwritten");
        let read_updated = read_backup_file(path_str).expect("updated backup file should be readable");
        assert_eq!(read_updated, updated_payload);

        fs::remove_dir_all(root).ok();
    }

    #[test]
    fn returns_contextual_error_when_reading_missing_or_writing_invalid_backup_file() {
        let root = create_temp_dir();
        let missing_path = root.join("nao-existe.json").to_string_lossy().to_string();

        let read_err = read_backup_file(missing_path)
            .expect_err("reading missing backup file should fail");
        assert!(read_err.contains("Não foi possível ler o arquivo de backup"));

        let missing_parent_path = root
            .join("pasta-inexistente")
            .join("backup.json")
            .to_string_lossy()
            .to_string();
        let write_err = write_backup_file(missing_parent_path, "{}".to_string())
            .expect_err("writing to missing directory should fail");
        assert!(write_err.contains("Não foi possível salvar o arquivo de backup"));

        fs::remove_dir_all(root).ok();
    }
}
