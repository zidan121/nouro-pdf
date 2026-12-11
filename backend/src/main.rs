use axum::{
    extract::State,
    http::StatusCode,
    response::IntoResponse,
    routing::get,
    Json,
    Router,
};
use redis::AsyncCommands;
use serde::Serialize;
use sqlx::{migrate::Migrator, postgres::PgPoolOptions, PgPool};
use std::{env, net::SocketAddr, time::Duration};
use tower_http::trace::TraceLayer;

static MIGRATOR: Migrator = sqlx::migrate!("../database/migrations");

#[derive(Clone)]
struct AppState {
    app_name: String,
    db: PgPool,
    redis: redis::Client,
}

#[derive(Serialize)]
struct DependencyStatus {
    status: &'static str,
}

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    application: String,
    version: &'static str,
    database: DependencyStatus,
    redis: DependencyStatus,
}

async fn health(State(state): State<AppState>) -> impl IntoResponse {
    let database_ok = sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&state.db)
        .await
        .is_ok();

    let redis_ok = match state.redis.get_multiplexed_async_connection().await {
        Ok(mut connection) => {
            let result: redis::RedisResult<String> =
                redis::cmd("PING").query_async(&mut connection).await;
            matches!(result.as_deref(), Ok("PONG"))
        }
        Err(_) => false,
    };

    let all_healthy = database_ok && redis_ok;
    let status_code = if all_healthy {
        StatusCode::OK
    } else {
        StatusCode::SERVICE_UNAVAILABLE
    };

    (
        status_code,
        Json(HealthResponse {
            status: if all_healthy { "ok" } else { "degraded" },
            application: state.app_name,
            version: env!("CARGO_PKG_VERSION"),
            database: DependencyStatus {
                status: if database_ok { "connected" } else { "unavailable" },
            },
            redis: DependencyStatus {
                status: if redis_ok { "connected" } else { "unavailable" },
            },
        }),
    )
}

async fn root() -> &'static str {
    "NEURO PDF API is running"
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(
            env::var("RUST_LOG").unwrap_or_else(|_| "info,tower_http=info".into()),
        )
        .init();

    let database_url = env::var("DATABASE_URL")?;
    let redis_url = env::var("REDIS_URL")?;
    let max_connections: u32 = env::var("DATABASE_MAX_CONNECTIONS")
        .unwrap_or_else(|_| "10".into())
        .parse()?;

    let db = PgPoolOptions::new()
        .max_connections(max_connections)
        .acquire_timeout(Duration::from_secs(10))
        .connect(&database_url)
        .await?;

    MIGRATOR.run(&db).await?;
    tracing::info!("PostgreSQL connected and migrations are up to date");

    let redis = redis::Client::open(redis_url)?;
    let mut redis_connection = redis.get_multiplexed_async_connection().await?;
    let pong: String = redis_connection.get("neuro_pdf:startup_probe").await
        .unwrap_or_else(|_| String::new());
    let _: String = redis::cmd("PING")
        .query_async(&mut redis_connection)
        .await?;
    let _ = pong;
    tracing::info!("Redis connection verified");

    let state = AppState {
        app_name: env::var("APP_NAME").unwrap_or_else(|_| "NEURO PDF".into()),
        db,
        redis,
    };

    let host = env::var("APP_HOST").unwrap_or_else(|_| "127.0.0.1".into());
    let port: u16 = env::var("APP_PORT")
        .unwrap_or_else(|_| "8080".into())
        .parse()?;

    let app = Router::new()
        .route("/", get(root))
        .route("/api/v1/health", get(health))
        .with_state(state)
        .layer(TraceLayer::new_for_http());

    let address: SocketAddr = format!("{host}:{port}").parse()?;
    let listener = tokio::net::TcpListener::bind(address).await?;

    tracing::info!("NEURO PDF API listening on http://{address}");
    axum::serve(listener, app).await?;

    Ok(())
}
