# NEURO PDF

NEURO PDF is a guest-first PDF utility. The first browser MVP processes documents locally: no account, no login, and selected PDF files are not uploaded to a server.

## Try the browser MVP (Windows)

Requirements: Windows 10/11, Python 3 (or another static HTTP server), and internet access to load the PDF engine CDN.

1. Download or clone this repository.
2. Open PowerShell and change directory to the frontend folder, for example:
   ```powershell
   cd C:\path\to\nouro-pdf\frontend
   ```
3. Start the local web server:
   ```powershell
   py -m http.server 5500
   ```
4. Open **http://localhost:5500** in Chrome or Edge.
5. Select a tool, choose PDF files, and click **Proses PDF**. The result downloads to your computer.

Stop the server with `Ctrl+C`.

## Included in this MVP

- Merge multiple PDFs, with file order controls.
- Extract selected pages/ranges into a new PDF.
- Remove selected pages.
- Reorder all pages using a comma-separated page order.
- Guest access: no account or login.
- Local browser processing using PDF-Lib. PDF content stays on the device.

Examples:
- `1-3, 5, 8-10` selects pages 1, 2, 3, 5, 8, 9 and 10.
- To reorder a 4-page document as `3,1,2,4`, enter exactly that sequence.

## Notes and limitations

- This browser MVP supports PDF input and PDF output for the operations above.
- PDF-Lib is loaded from jsDelivr, so an internet connection is needed to load the engine.
- Maximum selected file size is 50 MB per file in the interface; available memory and browser limits may impose a lower practical limit.
- Some encrypted, malformed, or unusual PDFs may fail to load.
- This static browser MVP does not yet use the Rust API, PostgreSQL, Redis, or background worker. Those services remain the next stage for server-side conversion, compression, OCR, Office formats, and queued processing.
- Do not close the browser tab while processing. Do not expose the development server to the public internet.

## Rust backend foundation

The Rust API and worker, PostgreSQL schema and Redis infrastructure are retained for the next milestones. See `docker-compose.yml`, `.env.example`, and `backend/`.

## Privacy

The browser MVP reads selected PDFs locally and uses PDF-Lib in the browser to generate output. This frontend does not call a file upload endpoint.
