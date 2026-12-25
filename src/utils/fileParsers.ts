import type { ImageAnalysisInfo, MaterialKind, MaterialSource } from '../types';

export function detectMaterialKind(fileName: string, mimeType = ''): MaterialKind {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf') || mimeType === 'application/pdf') return 'pdf';
  if (lower.endsWith('.docx') || mimeType.includes('wordprocessingml')) return 'docx';
  if (lower.endsWith('.doc') || mimeType === 'application/msword') return 'doc';
  if (lower.endsWith('.pptx') || mimeType.includes('presentationml')) return 'pptx';
  if (lower.endsWith('.ppt') || mimeType === 'application/vnd.ms-powerpoint') return 'ppt';
  if (
    lower.endsWith('.png') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.webp') ||
    lower.endsWith('.bmp') ||
    mimeType.startsWith('image/')
  ) {
    return 'image';
  }
  return 'text';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getMaterialKindLabel(kind: MaterialKind): string {
  switch (kind) {
    case 'pdf':
      return 'Dokumen PDF';
    case 'docx':
      return 'Word (.docx)';
    case 'doc':
      return 'Word Lama (.doc)';
    case 'pptx':
      return 'PowerPoint (.pptx)';
    case 'ppt':
      return 'PowerPoint Lama (.ppt)';
    case 'image':
      return 'Gambar';
    case 'sample':
      return 'Contoh Materi';
    default:
      return 'Teks / Catatan';
  }
}

/**
 * Pure helper to extract readable text from a PowerPoint slide XML string (<a:t> nodes).
 * Also exported for unit testing in Node.
 */
export function extractTextFromSlideXml(xmlContent: string): string {
  const paragraphs: string[] = [];
  const pMatches = xmlContent.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) ?? [xmlContent];

  for (const pBlock of pMatches) {
    const tMatches = pBlock.match(/<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g);
    if (!tMatches) continue;
    const text = tMatches
      .map((tag) =>
        tag
          .replace(/^<a:t\b[^>]*>/, '')
          .replace(/<\/a:t>$/, '')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
      )
      .join('')
      .trim();
    if (text) paragraphs.push(text);
  }

  return paragraphs.join('\n');
}

/**
 * Best-effort extraction of readable ASCII & UTF-16LE text runs from legacy binary
 * Office formats (.doc / .ppt) without any server or external API.
 */
export function extractReadableStringsFromBinary(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const segments: string[] = [];
  const seen = new Set<string>();

  const pushSegment = (raw: string) => {
    const cleaned = raw.replace(/\s+/g, ' ').trim();
    if (cleaned.length < 18) return;
    if (!/[A-Za-zÀ-ÿ]{3,}/.test(cleaned)) return;
    if (/^(Root Entry|WordDocument|SummaryInformation|DocumentSummaryInformation|CompObj|PowerPoint Document|Current User|Microsoft Word|Microsoft PowerPoint|Normal\.dotm|Times New Roman|Calibri|Arial|Verdana|Tahoma|http:\/\/|schemas\.|urn:)/i.test(cleaned)) {
      return;
    }
    const letterCount = (cleaned.match(/[A-Za-zÀ-ÿ0-9.,;:?!()\-\s]/g) ?? []).length;
    if (letterCount / cleaned.length < 0.85) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    segments.push(cleaned);
  };

  // Pass 1: ASCII printable sequences
  let current = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if ((b >= 32 && b <= 126) || b === 10 || b === 13 || b === 9) {
      current += b === 10 || b === 13 ? '\n' : String.fromCharCode(b);
    } else {
      if (current.length >= 18) {
        for (const line of current.split('\n')) pushSegment(line);
      }
      current = '';
    }
  }
  if (current.length >= 18) {
    for (const line of current.split('\n')) pushSegment(line);
  }

  // Pass 2: UTF-16LE sequences (common in legacy Word/PowerPoint binary streams)
  let wide = '';
  for (let i = 0; i < bytes.length - 1; i += 2) {
    const lo = bytes[i];
    const hi = bytes[i + 1];
    if (hi === 0 && ((lo >= 32 && lo <= 126) || lo === 10 || lo === 13)) {
      wide += lo === 10 || lo === 13 ? '\n' : String.fromCharCode(lo);
    } else {
      if (wide.length >= 18) {
        for (const line of wide.split('\n')) pushSegment(line);
      }
      wide = '';
    }
  }
  if (wide.length >= 18) {
    for (const line of wide.split('\n')) pushSegment(line);
  }

  return segments.slice(0, 120).join('\n');
}

