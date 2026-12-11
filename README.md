# NEURO PDF

An independent, Rust-first document processing platform inspired by the broad workflow of online PDF tool suites.

## Architecture

- **API:** Rust, Axum, Tokio
- **Worker:** separate Rust executable for background processing
- **Database:** PostgreSQL (SQLx integration is next)
- **Queue/cache:** Redis (worker queue integration is next)
- **Frontend:** static HTML, CSS and JavaScript
- **Document engines:** isolated adapters around qpdf, PDFium, LibreOffice, Tesseract, ImageMagick and optional Ghostscript

## Repository status

This is the initial foundation milestone. It provides the workspace layout, API health endpoint, worker entry point, initial relational schema, Docker development infrastructure and frontend landing page. Processing tools, authentication, database connectivity and queue consumption are not active yet.

## Planned milestones

1. Foundation, API, database connectivity and migrations
2. Private upload/storage pipeline
3. Redis-backed jobs and worker execution
4. Core PDF operations: merge, split, extract, remove, reorder, rotate
5. Compression, watermark, page numbers, crop and repair
6. Office/image conversion and PDF/A
7. OCR, forms, signatures, redaction and comparison
8. AI summarization, translation and Markdown export
9. User/admin dashboards, quotas, plans and workflow automation
10. Security hardening, testing and deployment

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

4. Run the worker in a second terminal:

   ```bash
   cargo run -p neuro-pdf-worker
   ```

5. Check `http://localhost:8080/api/v1/health`.

The current frontend is a design starter; static asset serving will be connected in the next milestone.

## Security principles

- Never store uploads under a publicly served directory.
- Validate file signatures and content, not only extensions.
- Authorize every document and job against its owner.
- Run native engines with resource limits and isolated temporary directories.
- Enforce upload limits, execution timeouts, per-user quotas and retention policies.
- Never commit secrets or production credentials.
- Review each native engine's license and deployment obligations before commercial distribution.
