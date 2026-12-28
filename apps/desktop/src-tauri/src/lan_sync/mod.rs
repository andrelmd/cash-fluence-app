use std::collections::HashMap;
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::Duration;

use axum::extract::State;
use axum::http::StatusCode;
use axum::routing::post;
use axum::{Router};
use mdns_sd::{ServiceDaemon, ServiceEvent, ServiceInfo};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter};
use tokio::sync::{oneshot, Mutex};
use uuid::Uuid;

const SERVICE_TYPE: &str = "_cashfluence._tcp.local.";
const DEFAULT_SYNC_PORT: u16 = 47831;
const REQUEST_TIMEOUT_SECS: u64 = 15;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalSyncAddress {
    pub host: String,
    pub port: u16,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LanSyncStartOptions {
    pub device_id: String,
    pub device_name: String,
    pub platform: String,
    pub group_hash: String,
    pub pairing_active: bool,
    pub hlc: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LanSyncTxtUpdate {
    pub group_hash: String,
    pub pairing_active: bool,
    pub hlc: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DiscoveredPeerPayload {
    pub device_id: String,
    pub device_name: String,
    pub platform: String,
    pub host: String,
    pub port: u16,
    pub group_hash: String,
    pub pairing_active: bool,
    pub hlc: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IncomingRequestPayload {
    pub request_id: String,
    pub path: String,
    pub body: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OutgoingResponsePayload {
    pub status: u16,
    pub body: String,
}

struct RunningSession {
    daemon: ServiceDaemon,
    service_fullname: String,
    device_id: String,
    device_name: String,
    platform: String,
    address: LocalSyncAddress,
    shutdown_tx: Option<oneshot::Sender<()>>,
    fullname_to_device: Arc<Mutex<HashMap<String, String>>>,
}

#[derive(Clone, Default)]
pub struct LanSyncState {
    session: Arc<Mutex<Option<RunningSession>>>,
    pending_requests: Arc<Mutex<HashMap<String, oneshot::Sender<OutgoingResponsePayload>>>>,
}

#[derive(Clone)]
struct ServerContext {
    app: AppHandle,
    pending_requests: Arc<Mutex<HashMap<String, oneshot::Sender<OutgoingResponsePayload>>>>,
}

fn build_txt_properties(
    device_id: &str,
    device_name: &str,
    platform: &str,
    group_hash: &str,
    pairing_active: bool,
    hlc: &str,
) -> HashMap<String, String> {
    let mut props = HashMap::new();
    props.insert("id".to_string(), device_id.to_string());
    props.insert("name".to_string(), device_name.to_string());
    props.insert("platform".to_string(), platform.to_string());
    props.insert("group".to_string(), group_hash.to_string());
    props.insert(
        "pairing".to_string(),
        if pairing_active { "1" } else { "0" }.to_string(),
    );
    props.insert("hlc".to_string(), hlc.to_string());
    props
}

fn register_mdns_service(
    daemon: &ServiceDaemon,
    device_id: &str,
    device_name: &str,
    platform: &str,
    group_hash: &str,
    pairing_active: bool,
    hlc: &str,
    host: &str,
    port: u16,
) -> Result<String, String> {
    let short_id: String = device_id.chars().filter(|c| c.is_ascii_alphanumeric()).take(12).collect();
    let instance_name = format!("cf-{short_id}");
    let hostname = format!("cf-{short_id}.local.");
    let props = build_txt_properties(device_id, device_name, platform, group_hash, pairing_active, hlc);

    let service_info = ServiceInfo::new(
        SERVICE_TYPE,
        &instance_name,
        &hostname,
        host,
        port,
        props,
    )
    .map_err(|e| format!("Failed to create mDNS ServiceInfo: {e}"))?;

    let fullname = service_info.get_fullname().to_string();
    daemon
        .register(service_info)
        .map_err(|e| format!("Failed to register mDNS service: {e}"))?;

    Ok(fullname)
}

async fn forward_to_frontend(
    ctx: ServerContext,
    path: &'static str,
    body: String,
) -> (StatusCode, String) {
    let request_id = Uuid::new_v4().to_string();
    let (tx, rx) = oneshot::channel::<OutgoingResponsePayload>();

    {
        let mut pending = ctx.pending_requests.lock().await;
        pending.insert(request_id.clone(), tx);
    }

    let event = IncomingRequestPayload {
        request_id: request_id.clone(),
        path: path.to_string(),
        body,
    };

    if let Err(err) = ctx.app.emit("lan-sync://incoming-request", event) {
        let mut pending = ctx.pending_requests.lock().await;
        pending.remove(&request_id);
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            serde_json::json!({ "error": format!("Failed to dispatch request: {err}") }).to_string(),
        );
    }

    match tokio::time::timeout(Duration::from_secs(REQUEST_TIMEOUT_SECS), rx).await {
        Ok(Ok(response)) => {
            let status = StatusCode::from_u16(response.status).unwrap_or(StatusCode::INTERNAL_SERVER_ERROR);
            (status, response.body)
        }
        Ok(Err(_)) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            serde_json::json!({ "error": "Sync handler dropped response" }).to_string(),
        ),
        Err(_) => {
            let mut pending = ctx.pending_requests.lock().await;
            pending.remove(&request_id);
            (
                StatusCode::GATEWAY_TIMEOUT,
                serde_json::json!({ "error": "Sync request timed out" }).to_string(),
            )
        }
    }
}

async fn handle_pair(State(ctx): State<ServerContext>, body: String) -> (StatusCode, String) {
    forward_to_frontend(ctx, "/sync/v1/pair", body).await
}

async fn handle_exchange(State(ctx): State<ServerContext>, body: String) -> (StatusCode, String) {
    forward_to_frontend(ctx, "/sync/v1/exchange", body).await
}

#[tauri::command]
pub async fn lan_sync_start(
    app: AppHandle,
    state: tauri::State<'_, LanSyncState>,
    options: LanSyncStartOptions,
) -> Result<LocalSyncAddress, String> {
    let mut guard = state.session.lock().await;
    if let Some(existing) = guard.as_ref() {
        return Ok(existing.address.clone());
    }

    let local_ip = local_ip_address::local_ip()
        .map_err(|e| format!("Failed to determine local IP address: {e}"))?;
    let host = local_ip.to_string();

    let listener = match tokio::net::TcpListener::bind(("0.0.0.0", DEFAULT_SYNC_PORT)).await {
        Ok(listener) => listener,
        Err(_) => tokio::net::TcpListener::bind("0.0.0.0:0")
            .await
            .map_err(|e| format!("Failed to bind LAN sync HTTP server: {e}"))?,
    };
    let port = listener
        .local_addr()
        .map_err(|e| format!("Failed to read bound port: {e}"))?
        .port();

    let address = LocalSyncAddress {
        host: host.clone(),
        port,
    };

    let ctx = ServerContext {
        app: app.clone(),
        pending_requests: state.pending_requests.clone(),
    };

    let router = Router::new()
        .route("/sync/v1/pair", post(handle_pair))
        .route("/sync/v1/exchange", post(handle_exchange))
        .with_state(ctx);

    let (shutdown_tx, shutdown_rx) = oneshot::channel::<()>();
    tokio::spawn(async move {
        let server = axum::serve(listener, router.into_make_service_with_connect_info::<SocketAddr>())
            .with_graceful_shutdown(async move {
                let _ = shutdown_rx.await;
            });
        if let Err(err) = server.await {
            eprintln!("LAN sync HTTP server error: {err}");
        }
    });

    let daemon = ServiceDaemon::new().map_err(|e| format!("Failed to start mDNS daemon: {e}"))?;
    let service_fullname = register_mdns_service(
        &daemon,
        &options.device_id,
        &options.device_name,
        &options.platform,
        &options.group_hash,
        options.pairing_active,
        &options.hlc,
        &host,
        port,
    )?;

    let receiver = daemon
        .browse(SERVICE_TYPE)
        .map_err(|e| format!("Failed to browse mDNS services: {e}"))?;

    let fullname_to_device = Arc::new(Mutex::new(HashMap::<String, String>::new()));
    let fullname_map_clone = fullname_to_device.clone();
    let local_device_id = options.device_id.clone();

    std::thread::spawn(move || {
        while let Ok(event) = receiver.recv() {
            match event {
                ServiceEvent::ServiceResolved(info) => {
                    let props = info.get_properties();
                    let device_id = props
                        .get_property_val_str("id")
                        .unwrap_or_default()
                        .to_string();
                    if device_id.is_empty() || device_id == local_device_id {
                        continue;
                    }

                    let Some(addr) = info.get_addresses_v4().into_iter().next() else {
                        continue;
                    };

                    let payload = DiscoveredPeerPayload {
                        device_id: device_id.clone(),
                        device_name: props
                            .get_property_val_str("name")
                            .unwrap_or("Dispositivo")
                            .to_string(),
                        platform: props
                            .get_property_val_str("platform")
                            .unwrap_or("desktop")
                            .to_string(),
                        host: addr.to_string(),
                        port: info.get_port(),
                        group_hash: props
                            .get_property_val_str("group")
                            .unwrap_or_default()
                            .to_string(),
                        pairing_active: props.get_property_val_str("pairing") == Some("1"),
                        hlc: props
                            .get_property_val_str("hlc")
                            .unwrap_or_default()
                            .to_string(),
                    };

                    if let Ok(mut map) = fullname_map_clone.try_lock() {
                        map.insert(info.get_fullname().to_string(), device_id);
                    }

                    let _ = app.emit("lan-sync://peer-discovered", payload);
                }
                ServiceEvent::ServiceRemoved(_, fullname) => {
                    if let Ok(mut map) = fullname_map_clone.try_lock() {
                        if let Some(device_id) = map.remove(&fullname) {
                            let _ = app.emit("lan-sync://peer-lost", device_id);
                        }
                    }
                }
                _ => {}
            }
        }
    });

    *guard = Some(RunningSession {
        daemon,
        service_fullname,
        device_id: options.device_id,
        device_name: options.device_name,
        platform: options.platform,
        address: address.clone(),
        shutdown_tx: Some(shutdown_tx),
        fullname_to_device,
    });

    Ok(address)
}

#[tauri::command]
pub async fn lan_sync_stop(state: tauri::State<'_, LanSyncState>) -> Result<(), String> {
    let session = {
        let mut guard = state.session.lock().await;
        guard.take()
    };

    if let Some(mut running) = session {
        let _ = running.daemon.unregister(&running.service_fullname);
        let _ = running.daemon.shutdown();
        if let Some(tx) = running.shutdown_tx.take() {
            let _ = tx.send(());
        }
        running.fullname_to_device.lock().await.clear();
    }

    Ok(())
}

#[tauri::command]
pub async fn lan_sync_update_txt(
    state: tauri::State<'_, LanSyncState>,
    update: LanSyncTxtUpdate,
) -> Result<(), String> {
    let mut guard = state.session.lock().await;
    let Some(running) = guard.as_mut() else {
        return Ok(());
    };

    let _ = running.daemon.unregister(&running.service_fullname);
    let new_fullname = register_mdns_service(
        &running.daemon,
        &running.device_id,
        &running.device_name,
        &running.platform,
        &update.group_hash,
        update.pairing_active,
        &update.hlc,
        &running.address.host,
        running.address.port,
    )?;
    running.service_fullname = new_fullname;

    Ok(())
}

#[tauri::command]
pub async fn lan_sync_get_local_address(
    state: tauri::State<'_, LanSyncState>,
) -> Result<Option<LocalSyncAddress>, String> {
    let guard = state.session.lock().await;
    Ok(guard.as_ref().map(|s| s.address.clone()))
}

#[tauri::command]
pub async fn lan_sync_send_request(
    host: String,
    port: u16,
    path: String,
    body: String,
) -> Result<OutgoingResponsePayload, String> {
    let normalized_path = if path.starts_with('/') {
        path
    } else {
        format!("/{path}")
    };
    let url = format!("http://{host}:{port}{normalized_path}");

    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(REQUEST_TIMEOUT_SECS))
        .build()
        .map_err(|e| format!("Failed to build HTTP client: {e}"))?;

    let response = client
        .post(&url)
        .header("content-type", "application/json")
        .body(body)
        .send()
        .await
        .map_err(|e| format!("LAN sync request failed: {e}"))?;

    let status = response.status().as_u16();
    let response_body = response
        .text()
        .await
        .map_err(|e| format!("Failed to read response body: {e}"))?;

    Ok(OutgoingResponsePayload {
        status,
        body: response_body,
    })
}

#[tauri::command]
pub async fn lan_sync_respond_request(
    state: tauri::State<'_, LanSyncState>,
    request_id: String,
    status: u16,
    body: String,
) -> Result<(), String> {
    let sender = {
        let mut pending = state.pending_requests.lock().await;
        pending.remove(&request_id)
    };

    if let Some(tx) = sender {
        let _ = tx.send(OutgoingResponsePayload { status, body });
    }

    Ok(())
}