async function parsePdfFile(file: File): Promise<{ text: string; unitLabel: string; notice?: string }> {
  const [pdfjsLib, workerUrlModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlModule.default;

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    const pageBody = strings.join(' ').replace(/\s+/g, ' ').trim();
    if (pageBody) {
      pageTexts.push(`Halaman ${pageNum}\n${pageBody}`);
    }
  }

  const combined = pageTexts.join('\n\n').trim();
  const notice =
    combined.length < 25
      ? 'Teks di PDF ini sangat sedikit. Jika PDF berisi hasil scan gambar, silakan unggah tangkapan layar/halaman sebagai gambar atau tempel teks secara manual.'
      : undefined;

  return {
    text: combined,
    unitLabel: `${pageCount} halaman`,
    notice,
  };
}

async function parseDocxFile(file: File): Promise<{ text: string; unitLabel: string; notice?: string }> {
  const mammothModule = await import('mammoth');
  const mammoth = mammothModule.default ?? mammothModule;
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  const text = (result.value ?? '').trim();
  const paragraphCount = text ? text.split(/\n+/).filter(Boolean).length : 0;

  return {
    text,
    unitLabel: `${paragraphCount} paragraf`,
    notice:
      text.length < 20
        ? 'File Word terbaca kosong atau berisi gambar saja. Anda dapat menambahkan teks secara manual di kolom bawah.'
        : undefined,
  };
}

async function parsePptxFile(file: File): Promise<{ text: string; unitLabel: string; notice?: string }> {
  const JSZipModule = await import('jszip');
  const JSZip = JSZipModule.default ?? JSZipModule;
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const slidePaths = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p))
    .sort((a, b) => {
      const na = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] ?? '0', 10);
      const nb = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] ?? '0', 10);
      return na - nb;
    });

  const sections: string[] = [];

  for (const slidePath of slidePaths) {
    const slideNum = slidePath.match(/slide(\d+)\.xml/i)?.[1] ?? '?';
    const xml = await zip.files[slidePath].async('string');
    const slideText = extractTextFromSlideXml(xml);

    const notePath = `ppt/notesSlides/notesSlide${slideNum}.xml`;
    let noteText = '';
    if (zip.files[notePath]) {
      const noteXml = await zip.files[notePath].async('string');
      noteText = extractTextFromSlideXml(noteXml);
    }

    if (slideText || noteText) {
      let block = `Slide ${slideNum}\n${slideText}`;
      if (noteText) {
        block += `\nCatatan: ${noteText}`;
      }
      sections.push(block.trim());
    }
  }

  const combined = sections.join('\n\n');
  return {
    text: combined,
    unitLabel: `${slidePaths.length} slide`,
    notice:
      combined.length < 20
        ? 'Slide terbaca tetapi teks minimal. Jika isi slide berupa gambar, unggah gambar slide tersebut atau ketik ringkasannya.'
        : undefined,
  };
}

