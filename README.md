# NEURO PDF

NEURO PDF is a guest-first PDF utility. The browser MVP processes documents locally: no account, no login, and selected PDF files are not uploaded to a server.

## Try it online with GitHub Pages

After the Pages deployment workflow succeeds, open:

**https://zidan121.github.io/nouro-pdf/**

The first deployment may take a few minutes. If GitHub reports that Pages has not been enabled for Actions, open **Repository → Settings → Pages → Build and deployment → Source**, select **GitHub Actions**, save, then rerun the **Deploy NEURO PDF to GitHub Pages** workflow from the Actions tab.

## Run locally on Windows

Requirements: Windows 10/11, Python 3, and internet access to load the PDF engine CDN.

1. Download or clone this repository.
2. Open PowerShell and change directory to the frontend folder:
   ```powershell
   cd C:\path\to\nouro-pdf\frontend
   ```
3. Start the local web server:
   ```powershell
   py -m http.server 5500 --bind 127.0.0.1
   ```
4. Open **http://localhost:5500** in Chrome or Edge.
5. Select a tool, choose PDF files, and click **Proses PDF**. The result downloads to your device.

Stop the server with `Ctrl+C`.

## Features in this MVP

- Merge multiple PDFs, with file order controls.
- Extract selected pages/ranges into a new PDF.
- Remove selected pages.
- Reorder all pages using a comma-separated page order.
- Guest access: no account or login.
- Local browser processing using PDF-Lib. PDF content stays on the device.

Page examples:
- `1-3, 5, 8-10` selects pages 1, 2, 3, 5, 8, 9 and 10.
- To reorder a 4-page document as `3,1,2,4`, enter exactly that sequence.

## Notes and limitations

- This browser MVP supports PDF input and PDF output for the operations above.
- PDF-Lib is loaded from jsDelivr, so internet access is needed to load the engine.
- Maximum selected file size is 50 MB per file in the interface; browser memory limits may impose a lower practical limit.
- Some encrypted, malformed, or unusual PDFs may fail to load.
- The static browser MVP does not yet use the Rust API, PostgreSQL, Redis, or background worker. Those services remain the next stage for server-side conversion, compression, OCR, Office formats, and queued processing.
- Do not close the browser tab while processing. Do not expose a local development server to the public internet.

## Privacy

The browser MVP reads selected PDFs locally and uses PDF-Lib in the browser to generate output. The frontend does not call a file upload endpoint.
