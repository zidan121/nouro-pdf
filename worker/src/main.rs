use redis::AsyncCommands;
use sqlx::{migrate::Migrator, postgres::PgPoolOptions};
use std::{env, time::Duration};

static MIGRATOR: Migrator = sqlx::migrate!("../database/migrations");

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();

    tracing_subscriber::fmt()
        .with_env_filter(env::var("RUST_LOG").unwrap_or_else(|_| "info".into()))
        .init();

    let database_url = env::var("DATABASE_URL")?;
    let redis_url = env::var("REDIS_URL")?;

    let db = PgPoolOptions::new()
        .max_connections(5)
        .acquire_timeout(Duration::from_secs(10))
        .connect(&database_url)
        .await?;

    MIGRATOR.run(&db).await?;
    tracing::info!("Worker connected to PostgreSQL");

    let client = redis::Client::open(redis_url)?;
    let mut connection = client.get_multiplexed_async_connection().await?;
    let pong: String = redis::cmd("PING").query_async(&mut connection).await?;
    if pong != "PONG" {
        return Err("Redis health check returned an unexpected response".into());
    }

    tracing::info!("Worker connected to Redis");
    tracing::info!("Worker infrastructure is ready; job execution is the next milestone.");

    // Do not consume jobs until the durable job-claim and processing lifecycle
    // is implemented. This prevents jobs from being removed from the queue
    // before a worker can safely record and recover their state.
    let _: Option<String> = connection.get("neuro_pdf:worker_status").await.ok();
    drop(connection);
    drop(client);
    drop(db);

    Ok(())
}
