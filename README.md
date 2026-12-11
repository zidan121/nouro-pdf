# NEURO PDF

An independent, Rust-first document processing platform with a hybrid native-engine architecture.

## Architecture

- **API:** Rust, Axum and Tokio
- **Worker:** separate Rust executable
- **Database:** PostgreSQL through SQLx
- **Migrations:** SQLx embedded migrations
- **Queue/cache:** Redis (connection verified; durable job claiming is next)
- **Frontend:** static HTML, CSS and JavaScript
- **Document engines:** isolated adapters planned for qpdf, PDFium, LibreOffice, Tesseract, ImageMagick and optional Ghostscript

## Current milestone

The API and worker now establish PostgreSQL and Redis connections. The API runs database migrations on startup and exposes a dependency-aware health endpoint at `/api/v1/health`.

The worker verifies its database and Redis connections but deliberately does not consume queue messages yet. Durable job claiming, retries and crash recovery must be implemented before consuming jobs.

Document upload and processing endpoints are not active yet. Authentication and per-user document authorization will be implemented before accepting private documents.

## Development prerequisites

- Rust stable toolchain and Cargo
- Docker Engine or Docker Desktop with Compose

## Local development

1. Copy `.env.example` to `.env`.
2. Start PostgreSQL and Redis:

   ```bash
   docker compose up -d
   ```

3. Run the API:

   ```bash
   cargo run -p neuro-pdf-api
   ```

4. Check `http://localhost:8080/api/v1/health`. A healthy response reports both PostgreSQL and Redis as connected.

5. In another terminal, run the worker:

   ```bash
   cargo run -p neuro-pdf-worker
   ```

## Database

SQL migrations are stored in `database/migrations` and are applied automatically by both API and worker startup. The initial schema contains users, documents and processing jobs.

## Security principles

- Never store uploads under a publicly served directory.
- Validate file signatures and content, not only extensions.
- Authorize every document and job against its owner.
- Run native engines with resource limits and isolated temporary directories.
- Enforce upload limits, execution timeouts, per-user quotas and retention policies.
- Never commit secrets or production credentials.
- Review each native engine's license and deployment obligations before commercial distribution.

## Planned milestones

1. Foundation, PostgreSQL, Redis and migrations
2. Authentication and account management
3. Private upload/storage pipeline
4. Durable Redis-backed jobs and worker execution
5. Core PDF operations
6. Office/image conversion and PDF/A
7. OCR, forms, signatures, redaction and comparison
8. AI summarization, translation and Markdown export
9. Admin dashboards, quotas, plans and workflows
10. Security hardening, tests and deployment