async function analyzeImageFile(file: File): Promise<ImageAnalysisInfo> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Format gambar tidak dapat dirender di browser.'));
    image.src = dataUrl;
  });

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const orientation: ImageAnalysisInfo['orientation'] =
    width > height * 1.12 ? 'landscape' : height > width * 1.12 ? 'portrait' : 'square';

  // Sample dominant colors & brightness on a small offscreen canvas
  const sampleSize = 48;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');

  let dominantColors: string[] = ['#475569', '#94A3B8', '#E2E8F0'];
  let avgBrightness = 180;

  if (ctx) {
    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);
    const buckets = new Map<string, number>();
    let brightnessSum = 0;
    let counted = 0;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a < 180) continue;

      brightnessSum += 0.299 * r + 0.587 * g + 0.114 * b;
      counted++;

      // Quantize to 24-step buckets so close shades group together
      const qr = Math.min(240, Math.round(r / 32) * 32);
      const qg = Math.min(240, Math.round(g / 32) * 32);
      const qb = Math.min(240, Math.round(b / 32) * 32);
      const hex = `#${[qr, qg, qb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
      buckets.set(hex, (buckets.get(hex) ?? 0) + 1);
    }

    if (counted > 0) {
      avgBrightness = Math.round(brightnessSum / counted);
    }
    const sortedColors = Array.from(buckets.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([hex]) => hex);
    if (sortedColors.length > 0) {
      dominantColors = sortedColors;
    }
  }

  return {
    width,
    height,
    orientation,
    dominantColors,
    avgBrightness,
    previewDataUrl: dataUrl,
  };
}

export async function runImageOcr(
  imageDataUrl: string,
  onProgress?: (percent: number, statusText: string) => void
): Promise<string> {
  const Tesseract = await import('tesseract.js');
  const createWorker = Tesseract.createWorker ?? Tesseract.default?.createWorker;
  if (!createWorker) {
    throw new Error('Modul OCR tidak tersedia di browser ini.');
  }

  onProgress?.(10, 'Menyiapkan pembaca teks lokal (OCR)…');
  const worker = await createWorker('ind+eng', 1, {
    logger: (msg: { status?: string; progress?: number }) => {
      if (msg.progress !== undefined) {
        const pct = Math.max(12, Math.min(98, Math.round(msg.progress * 100)));
        const label =
          msg.status === 'recognizing text'
            ? `Membaca teks dari gambar (${pct}%)…`
            : `Memuat data bahasa OCR (${pct}%)…`;
        onProgress?.(pct, label);
      }
    },
  });

  try {
    const result = await worker.recognize(imageDataUrl);
    onProgress?.(100, 'Ekstraksi teks selesai');
    return (result.data?.text ?? '').trim();
  } finally {
    await worker.terminate();
  }
}

export async function parseUploadedFile(file: File): Promise<MaterialSource> {
  const kind = detectMaterialKind(file.name, file.type);
  const id = `src-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (kind === 'pdf') {
    const res = await parsePdfFile(file);
    return {
      id,
      name: file.name,
      kind,
      sizeBytes: file.size,
      unitLabel: res.unitLabel,
      extractedText: res.text,
      notice: res.notice,
      loadedAt: Date.now(),
    };
  }

  if (kind === 'docx') {
    const res = await parseDocxFile(file);
    return {
      id,
      name: file.name,
      kind,
      sizeBytes: file.size,
      unitLabel: res.unitLabel,
      extractedText: res.text,
      notice: res.notice,
      loadedAt: Date.now(),
    };
  }

  if (kind === 'pptx') {
    const res = await parsePptxFile(file);
    return {
      id,
      name: file.name,
      kind,
      sizeBytes: file.size,
      unitLabel: res.unitLabel,
      extractedText: res.text,
      notice: res.notice,
      loadedAt: Date.now(),
    };
  }

  if (kind === 'doc' || kind === 'ppt') {
    const buffer = await file.arrayBuffer();
    const extracted = extractReadableStringsFromBinary(buffer);
    const label = kind === 'doc' ? '.docx' : '.pptx';
    return {
      id,
      name: file.name,
      kind,
      sizeBytes: file.size,
      unitLabel: extracted ? `${extracted.split(/\s+/).length} kata terbaca` : 'Format lama',
      extractedText: extracted,
      notice: `Format biner lama (.${kind}) dibaca langsung secara lokal semaksimal mungkin. Untuk hasil paling rapi, simpan ulang file sebagai ${label} lalu unggah kembali, atau rapikan teks di kolom bawah.`,
      loadedAt: Date.now(),
    };
  }

  if (kind === 'image') {
    const imageInfo = await analyzeImageFile(file);
    const baseTopic = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
    return {
      id,
      name: file.name,
      kind,
      sizeBytes: file.size,
      unitLabel: `${imageInfo.width} × ${imageInfo.height} px`,
      extractedText: '',
      imageInfo,
      notice: `Gambar berhasil dimuat dan dianalisis secara lokal (orientasi ${imageInfo.orientation}, topik awal: "${baseTopic}"). Klik "Ekstrak Teks (OCR)" untuk membaca tulisan di gambar, atau tulis deskripsi materi di kolom bawah.`,
      loadedAt: Date.now(),
    };
  }

  const text = (await file.text()).trim();
  const wordCount = text ? text.split(/\s+/).length : 0;
  return {
    id,
    name: file.name,
    kind: 'text',
    sizeBytes: file.size,
    unitLabel: `${wordCount} kata`,
    extractedText: text,
    loadedAt: Date.now(),
  };
}
