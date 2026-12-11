use axum::{extract::State, http::StatusCode, response::IntoResponse, routing::get, Json, Router};
use serde::Serialize;
use std::{env, net::SocketAddr};
use tower_http::trace::TraceLayer;

#[derive(Clone)]
struct AppState { app_name: String }

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    application: String,
    version: &'static str,
}

async fn health(State(state): State<AppState>) -> impl IntoResponse {
    (StatusCode::OK, Json(HealthResponse {
        status: "ok",
        application: state.app_name,
        version: env!("CARGO_PKG_VERSION"),
    }))
}

async fn root() -> &'static str {
    "NEURO PDF API is running"
}

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt()
        .with_env_filter(env::var("RUST_LOG").unwrap_or_else(|_| "info,tower_http=info".into()))
        .init();

    let state = AppState {
        app_name: env::var("APP_NAME").unwrap_or_else(|_| "NEURO PDF".into()),
    };
    let host = env::var("APP_HOST").unwrap_or_else(|_| "127.0.0.1".into());
    let port: u16 = env::var("APP_PORT").unwrap_or_else(|_| "8080".into())
        .parse().expect("APP_PORT must be a valid port");

    let app = Router::new()
        .route("/", get(root))
        .route("/api/v1/health", get(health))
        .with_state(state)
        .layer(TraceLayer::new_for_http());

    let address: SocketAddr = format!("{host}:{port}").parse()
        .expect("APP_HOST and APP_PORT must form a valid socket address");
    let listener = tokio::net::TcpListener::bind(address).await
        .expect("failed to bind API listener");

    tracing::info!("NEURO PDF API listening on http://{address}");
    axum::serve(listener, app).await.expect("API server failed");
}
