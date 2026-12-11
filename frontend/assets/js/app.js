(() => {
  const $ = (id) => document.getElementById(id);
  const state = { tool: "merge", files: [], cvFiles: [], statementFiles: [] };
  const config = {
    merge: { title: "Gabungkan PDF", desc: "Pilih dua atau lebih file PDF. Semua halaman akan digabung sesuai urutan file.", icon: "＋", multiple: true },
    split: { title: "Pisahkan PDF", desc: "Pilih satu PDF lalu tentukan halaman yang ingin diekstrak menjadi file baru.", icon: "▤", multiple: false },
    remove: { title: "Hapus halaman PDF", desc: "Pilih satu PDF lalu masukkan nomor halaman yang ingin dihapus.", icon: "－", multiple: false },
    reorder: { title: "Susun ulang halaman", desc: "Pilih satu PDF lalu masukkan urutan nomor halaman yang baru.", icon: "↕", multiple: false },
    match: { title: "Gabungkan PDF per orang", desc: "Cocokkan CV dan Surat Pernyataan berdasarkan nama file yang sama.", icon: "⇄", multiple: false },
    rotate: { title: "Putar PDF", desc: "Putar semua halaman dokumen ke arah yang Anda inginkan.", icon: "↻", multiple: false },
    number: { title: "Tambah nomor halaman", desc: "Tambahkan nomor halaman otomatis ke dokumen PDF.", icon: "№", multiple: false },
    watermark: { title: "Tambah watermark", desc: "Tambahkan tanda air teks pada setiap halaman PDF.", icon: "T", multiple: false },
    imagepdf: { title: "Gambar ke PDF", desc: "Gabungkan beberapa gambar JPG atau PNG menjadi satu dokumen PDF.", icon: "▧", multiple: true },
    pdfimage: { title: "PDF ke JPG", desc: "Ubah setiap halaman PDF menjadi gambar JPG dan unduh dalam ZIP.", icon: "▤", multiple: false },
    compress: { title: "Kompres PDF", desc: "Kurangi ukuran PDF dengan mengoptimalkan halaman menjadi gambar. Hasil berupa PDF berbasis gambar.", icon: "⇩", multiple: false },
    pdfword: { title: "PDF ke Word", desc: "Ekstrak teks PDF ke dokumen Word yang dapat diedit. Tata letak kompleks mungkin berubah.", icon: "W", multiple: false },
    wordpdf: { title: "Word ke PDF", desc: "Buat PDF dari teks dokumen Word. Versi awal mempertahankan teks, bukan tata letak asli.", icon: "W", multiple: false },
    pdfexcel: { title: "PDF ke Excel", desc: "Ekstrak teks PDF ke lembar Excel, satu baris teks per baris spreadsheet.", icon: "X", multiple: false },
    excelpdf: { title: "Excel ke PDF", desc: "Ekspor isi lembar kerja Excel menjadi PDF berbasis teks.", icon: "X", multiple: false },
    pdfppt: { title: "PDF ke PowerPoint", desc: "Buat slide PowerPoint dari halaman PDF sebagai gambar.", icon: "P", multiple: false },
    pptpdf: { title: "PowerPoint ke PDF", desc: "Ekstrak teks slide PowerPoint menjadi PDF. Tata letak dan gambar belum dipertahankan.", icon: "P", multiple: false }
  };

  const input = $("fileInput");
  const tabs = [...document.querySelectorAll(".tab")];

  function setStatus(message, kind = "") {
    $("status").textContent = message;
    $("status").className = "status" + (kind ? " " + kind : "");
  }

  function setTool(tool) {
    state.tool = tool;
    state.files = [];
    input.value = "";
    tabs.forEach((tab) => {
      const active = tab.dataset.tool === tool;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    const item = config[tool];
    $("toolTitle").textContent = item.title;
    $("toolDescription").textContent = item.desc;
    $("toolIcon").textContent = item.icon;
    input.multiple = item.multiple;
    input.accept = tool === "imagepdf" ? "image/jpeg,image/png,.jpg,.jpeg,.png" : tool === "wordpdf" ? ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" : tool === "excelpdf" ? ".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" : tool === "pptpdf" ? ".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation" : "application/pdf,.pdf";
    $("dropTitle").textContent = tool === "imagepdf" ? "Tarik gambar JPG atau PNG ke sini" : ["wordpdf","excelpdf","pptpdf"].includes(tool) ? "Tarik file Office ke sini" : "Tarik file PDF ke sini";
    $("dropHint").textContent = tool === "imagepdf" ? "Pilih satu atau beberapa gambar dari perangkat" : ["wordpdf","excelpdf","pptpdf"].includes(tool) ? "Pilih dokumen Office dari perangkat" : "atau klik untuk memilih file dari perangkat";
    $("dropLimit").textContent = tool === "imagepdf" ? "Format JPG / PNG · Maksimal 50 MB per gambar" : ["wordpdf","excelpdf","pptpdf"].includes(tool) ? "Format DOCX / XLSX / PPTX · Maksimal 50 MB" : "Format PDF · Maksimal 50 MB per file";
    const matching = tool === "match";
    const officeInput = ["wordpdf","excelpdf","pptpdf"].includes(tool);
    const extra = ["rotate","number","watermark","compress"].includes(tool);
    $("compressQualityLabel").style.display = tool === "compress" ? "block" : "none"; $("compressQuality").style.display = tool === "compress" ? "block" : "none";
    $("extraOptions").style.display = extra ? "grid" : "none";
    $("rotationLabel").style.display = tool === "rotate" ? "block" : "none"; $("rotation").style.display = tool === "rotate" ? "block" : "none";
    $("watermarkLabel").style.display = tool === "watermark" ? "block" : "none"; $("watermarkText").style.display = tool === "watermark" ? "block" : "none";
    $("numberPositionLabel").style.display = tool === "number" ? "block" : "none"; $("numberPosition").style.display = tool === "number" ? "block" : "none";
    $("startNumberLabel").style.display = tool === "number" ? "block" : "none"; $("startNumber").style.display = tool === "number" ? "block" : "none";
    $("matchPanel").style.display = matching ? "grid" : "none";
    $("dropzone").style.display = matching ? "none" : "flex";
    $("fileList").style.display = matching ? "none" : "block";
    $("options").style.display = matching ? "none" : "";
    $("clearBtn").style.display = matching ? "none" : "";
    $("processBtn").style.display = matching ? "none" : "";
    $("options").classList.toggle("hidden", tool === "merge");
    $("rangeLabel").textContent = tool === "remove" ? "Halaman yang akan dihapus" : "Halaman yang akan diambil";
    $("rangeHelp").textContent = tool === "remove"
      ? "Contoh: 2, 4-6. Halaman yang disebutkan akan dihapus."
      : "Contoh: 1-3, 5, 8-10. Rentang ini akan diekstrak menjadi PDF baru.";
    $("rangeLabel").classList.toggle("hidden", !["split","remove"].includes(tool));
    $("splitAllLabel").style.display = tool === "split" ? "flex" : "none";
    $("splitAllHelp").style.display = tool === "split" ? "block" : "none";
    $("splitAllPages").checked = false;
    $("pageRange").classList.toggle("hidden", !["split","remove"].includes(tool));
    $("rangeHelp").classList.toggle("hidden", !["split","remove"].includes(tool));
    $("orderLabel").classList.toggle("hidden", tool !== "reorder");
    $("pageOrder").classList.toggle("hidden", tool !== "reorder");
    $("orderHelp").classList.toggle("hidden", tool !== "reorder");
    renderFiles();
    setStatus("");
  }

  function renderFiles() {
    const list = $("fileList");
    list.replaceChildren();
    if (!state.files.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "Belum ada file yang dipilih.";
      list.append(empty);
    } else {
      state.files.forEach((file, index) => {
        const row = document.createElement("div");
        row.className = "file-row";
        const name = document.createElement("span");
        name.className = "file-name";
        name.textContent = file.name;
        const size = document.createElement("small");
        size.textContent = (file.size / 1024 / 1024).toFixed(2) + " MB";
        row.append(name, size);
        if (state.tool === "merge" || state.tool === "imagepdf") {
          const up = document.createElement("button");
          up.type = "button"; up.textContent = "↑"; up.title = "Naikkan urutan";
          up.disabled = index === 0;
          up.addEventListener("click", () => { [state.files[index - 1], state.files[index]] = [state.files[index], state.files[index - 1]]; renderFiles(); });
          const down = document.createElement("button");
          down.type = "button"; down.textContent = "↓"; down.title = "Turunkan urutan";
          down.disabled = index === state.files.length - 1;
          down.addEventListener("click", () => { [state.files[index + 1], state.files[index]] = [state.files[index], state.files[index + 1]]; renderFiles(); });
          row.append(up, down);
        }
        const remove = document.createElement("button");
        remove.type = "button"; remove.textContent = "×"; remove.title = "Hapus dari daftar";
        remove.addEventListener("click", () => { state.files.splice(index, 1); renderFiles(); });
        row.append(remove);
        list.append(row);
      });
    }
    $("processBtn").disabled = !state.files.length;
  }

  function normalizeFilename(file) { return file.name.replace(/\.pdf$/i, "").trim().replace(/\s+/g, " ").toLocaleLowerCase("id"); }

  async function processMatchedPairs() {
    if (!window.PDFLib || !window.JSZip) throw new Error("Mesin PDF/ZIP belum termuat. Periksa koneksi internet.");
    const { PDFDocument } = window.PDFLib;
    const JSZip = window.JSZip;
    const cvMap = new Map(), statementMap = new Map();
    for (const file of state.cvFiles) { const key=normalizeFilename(file); if(cvMap.has(key)) throw new Error("Nama file CV duplikat: "+file.name); cvMap.set(key,file); }
    for (const file of state.statementFiles) { const key=normalizeFilename(file); if(statementMap.has(key)) throw new Error("Nama file Surat Pernyataan duplikat: "+file.name); statementMap.set(key,file); }
    const matched=[...cvMap.keys()].filter(key=>statementMap.has(key));
    const onlyCv=[...cvMap.keys()].filter(key=>!statementMap.has(key));
    const onlyStatement=[...statementMap.keys()].filter(key=>!cvMap.has(key));
    if(!matched.length) throw new Error("Tidak ada nama file yang cocok. Pastikan nama PDF di kedua folder sama.");
    const zip=new JSZip();
    for(let i=0;i<matched.length;i++) { const key=matched[i], cv=cvMap.get(key), statement=statementMap.get(key), merged=await PDFDocument.create(); for(const file of [statement,cv]) { const source=await PDFDocument.load(await file.arrayBuffer()); const pages=await merged.copyPages(source,source.getPageIndices()); pages.forEach(page=>merged.addPage(page)); } zip.file(cv.name.replace(/\.pdf$/i,"")+".pdf",await merged.save()); setStatus("Menggabungkan "+(i+1)+" dari "+matched.length+": "+cv.name,"working"); }
    const blob=await zip.generateAsync({type:"blob"}), url=URL.createObjectURL(blob), a=document.createElement("a"); a.href=url; a.download="NEURO-PDF-Gabungan-per-Orang.zip"; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000);
    let msg="Berhasil! "+matched.length+" PDF per orang dibuat dan dikemas dalam ZIP."; if(onlyCv.length||onlyStatement.length) msg+=" Tidak cocok: "+onlyCv.length+" CV dan "+onlyStatement.length+" Surat Pernyataan."; setStatus(msg,"success");
  }

  function parsePages(value, total) {
    const pages = [];
    for (const raw of value.split(",")) {
      const part = raw.trim();
      if (!part) continue;
      const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if (!match) throw new Error("Format halaman tidak valid. Gunakan contoh 1-3, 5, 8.");
      const start = Number(match[1]);
      const end = Number(match[2] || match[1]);
      if (start < 1 || end < start || end > total) throw new Error("Nomor halaman harus berada antara 1 dan " + total + ".");
      for (let page = start; page <= end; page++) pages.push(page - 1);
    }
    if (!pages.length) throw new Error("Masukkan nomor halaman terlebih dahulu.");
    if (new Set(pages).size !== pages.length) throw new Error("Ada nomor halaman yang ditulis lebih dari sekali.");
    return pages;
  }

  function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}

  async function processPdf() {
    if (["pdfword","pdfexcel","pdfppt","compress","wordpdf","excelpdf","pptpdf"].includes(state.tool) && !window.pdfjsLib && ["pdfword","pdfexcel","pdfppt","compress"].includes(state.tool)) { setStatus("Mesin PDF belum termuat. Periksa koneksi internet.", "error"); return; }
    if (state.tool === "imagepdf" && !window.PDFLib) { setStatus("Mesin PDF belum termuat. Periksa koneksi internet.", "error"); return; }
    if (state.tool === "pdfimage" && (!window.pdfjsLib || !window.JSZip)) { setStatus("Mesin konversi belum termuat. Periksa koneksi internet.", "error"); return; }
    if (!window.PDFLib && !["pdfimage"].includes(state.tool)) { setStatus("PDF engine belum termuat. Periksa koneksi internet lalu muat ulang halaman.", "error"); return; }
    if (state.tool === "split" && $("splitAllPages").checked && !window.JSZip) { setStatus("Mesin ZIP belum termuat. Periksa koneksi internet lalu muat ulang halaman.", "error"); return; }
    const button = $("processBtn");
    button.disabled = true;
    button.textContent = "Memproses…";
    setStatus("Membaca dan memproses dokumen di browser Anda…", "working");
    try {
      const { PDFDocument, StandardFonts, rgb, degrees } = window.PDFLib || {};
      let output;
      let filename = "neuro-pdf-hasil.pdf";
      if (["pdfword","pdfexcel","pdfppt","compress"].includes(state.tool)) {
        if (state.files.length !== 1) throw new Error("Pilih satu file PDF.");
        if (!window.pdfjsLib) throw new Error("Mesin PDF.js belum termuat.");
        const pdfjs=window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
        const pdf=await pdfjs.getDocument({data:await state.files[0].arrayBuffer()}).promise;
        if(state.tool==="pdfword" || state.tool==="pdfexcel") {
          const lines=[];
          for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n),tc=await page.getTextContent();lines.push(...tc.items.filter(x=>x.str&&x.str.trim()).map(x=>x.str.trim()));setStatus("Mengekstrak teks halaman "+n+" dari "+pdf.numPages+"…","working");}
          if(!lines.length) throw new Error("Tidak ditemukan teks. PDF hasil scan memerlukan OCR.");
          if(state.tool==="pdfword"){
            if(!window.docx) throw new Error("Pustaka Word belum termuat.");
            const children=lines.map(line=>new window.docx.Paragraph({children:[new window.docx.TextRun(line)]}));
            const doc=new window.docx.Document({sections:[{children}]});const blob=await window.docx.Packer.toBlob(doc);downloadBlob(blob,"neuro-pdf-ke-word.docx");setStatus("Berhasil! Dokumen Word berisi teks PDF sudah diunduh.","success");return;
          } else {
            if(!window.XLSX) throw new Error("Pustaka Excel belum termuat.");
            const wb=window.XLSX.utils.book_new(),ws=window.XLSX.utils.aoa_to_sheet([["Halaman","Teks"],...lines.map((t,i)=>[i+1,t])]);window.XLSX.utils.book_append_sheet(wb,ws,"Teks PDF");window.XLSX.writeFile(wb,"neuro-pdf-ke-excel.xlsx");setStatus("Berhasil! Teks PDF diekspor ke Excel.","success");return;
          }
        }
        if(state.tool==="pdfppt"){
          if(!window.PptxGenJS) throw new Error("Pustaka PowerPoint belum termuat.");
          const pptx=new (window.PptxGenJS || window.pptxgen)();pptx.layout="LAYOUT_WIDE";
          for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n),vp=page.getViewport({scale:1.5}),canvas=document.createElement("canvas");canvas.width=vp.width;canvas.height=vp.height;await page.render({canvasContext:canvas.getContext("2d"),viewport:vp}).promise;const slide=pptx.addSlide();slide.addImage({data:canvas.toDataURL("image/jpeg",0.88),x:0,y:0,w:13.333,h:7.5});canvas.width=canvas.height=1;setStatus("Membuat slide "+n+" dari "+pdf.numPages+"…","working");}
          await pptx.writeFile({fileName:"neuro-pdf-ke-powerpoint.pptx"});setStatus("Berhasil! Presentasi PowerPoint sudah diunduh.","success");return;
        }
        const quality=Number($("compressQuality").value),out=await PDFDocument.create();
        for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n),vp=page.getViewport({scale:1.25}),canvas=document.createElement("canvas");canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);await page.render({canvasContext:canvas.getContext("2d"),viewport:vp}).promise;const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));const img=await out.embedJpg(await blob.arrayBuffer());const p=out.addPage([img.width,img.height]);p.drawImage(img,{x:0,y:0,width:img.width,height:img.height});canvas.width=canvas.height=1;setStatus("Mengompres halaman "+n+" dari "+pdf.numPages+"…","working");}
        output=out;filename="neuro-pdf-terkompres.pdf";
      } else if (["wordpdf","excelpdf","pptpdf"].includes(state.tool)) {
        if(state.files.length!==1) throw new Error("Pilih satu file Office.");
        const file=state.files[0],bytes=await file.arrayBuffer();let lines=[];
        if(state.tool==="wordpdf"){
          if(!window.mammoth) throw new Error("Pustaka Word belum termuat.");
          const result=await window.mammoth.extractRawText({arrayBuffer:bytes});lines=result.value.split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean);
        } else if(state.tool==="excelpdf"){
          if(!window.XLSX) throw new Error("Pustaka Excel belum termuat.");
          const wb=window.XLSX.read(bytes,{type:"array"});for(const name of wb.SheetNames){lines.push("LEMBAR: "+name);const rows=window.XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,defval:""});rows.forEach(row=>lines.push(row.join(" | ")));}
        } else {
          if(!window.JSZip) throw new Error("Pustaka ZIP belum termuat.");
          const zip=await window.JSZip.loadAsync(bytes),names=Object.keys(zip.files).filter(x=>/^ppt\\/slides\\slide\\d+\\.xml$/.test(x)).sort((a,b)=>Number(a.match(/slide(\\d+)/)[1])-Number(b.match(/slide(\\d+)/)[1]));
          for(const name of names){const xml=await zip.file(name).async("text"),doc=new DOMParser().parseFromString(xml,"application/xml");lines.push("SLIDE "+name.match(/slide(\\d+)/)[1]);lines.push(...[...doc.getElementsByTagName("a:t")].map(n=>n.textContent));}
        }
        if(!lines.length) throw new Error("Tidak ada teks yang dapat diekspor.");
        output=await PDFDocument.create();const font=await output.embedFont(StandardFonts.Helvetica);let page=output.addPage([595,842]),y=800;
        for(const line of lines){const words=String(line).replace(/[^\\x20-\\x7E]/g," ").match(/.{1,85}(?:\\s|$)|.{1,85}/g)||[" "];for(const part of words){if(y<45){page=output.addPage([595,842]);y=800;}page.drawText(part.trim()||" ",{x:42,y,size:10,font,color:rgb(.12,.15,.2)});y-=16;}}
        filename="neuro-office-ke-pdf.pdf";
      } else if (state.tool === "pdfimage") {
        if (state.files.length !== 1) throw new Error("Pilih satu file PDF.");
        if (!window.pdfjsLib || !window.JSZip) throw new Error("Mesin konversi belum termuat. Periksa koneksi internet.");
        const pdfjs = window.pdfjsLib;
        pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
        const pdf = await pdfjs.getDocument({ data: await state.files[0].arrayBuffer() }).promise;
        const zip = new window.JSZip();
        for (let n = 1; n <= pdf.numPages; n++) {
          const page = await pdf.getPage(n);
          const viewport = page.getViewport({ scale: 1.6 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.88));
          if (!blob) throw new Error("Gagal membuat gambar halaman " + n);
          zip.file("halaman-" + String(n).padStart(3, "0") + ".jpg", blob);
          setStatus("Mengubah halaman " + n + " dari " + pdf.numPages + "…", "working");
          canvas.width = 1; canvas.height = 1;
        }
        const zipBlob = await zip.generateAsync({ type: "blob" });
        const zipUrl = URL.createObjectURL(zipBlob);
        const a = document.createElement("a"); a.href = zipUrl; a.download = "neuro-pdf-ke-jpg.zip";
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(zipUrl), 30000);
        setStatus("Berhasil! " + pdf.numPages + " gambar JPG dikemas dalam ZIP.", "success");
        return;
      } else if (state.tool === "imagepdf") {
        if (!state.files.length) throw new Error("Pilih minimal satu gambar JPG atau PNG.");
        output = await PDFDocument.create();
        for (const file of state.files) {
          const bytes = await file.arrayBuffer();
          const image = file.type === "image/png" || /\.png$/i.test(file.name) ? await output.embedPng(bytes) : await output.embedJpg(bytes);
          const page = output.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        filename = "neuro-gambar-ke-pdf.pdf";
      } else if (state.tool === "merge") {
        if (state.files.length < 2) throw new Error("Pilih minimal dua file PDF untuk digabung.");
        output = await PDFDocument.create();
        for (const file of state.files) {
          const source = await PDFDocument.load(await file.arrayBuffer());
          const pages = await output.copyPages(source, source.getPageIndices());
          pages.forEach((page) => output.addPage(page));
        }
        filename = "neuro-pdf-gabungan.pdf";
      } else {
        if (state.files.length !== 1) throw new Error("Pilih tepat satu file PDF.");
        const source = await PDFDocument.load(await state.files[0].arrayBuffer());
        const total = source.getPageCount();
        if (state.tool === "split") {
          if ($("splitAllPages").checked) {
            const zip = new JSZip();
            for (let index = 0; index < total; index++) {
              const pagePdf = await PDFDocument.create();
              const [page] = await pagePdf.copyPages(source, [index]);
              pagePdf.addPage(page);
              const pageBytes = await pagePdf.save();
              zip.file("halaman-" + (index + 1) + ".pdf", pageBytes);
              setStatus("Membuat PDF halaman " + (index + 1) + " dari " + total + "…", "working");
            }
            const zipBlob = await zip.generateAsync({ type: "blob" });
            const zipUrl = URL.createObjectURL(zipBlob);
            const zipLink = document.createElement("a");
            zipLink.href = zipUrl; zipLink.download = "neuro-pdf-semua-halaman.zip";
            document.body.append(zipLink); zipLink.click(); zipLink.remove();
            setTimeout(() => URL.revokeObjectURL(zipUrl), 30000);
            setStatus("Berhasil! " + total + " file PDF sudah dikemas dalam ZIP dan diunduh.", "success");
            return;
          }
          const selected = parsePages($("pageRange").value, total);
          output = await PDFDocument.create();
          const pages = await output.copyPages(source, selected);
          pages.forEach((page) => output.addPage(page));
          filename = "neuro-pdf-halaman-terpilih.pdf";
        } else if (state.tool === "remove") {
          const removed = new Set(parsePages($("pageRange").value, total));
          if (removed.size >= total) throw new Error("Tidak bisa menghapus semua halaman PDF.");
          output = await PDFDocument.create();
          const keep = source.getPageIndices().filter((index) => !removed.has(index));
          const pages = await output.copyPages(source, keep);
          pages.forEach((page) => output.addPage(page));
          filename = "neuro-pdf-halaman-dihapus.pdf";
        } else if (state.tool === "reorder") {
          const order = parsePages($("pageOrder").value, total);
          if (order.length !== total) throw new Error("Masukkan seluruh " + total + " halaman tepat satu kali.");
          output = await PDFDocument.create();
          const pages = await output.copyPages(source, order);
          pages.forEach((page) => output.addPage(page));
          filename = "neuro-pdf-urutan-baru.pdf";
        } else if (state.tool === "rotate") {
          const angle = Number($("rotation").value);
          source.getPages().forEach(page => page.setRotation(degrees((page.getRotation().angle + angle) % 360)));
          output = source; filename = "neuro-pdf-diputar.pdf";
        } else if (state.tool === "watermark") {
          const text = $("watermarkText").value.trim(); if (!text) throw new Error("Masukkan teks watermark terlebih dahulu.");
          const font = await source.embedFont(StandardFonts.Helvetica);
          source.getPages().forEach(page => { const {width,height}=page.getSize(); const size=Math.max(20,Math.min(48,width/12)); page.drawText(text,{x:width*0.12,y:height*0.5,size,font,color:rgb(0.55,0.58,0.64),opacity:0.24,rotate:degrees(-35),maxWidth:width*0.78}); });
          output = source; filename = "neuro-pdf-watermark.pdf";
        } else if (state.tool === "number") {
          const font = await source.embedFont(StandardFonts.Helvetica); const start=Math.max(1,Number($("startNumber").value)||1); const position=$("numberPosition").value;
          source.getPages().forEach((page,index)=>{const {width,height}=page.getSize();const text=String(start+index),size=10,tw=font.widthOfTextAtSize(text,size);let x=(width-tw)/2,y=22;if(position==="bottom-right")x=width-tw-28;if(position==="bottom-left")x=28;if(position==="top-center")y=height-24;page.drawText(text,{x,y,size,font,color:rgb(0.25,0.28,0.34)});});
          output = source; filename = "neuro-pdf-nomor-halaman.pdf";
        }
      }
      const bytes = await output.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = filename;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus("Berhasil! File hasil sudah diunduh ke perangkat Anda.", "success");
    } catch (error) {
      setStatus(error && error.message ? error.message : "Terjadi kesalahan saat memproses PDF.", "error");
    } finally {
      button.disabled = !state.files.length;
      button.textContent = "Proses PDF →";
    }
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => setTool(tab.dataset.tool)));
  function updateFolderCounts(){ $("cvCount").textContent=state.cvFiles.length+" file PDF dipilih"; $("statementCount").textContent=state.statementFiles.length+" file PDF dipilih"; $("matchBtn").disabled=!state.cvFiles.length||!state.statementFiles.length; }
  $("cvFolder").addEventListener("change",()=>{state.cvFiles=[...$("cvFolder").files].filter(f=>f.name.toLowerCase().endsWith(".pdf"));updateFolderCounts();});
  $("statementFolder").addEventListener("change",()=>{state.statementFiles=[...$("statementFolder").files].filter(f=>f.name.toLowerCase().endsWith(".pdf"));updateFolderCounts();});
  $("matchBtn").addEventListener("click",async()=>{const b=$("matchBtn");b.disabled=true;b.textContent="Memproses…";try{await processMatchedPairs();}catch(e){setStatus(e.message||"Gagal menggabungkan file.","error");}finally{b.disabled=!state.cvFiles.length||!state.statementFiles.length;b.textContent="Gabungkan per orang →";}});
  input.addEventListener("change", () => {
    const selected = [...input.files];
    const valid = state.tool === "imagepdf" ? selected.filter(file => ["image/jpeg","image/png"].includes(file.type) || /\.(jpe?g|png)$/i.test(file.name)) : ["wordpdf","excelpdf","pptpdf"].includes(state.tool) ? selected.filter(file => /\.(docx|xlsx|xls|pptx)$/i.test(file.name)) : selected.filter(file => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (valid.length !== selected.length) setStatus(state.tool === "imagepdf" ? "Hanya gambar JPG dan PNG yang dapat dipilih." : "Hanya file PDF yang dapat dipilih.", "error");
    const tooLarge = valid.find((file) => file.size > 50 * 1024 * 1024);
    if (tooLarge) { setStatus("Ukuran " + tooLarge.name + " melebihi batas 50 MB.", "error"); return; }
    state.files = ["merge","imagepdf"].includes(state.tool) ? [...state.files, ...valid] : valid.slice(0, 1);
    renderFiles();
    if (valid.length) setStatus(valid.length + " file siap diproses.", "success");
    input.value = "";
  });
  $("dropzone").addEventListener("dragover", (event) => { event.preventDefault(); $("dropzone").classList.add("dragging"); });
  $("dropzone").addEventListener("dragleave", () => $("dropzone").classList.remove("dragging"));
  $("dropzone").addEventListener("drop", (event) => {
    event.preventDefault(); $("dropzone").classList.remove("dragging");
    const files = [...event.dataTransfer.files];
    const valid = state.tool === "imagepdf" ? files.filter(file => ["image/jpeg","image/png"].includes(file.type) || /\.(jpe?g|png)$/i.test(file.name)) : ["wordpdf","excelpdf","pptpdf"].includes(state.tool) ? files.filter(file => /\.(docx|xlsx|xls|pptx)$/i.test(file.name)) : files.filter(file => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (valid.some((file) => file.size > 50 * 1024 * 1024)) { setStatus("Ukuran setiap file maksimal 50 MB.", "error"); return; }
    state.files = ["merge","imagepdf"].includes(state.tool) ? [...state.files, ...valid] : valid.slice(0, 1);
    renderFiles();
    if (valid.length !== files.length) setStatus("Beberapa file diabaikan karena format tidak sesuai.", "error");
  });
  $("clearBtn").addEventListener("click", () => { state.files = []; input.value = ""; renderFiles(); setStatus(""); });
  $("processBtn").addEventListener("click", processPdf);
  setTool("merge");
})();
