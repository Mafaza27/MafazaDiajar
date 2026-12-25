import type {
  AspectRatioId,
  DepthLevelId,
  EducationLevelId,
  GeneratedPromptResult,
  ImageAnalysisInfo,
  MediaFormatId,
  PromptConfig,
  TargetToolId,
  TextAnalysis,
  ToolGuide,
  VisualStyleId,
} from '../types';

const LEVEL_CONTEXT: Record<EducationLevelId, { id: string; en: string; toneId: string; toneEn: string }> = {
  paud: {
    id: 'PAUD / TK (usia 4–6 tahun)',
    en: 'early childhood learners (ages 4–6)',
    toneId: 'kalimat sangat pendek, ramah, ceria, penuh benda konkret yang mudah dikenali',
    toneEn: 'very short playful sentences using familiar everyday visual metaphors',
  },
  sd: {
    id: 'SD / MI (usia 7–12 tahun)',
    en: 'elementary school students (ages 7–12)',
    toneId: 'bahasa sederhana, jelas, mudah dibayangkan, hindari jargon berat tanpa penjelasan',
    toneEn: 'clear, accessible language with friendly analogies and minimal jargon',
  },
  smp: {
    id: 'SMP / MTs (usia 13–15 tahun)',
    en: 'middle school students (ages 13–15)',
    toneId: 'informatif, terstruktur, mulai memperkenalkan istilah ilmiah disertai contoh nyata',
    toneEn: 'structured, informative, introducing core terminology with relatable examples',
  },
  sma: {
    id: 'SMA / MA (usia 16–18 tahun)',
    en: 'high school students (ages 16–18)',
    toneId: 'analitis, sistematis, menekankan hubungan sebab-akibat dan penerapan konsep',
    toneEn: 'analytical and systematic, highlighting cause-effect reasoning and applications',
  },
  smk: {
    id: 'SMK / Vokasi (usia 16–18 tahun)',
    en: 'vocational high school students (ages 16–18)',
    toneId: 'praktis, aplikatif, berorientasi keterampilan kerja industri dan prosedur standar (SOP/K3)',
    toneEn: 'practical, hands-on, industry-oriented emphasizing workflows, troubleshooting, and safety',
  },
  mahasiswa: {
    id: 'Perguruan Tinggi / Mahasiswa',
    en: 'university students and adult learners',
    toneId: 'presisi, akademik namun ringkas, menonjolkan kerangka teori, metode, dan bukti ilmiah',
    toneEn: 'concise academic precision highlighting frameworks, methodology, and evidence',
  },
};

const STYLE_CONTEXT: Record<VisualStyleId, { id: string; en: string }> = {
  textbook: {
    id: 'ilustrasi buku teks modern yang rapi, proporsional, palet warna tenang dan mudah dibaca',
    en: 'clean modern educational textbook illustration, crisp proportions, calm balanced palette',
  },
  vector: {
    id: 'ilustrasi vektor datar (flat vector) bersih dengan garis halus, ikon konsisten, dan kontras tinggi',
    en: 'clean flat vector editorial illustration, sharp linework, consistent geometric iconography, high legibility',
  },
  minimal: {
    id: 'infografis minimalis bergaya editorial dengan ruang kosong lega, tipografi tegas, tanpa hiasan berlebih',
    en: 'minimalist editorial infographic layout, generous whitespace, crisp typographic hierarchy, clutter-free',
  },
  watercolor: {
    id: 'sketsa edukatif gaya cat air lembut dengan tinta garis tipis, hangat, dan ramah visual',
    en: 'soft educational watercolor and fine ink sketch illustration, textured paper grain, warm organic tones',
  },
  diorama3d: {
    id: 'visual diorama 3D edukatif dengan pencahayaan studio lembut, bentuk jelas, dan potongan penampang informatif',
    en: 'clean 3D educational cutaway diorama, soft diffused studio lighting, matte tactile materials, clear labeling',
  },
  chalkboard: {
    id: 'ilustrasi sketsa papan tulis kapur klasik bernuansa hijau tua/abu arang dengan garis kapur putih dan aksen kuning',
    en: 'hand-drawn chalkboard classroom illustration, crisp white and warm yellow chalk diagrams on matte dark slate',
  },
};

const RATIO_LABEL: Record<AspectRatioId, { id: string; en: string }> = {
  '16:9': { id: 'lanskap 16:9 (presentasi layar lebar / YouTube)', en: 'landscape 16:9 aspect ratio' },
  '9:16': { id: 'vertikal 9:16 (Reels / TikTok / Shorts / poster ponsel)', en: 'vertical 9:16 portrait aspect ratio' },
  '4:5': { id: 'potret 4:5 (carousel Instagram / poster kelas)', en: '4:5 portrait social/poster aspect ratio' },
  A4: { id: 'ukuran kertas A4 siap cetak (210 × 297 mm)', en: 'print-ready A4 portrait document layout' },
};

const TOOL_HINTS: Record<TargetToolId, { noteId: string; noteEn: string; tools: string[] }> = {
  universal: {
    noteId: 'Dapat langsung ditempel ke ChatGPT, Gemini, Claude, Canva AI, Gamma, atau generator gambar.',
    noteEn: 'Compatible with ChatGPT, Gemini, Claude, Canva, Gamma, and modern image generators.',
    tools: ['Gemini', 'ChatGPT', 'Canva'],
  },
  'image-ai': {
    noteId: 'Optimalkan bagian deskripsi visual, komposisi, pencahayaan, dan sertakan prompt negatif.',
    noteEn: 'Structured for image models (Imagen, Flux, Midjourney) with composition, lighting, and negative prompt.',
    tools: ['Imagen', 'Flux', 'Midjourney'],
  },
  'slide-ai': {
    noteId: 'Susun per bagian dengan judul singkat dan poin padat agar mudah diubah menjadi dek slide.',
    noteEn: 'Formatted as concise slide-by-slide outlines ready for Canva Magic Design or Gamma.',
    tools: ['Gamma', 'Canva', 'PowerPoint'],
  },
  'llm-text': {
    noteId: 'Sertakan peran pendidik, format keluaran yang jelas, dan batasan agar hasil akurat sesuai materi.',
    noteEn: 'Includes educator persona, explicit output schema, and source-grounding constraints.',
    tools: ['Gemini', 'ChatGPT', 'Claude'],
  },
  'audio-ai': {
    noteId: 'Gunakan jeda kalimat alami, penekanan intonasi, dan transisi suara yang nyaman didengar.',
    noteEn: 'Written with natural spoken pacing, pause cues, and segment transitions for narration.',
    tools: ['NotebookLM', 'ElevenLabs', 'CapCut'],
  },
};

const DEPTH_CONFIG: Record<DepthLevelId, { slideCount: number; quizCount: number; pointCount: number; durationSec: number }> = {
  ringkas: { slideCount: 5, quizCount: 5, pointCount: 3, durationSec: 45 },
  standar: { slideCount: 8, quizCount: 8, pointCount: 5, durationSec: 90 },
  mendalam: { slideCount: 12, quizCount: 12, pointCount: 6, durationSec: 150 },
};

const MEDIA_TITLE_MAP: Record<MediaFormatId, string> = {
  infografis: 'Infografis Edukasi',
  slide: 'Dek Slide Presentasi',
  ilustrasi: 'Ilustrasi / Poster Konsep',
  video: 'Storyboard Video Pembelajaran',
  diagram: 'Mind Map & Diagram Alur',
  kuis: 'Paket Kuis & Evaluasi',
  lkpd: 'LKPD & Flashcard Belajar',
  audio: 'Skrip Audio / Podcast Edukasi',
};

function buildImagePaletteNote(imageInfo?: ImageAnalysisInfo, lang: 'id' | 'en' = 'id'): string {
  if (!imageInfo) return '';
  const colors = imageInfo.dominantColors.slice(0, 3).join(', ');
  const brightnessLabel =
    imageInfo.avgBrightness > 175
      ? lang === 'id' ? 'terang dan lapang' : 'bright and airy'
      : imageInfo.avgBrightness < 95
        ? lang === 'id' ? 'gelap kontras tinggi' : 'dark high-contrast'
        : lang === 'id' ? 'seimbang netral' : 'balanced neutral';

  return lang === 'id'
    ? `Referensi visual gambar unggahan: ukuran ${imageInfo.width}×${imageInfo.height} px (${imageInfo.orientation}), pencahayaan ${brightnessLabel}, palet warna dominan ${colors}.`
    : `Uploaded image reference: ${imageInfo.width}×${imageInfo.height} px (${imageInfo.orientation}), ${brightnessLabel} tone, dominant palette ${colors}.`;
}

export function generateLearningPrompt(
  analysis: TextAnalysis,
  config: PromptConfig,
  customKeywords: string[],
  imageInfo?: ImageAnalysisInfo
): GeneratedPromptResult {
  const keywords = (customKeywords.length > 0 ? customKeywords : analysis.keywords).slice(0, 10);
  const depthMeta = DEPTH_CONFIG[config.depth];
  const level = LEVEL_CONTEXT[config.educationLevel];
  const style = STYLE_CONTEXT[config.visualStyle];
  const ratio = RATIO_LABEL[config.aspectRatio];
  const toolHint = TOOL_HINTS[config.targetTool];

  const keyPoints = analysis.keyPoints.slice(0, depthMeta.pointCount);
  const keyPointListId =
    keyPoints.length > 0
      ? keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')
      : '1. Jelaskan pengertian inti, tujuan, dan contoh penerapan nyata dari topik ini.';
  const sectionOutline =
    analysis.sections.length > 0
      ? analysis.sections
          .slice(0, depthMeta.slideCount)
          .map((s, i) => `   - Bagian ${i + 1}: ${s.title}${s.points.length > 0 ? ` (${s.points.slice(0, 2).join('; ')})` : ''}`)
          .join('\n')
      : `   - Bagian 1: Pengantar ${analysis.topic}\n   - Bagian 2: Konsep Inti & Istilah Kunci\n   - Bagian 3: Contoh Penerapan & Rangkuman`;

  const keywordLine = keywords.length > 0 ? keywords.join(', ') : analysis.topic;
  const defsLine =
    analysis.definitions.length > 0
      ? analysis.definitions.map((d) => `- ${d.term}: ${d.explanation}`).join('\n')
      : '';
  const metricsLine =
    analysis.numbersAndMetrics.length > 0 ? analysis.numbersAndMetrics.join(', ') : '';
  const imageNoteId = buildImagePaletteNote(imageInfo, 'id');
  const imageNoteEn = buildImagePaletteNote(imageInfo, 'en');
  const extraClean = config.extraNotes.trim();
  const infografisBlocks = clampInt(config.infografisBlocks ?? depthMeta.pointCount, 3, 8);
  const infografisLayout = config.infografisLayout ?? 'auto';
  const slideCount = clampInt(config.slideCount ?? depthMeta.slideCount, 4, 16);
  const slideSpeakerNotes = config.slideSpeakerNotes ?? true;
  const ilustrasiComposition = config.ilustrasiComposition ?? 'fokus';
  const ilustrasiLabels = config.ilustrasiLabels ?? 'label';
  const sceneCount = clampInt(config.videoSceneCount ?? 5, 2, 12);
  const sceneDuration = clampInt(config.videoSceneDuration ?? 8, 3, 30);
  const totalVideoDuration = sceneCount * sceneDuration;
  const diagramKind = config.diagramKind ?? 'mindmap';
  const diagramOutput = config.diagramOutput ?? 'keduanya';
  const quizCount = clampInt(config.quizCount ?? depthMeta.quizCount, 5, 25);
  const quizType = config.quizType ?? 'campuran';
  const quizIncludeKey = config.quizIncludeKey ?? true;
  const lkpdScope = config.lkpdScope ?? 'keduanya';
  const lkpdMode = config.lkpdMode ?? 'kelompok';
  const lkpdActivityCount = clampInt(config.lkpdActivityCount ?? 2, 2, 6);
  const audioDurationMin = clampInt(
    config.audioDurationMin ?? Math.max(2, Math.round(depthMeta.durationSec / 45)),
    2,
    15
  );
  const audioFormat = config.audioFormat ?? (config.depth === 'ringkas' ? 'monolog' : 'dialog');

  let prompt = '';
  let negativePrompt = '';
  const checklist: string[] = [];

  if (config.language === 'en') {
    prompt = buildEnglishPrompt({
      analysis,
      config,
      level,
      style,
      ratio,
      toolHint,
      depthMeta,
      keywordLine,
      keyPoints,
      metricsLine,
      imageNoteEn,
      extraClean,
    });
    negativePrompt =
      'blurry text, misspelled words, cluttered layout, illegible tiny font, low contrast, watermark, random logo, distorted anatomy, messy overlapping arrows, overly dark neon glow';
    checklist.push(
      `Audience calibrated for ${level.en}`,
      `Format ratio set to ${ratio.en}`,
      `${keywords.length} key terms embedded directly from source material`
    );
  } else {
    switch (config.mediaFormat) {
      case 'infografis': {
        const layoutLabelId: Record<typeof infografisLayout, string> = {
          auto: analysis.suggestedVisualCue,
          vertikal: 'Alur visual vertikal berurutan dari atas ke bawah dengan nomor langkah jelas',
          grid: 'Grid kartu modular rapi dengan 1 ikon utama per blok informasi',
          banding: 'Tata letak dua kolom perbandingan yang kontras dan sejajar',
        };
        prompt = [
          `Peran: Anda adalah desainer instruksional dan ilustrator edukasi profesional.`,
          `Tugas: Buat rancangan dan visual **infografis edukasi** berjudul "${analysis.topic}" dengan **${infografisBlocks} blok poin utama** untuk peserta didik **${level.id}**.`,
          ``,
          `Spesifikasi Format & Gaya:`,
          `- Rasio & Ukuran: ${ratio.id}`,
          `- Gaya Visual: ${style.id}`,
          `- Jumlah Blok Poin: ${infografisBlocks} blok informasi ringkas`,
          `- Pola Tata Letak: ${layoutLabelId[infografisLayout]}`,
          `- Nada Bahasa: ${level.toneId}`,
          imageNoteId ? `- ${imageNoteId}` : '',
          ``,
          `Materi Inti yang Wajib Ditampilkan:`,
          keyPointListId,
          defsLine ? `\nDefinisi Penting:\n${defsLine}` : '',
          metricsLine ? `\nData / Angka Kunci dari Materi: ${metricsLine}` : '',
          `\nKata Kunci Wajib Ada: ${keywordLine}.`,
          ``,
          `Struktur Visual dari Atas ke Bawah:`,
          `1. Header: Judul "${analysis.topic}" dengan subjudul singkat 1 kalimat yang mudah dipahami.`,
          `2. Zona Utama: Bagi menjadi tepat **${infografisBlocks} blok visual** bernomor yang menampilkan poin inti dengan ikon relevan dan teks ringkas (maksimal 12–15 kata per blok).`,
          `3. Zona Contoh/Data: Soroti satu contoh penerapan nyata atau fakta angka penting.`,
          `4. Footer Ringkas: 1 kotak "Ingat Cepat" berisi kesimpulan utama dalam 2 baris.`,
          ``,
          config.language === 'bilingual'
            ? `Prompt Visual Bahasa Inggris (tempel ke alat gambar AI):\n"Clean educational infographic poster about '${analysis.topic}', designed for ${level.en}, ${style.en}, ${ratio.en}, ${infografisBlocks} clearly numbered modular blocks, icons representing ${keywordLine}, high contrast readable typography, generous margins, balanced color palette${imageInfo ? `, color inspiration from ${imageInfo.dominantColors.slice(0, 3).join(' ')}` : ''}. Keep text zones crisp and uncluttered so Indonesian labels can be added accurately."`
            : `Pastikan semua teks di dalam infografis menggunakan Bahasa Indonesia yang baku, ejaan benar, ukuran huruf kontras dan mudah dibaca dari jarak layar ponsel.`,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi File):`,
          `- Langsung hasilkan dan sediakan sebagai **file gambar resolusi tinggi (.png / .jpg)** serta **dokumen .pdf** siap unduh dan siap cetak sesuai rasio ${ratio.id} (bukan sekadar draf teks).`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'teks buram atau salah eja, huruf terlalu kecil, latar belakang ramai, elemen tumpang tindih, watermark, logo acak, kontras rendah, efek neon berlebihan, warna terlalu mencolok';
        break;
      }

      case 'slide':
        prompt = [
          `Peran: Anda adalah guru kreatif dan perancang presentasi pembelajaran.`,
          `Tugas: Susun kerangka **${slideCount} slide presentasi** lengkap untuk materi "${analysis.topic}" bagi peserta didik **${level.id}**.`,
          ``,
          `Spesifikasi Presentasi:`,
          `- Rasio Slide: ${ratio.id}`,
          `- Jumlah Slide: tepat ${slideCount} slide`,
          `- Gaya Visual: ${style.id}`,
          `- Gaya Penyampaian: ${level.toneId}`,
          `- Alur Struktur Materi: ${analysis.suggestedVisualCue}`,
          imageNoteId ? `- ${imageNoteId}` : '',
          ``,
          `Rangkuman Bagian Terdeteksi dari Dokumen:`,
          sectionOutline,
          ``,
          `Poin Kunci yang Harus Tercakup:`,
          keyPointListId,
          `\nIstilah / Kata Kunci Utama: ${keywordLine}.`,
          ``,
          `Format Keluaran Wajib untuk Setiap Slide (Slide 1 s.d. Slide ${slideCount}):`,
          `- Nomor & Judul Slide (maksimal 6–8 kata)`,
          `- Isi Slide (3–4 bullet singkat, masing-masing maks. 12 kata)`,
          `- Rekomendasi Visual (deskripsi gambar/diagram/ikon spesifik untuk slide tersebut)`,
          config.language === 'bilingual'
            ? `- Prompt Gambar (Bahasa Inggris, siap tempel ke Imagen/Flux/Canva)`
            : '',
          slideSpeakerNotes
            ? `- Catatan Penyaji (1–2 kalimat panduan guru saat menjelaskan slide)`
            : `- Fokuskan keluaran pada teks slide tanpa catatan penyaji panjang`,
          ``,
          `Urutan yang Disarankan: Slide Pembuka → Tujuan Belajar → Penjelasan Konsep Inti → Contoh/Studi Kasus → Rangkuman → 1 Pertanyaan Diskusi Cepat.`,
          ``,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi File):`,
          `- Langsung buat dan sediakan hasilnya dalam bentuk **file presentasi PowerPoint (.pptx / .ppt)** siap unduh dan siap dipresentasikan lengkap dengan tata letak rapi, tipografi terbaca, dan ruang visual di setiap slide (bukan hanya kerangka teks).`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'slide penuh paragraf panjang, terlalu banyak font berbeda, warna teks sulit dibaca, gambar tidak relevan dengan topik, halaman kosong tanpa panduan visual';
        break;

      case 'ilustrasi': {
        const compLabelId: Record<typeof ilustrasiComposition, string> = {
          fokus: 'objek utama di tengah dengan ruang bersih di sekeliling',
          adegan: 'adegan lingkungan utuh yang memperlihatkan konteks kehidupan nyata',
          cutaway: 'potongan penampang (cutaway) yang memperlihatkan bagian dalam struktur',
          isometrik: 'sudut pandang isometrik 3/4 dengan kedalaman ruang rapi',
        };
        const compLabelEn: Record<typeof ilustrasiComposition, string> = {
          fokus: 'central hero subject composition',
          adegan: 'wide contextual storytelling scene',
          cutaway: 'educational cross-section cutaway view',
          isometrik: 'clean isometric 3/4 perspective diagram',
        };
        const labelDirectiveId =
          ilustrasiLabels === 'polos'
            ? 'Tanpa teks, tanpa huruf, dan tanpa label di dalam gambar (visual murni agar teks dapat ditambahkan manual di Canva/PowerPoint).'
            : 'Sertakan penunjuk/label minimal yang tajam dan terbaca jelas pada bagian utama.';
        prompt = [
          config.language === 'bilingual'
            ? `Prompt Utama (Bahasa Inggris untuk Generator Gambar AI):\n"Editorial educational illustration depicting ${analysis.topic}, tailored for ${level.en}. Visual focus on ${keywordLine}. ${style.en}. ${compLabelEn[ilustrasiComposition]}. ${ratio.en}. Crisp studio lighting, harmonious high-contrast color palette${imageInfo ? ` inspired by ${imageInfo.dominantColors.slice(0, 3).join(', ')}` : ''}, uncluttered background with breathing room for title text, ultra-clear subject details.${ilustrasiLabels === 'polos' ? ' No text, no letters, no labels inside the image.' : ''}"`
            : `Tugas: Buat **ilustrasi / poster konsep edukatif** untuk menjelaskan materi "${analysis.topic}" kepada **${level.id}**.`,
          ``,
          `Arahan Visual & Komposisi:`,
          `- Rasio Kanvas: ${ratio.id}`,
          `- Gaya Artistik: ${style.id}`,
          `- Komposisi: ${compLabelId[ilustrasiComposition]}`,
          `- Fokus Utama Gambar: Visualisasi konkret mengenai ${keywordLine}`,
          `- Struktur Adegan: ${analysis.suggestedVisualCue}`,
          `- Konteks Materi:\n${keyPointListId}`,
          imageNoteId ? `- ${imageNoteId}` : '',
          ``,
          `Detail Teknis:`,
          `- Sisakan ruang bersih (negative space) di bagian atas untuk meletakkan judul "${analysis.topic}".`,
          `- Aturan Teks: ${labelDirectiveId}`,
          `- Pastikan pencahayaan merata, kontras warna jelas, dan nuansa sesuai usia peserta didik.`,
          ``,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi Web Aplikasi):`,
          `- Langsung bangun dan hasilkan sebagai **web aplikasi interaktif** (kode HTML/CSS/JS satu file atau React siap buka di browser) yang menampilkan ilustrasi/poster konsep ini secara responsif${ilustrasiLabels === 'polos' ? ' tanpa label teks menumpuk di area visual' : ' lengkap dengan hotspot/tooltip label interaktif'}, tombol zoom/layar penuh, dan tombol simpan/unduh gambar.`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          ilustrasiLabels === 'polos'
            ? 'text, letters, numbers, labels, captions, watermark, signature, blurry, distorted proportions, cluttered background, low resolution'
            : 'blurry, distorted proportions, unreadable gibberish text, watermark, signature, cluttered background, oversaturated neon, low resolution, anatomical errors, cut-off subject';
        break;
      }

      case 'video': {
        const scenePlanId = buildVideoScenePlan({
          sceneCount,
          sceneDuration,
          topic: analysis.topic,
          keyPoints,
          keywords,
          lang: 'id',
        });
        prompt = [
          `Peran: Anda adalah penulis naskah dan sutradara video edukasi singkat.`,
          `Tugas: Buat **storyboard dan naskah video pembelajaran** dengan **${sceneCount} scene** (masing-masing **${sceneDuration} detik**, total durasi **${totalVideoDuration} detik / ${formatTimestamp(totalVideoDuration)}**) tentang "${analysis.topic}" untuk **${level.id}**.`,
          ``,
          `Spesifikasi Produksi:`,
          `- Format Layar: ${ratio.id}`,
          `- Jumlah & Durasi: ${sceneCount} scene × ${sceneDuration} detik (total ${totalVideoDuration} detik)`,
          `- Gaya Visual: ${style.id}`,
          `- Gaya Narasi (Voice Over): ${level.toneId}`,
          ``,
          `Rencana Pembagian Scene & Durasi:`,
          scenePlanId,
          ``,
          `Materi Sumber yang Harus Diangkat:`,
          keyPointListId,
          `\nKata Kunci yang Wajib Disebutkan: ${keywordLine}.`,
          ``,
          `Untuk setiap scene (Scene 1 s.d. Scene ${sceneCount}, tepat ${sceneDuration} detik per scene), wajib sertakan:`,
          `1. Nomor Scene & Rentang Waktu persis sesuai daftar di atas`,
          `2. Visual di Layar (aksi objek, grafik, sudut kamera, atau ilustrasi yang tampil)`,
          config.language === 'bilingual'
            ? `3. Prompt Visual adegan (Bahasa Inggris) + Teks Layer Layar (Bahasa Indonesia)`
            : `3. Teks Sorotan di Layar (maksimal 6 kata)`,
          `4. Naskah Narasi (Voice Over) yang pas dibacakan dalam ${sceneDuration} detik`,
          `5. Musik / Efek Suara singkat & transisi ke scene berikutnya`,
          ``,
          `Awali Scene 1 dengan "Hook" yang memancing rasa ingin tahu, dan akhiri Scene ${sceneCount} dengan ringkasan cepat serta 1 ajakan refleksi bagi siswa.`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'narasi kaku seperti membaca buku teks, adegan terlalu lambat, teks layar terlalu panjang, transisi memusingkan, tanpa pembuka yang menarik';
        break;
      }

      case 'diagram': {
        const diagramKindLabel: Record<typeof diagramKind, string> = {
          mindmap: 'Peta Konsep / Mind Map bercabang',
          flowchart: 'Flowchart / Diagram Alur proses',
          timeline: 'Garis Waktu / Timeline kronologis',
          tabel: 'Tabel & Matriks Perbandingan',
        };
        const diagramOutputLines =
          diagramOutput === 'mermaid'
            ? [
                `1. Kode **Mermaid.js** yang valid sesuai tipe ${diagramKindLabel[diagramKind]} agar langsung dapat dirender di mermaid.live atau Notion.`,
                `2. Penjelasan singkat cara membaca cabang utama dan label panah.`,
              ]
            : diagramOutput === 'visual'
              ? [
                  `1. Hierarki visual lengkap (${diagramKindLabel[diagramKind]}) siap digambar ulang di Canva atau PowerPoint.`,
                  `2. Rekomendasi warna pembeda tiap cabang, ikon pendukung, dan tata letak panah.`,
                ]
              : [
                  `1. Hierarki Teks (${diagramKindLabel[diagramKind]}: Topik Utama → Cabang Besar → Sub-poin singkat).`,
                  `2. Kode **Mermaid.js** yang valid agar saya bisa langsung merendernya menjadi diagram rapi.`,
                  `3. Daftar label hubungan antar panah (mis. "menghasilkan", "terdiri dari", "memengaruhi") supaya mudah dipelajari siswa.`,
                ];
        prompt = [
          `Peran: Anda adalah ahli visualisasi pengetahuan dan pemetaan konsep.`,
          `Tugas: Ubah materi "${analysis.topic}" menjadi **${diagramKindLabel[diagramKind]}** untuk peserta didik **${level.id}**.`,
          ``,
          `Pendekatan Diagram:`,
          `- Jenis Diagram: ${diagramKindLabel[diagramKind]}`,
          `- Acuan Struktur Materi: ${analysis.suggestedVisualCue} (terdeteksi tipe: ${analysis.structureType})`,
          `- Gaya Tampilan: ${style.id}`,
          `- Orientasi / Rasio: ${ratio.id}`,
          ``,
          `Konsep & Cabang yang Terdeteksi dari Materi:`,
          sectionOutline,
          `\nKata Kunci Inti: ${keywordLine}.`,
          defsLine ? `\nDefinisi Relasional:\n${defsLine}` : '',
          ``,
          `Format Keluaran yang Diminta:`,
          ...diagramOutputLines,
          config.language === 'bilingual'
            ? `Sertakan pula 1 prompt gambar Bahasa Inggris untuk membuat versi ilustrasi visual diagram ini.`
            : ``,
          ``,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi File):`,
          `- Langsung hasilkan dan sediakan diagram ini sebagai **file gambar (.png / .svg)** yang tajam serta **dokumen .pdf** siap unduh dan siap cetak sesuai rasio ${ratio.id}.`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'garis panah saling silang membingungkan, node terlalu padat teks, hierarki tidak jelas, label tanpa kata kerja penghubung';
        break;
      }

      case 'kuis': {
        const quizComposition =
          quizType === 'pg'
            ? `- 100% Pilihan Ganda (4 opsi A–D dengan pengecoh masuk akal dan seimbang)`
            : quizType === 'esai'
              ? `- 100% Esai / Pertanyaan Penalaran Singkat (HOTS sesuai jenjang)`
              : `- 70% Pilihan Ganda (4 opsi A–D dengan pengecoh masuk akal)\n- 30% Esai / Pertanyaan Penalaran Singkat (HOTS sesuai jenjang)`;
        prompt = [
          `Peran: Anda adalah penyusun instrumen evaluasi pembelajaran berpengalaman.`,
          `Tugas: Susun **${quizCount} soal evaluasi** berdasarkan materi "${analysis.topic}" untuk peserta didik **${level.id}**.`,
          ``,
          `Acuan Materi Sumber (jangan membuat fakta di luar konteks ini tanpa keterangan):`,
          keyPointListId,
          `\nKonsep & Istilah yang Harus Diuji: ${keywordLine}.`,
          defsLine ? `\nDefinisi Penting:\n${defsLine}` : '',
          metricsLine ? `\nAngka / Data dalam Materi: ${metricsLine}` : '',
          ``,
          `Komposisi Soal yang Diminta:`,
          quizComposition,
          `- Sebarkan tingkat kognitif Taksonomi Bloom (Mengingat, Memahami, Menerapkan, dan Menganalisis).`,
          ``,
          `Format Keluaran:`,
          `1. Nomor soal, label level kognitif singkat, dan pertanyaan jelas.`,
          quizType !== 'esai' ? `2. Pilihan jawaban A–D.` : '',
          quizIncludeKey
            ? `3. Bagian terpisah **Kunci Jawaban & Pembahasan Singkat** (jelaskan mengapa jawaban benar).`
            : `3. Tanpa kunci jawaban terlebih dahulu agar siap langsung dibagikan sebagai lembar tes siswa.`,
          quizIncludeKey && quizType !== 'pg' ? `4. Rubrik penilaian ringkas untuk soal esai.` : '',
          config.language === 'bilingual'
            ? `\nSertakan istilah teknis dalam Bahasa Inggris di dalam tanda kurung bila membantu pemahaman.`
            : ``,
          ``,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi Web Aplikasi):`,
          `- Langsung bangun dan hasilkan kuis ini sebagai **web aplikasi interaktif** (kode HTML/CSS/JS satu file atau React siap buka di browser) lengkap dengan antarmuka responsif, navigasi/input jawaban ${quizType === 'esai' ? 'uraian' : quizType === 'pg' ? 'pilihan ganda A–D' : 'pilihan ganda & esai'}, penghitung skor otomatis${quizIncludeKey ? ', pembahasan jawaban' : ' (tanpa membocorkan kunci jawaban sebelum kuis selesai)'}, serta tombol ulangi kuis.`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'opsi jawaban ambigu, lebih dari satu jawaban benar tanpa petunjuk, bahasa mengecoh tanpa alasan akademik, fakta di luar materi';
        break;
      }

      case 'lkpd': {
        const scopeTitle =
          lkpdScope === 'lkpd'
            ? 'Lembar Kerja Peserta Didik (LKPD) Siap Cetak'
            : lkpdScope === 'flashcard'
              ? 'Set Kartu Flashcard Belajar Dua Sisi'
              : 'Lembar Kerja Peserta Didik (LKPD) & Kartu Flashcard Belajar';
        const modeDesc =
          lkpdMode === 'mandiri'
            ? 'dikerjakan secara mandiri oleh tiap siswa'
            : 'dikerjakan secara kolaboratif dalam kelompok kecil (3–4 siswa)';
        prompt = [
          `Peran: Anda adalah pengembang perangkat ajar kurikulum yang berfokus pada pembelajaran aktif.`,
          `Tugas: Rancang **${scopeTitle}** bertema "${analysis.topic}" untuk **${level.id}** (${modeDesc}).`,
          ``,
          `Spesifikasi Format:`,
          `- Tata Letak Siap Cetak: ${ratio.id}`,
          `- Gaya Penyajian: ${style.id}`,
          `- Mode Pengerjaan: ${modeDesc}`,
          `- Pendekatan Bahasa: ${level.toneId}`,
          ``,
          `Poin Materi Sumber:`,
          keyPointListId,
          `\nIstilah Kunci: ${keywordLine}.`,
          ``,
          `Struktur yang Harus Dihasilkan:`,
          lkpdScope !== 'flashcard'
            ? [
                `Bagian A — LKPD Siswa (${lkpdActivityCount} aktivitas terarah):`,
                `1. Judul, kolom identitas (Nama/Kelas/Tanggal), dan 2 Tujuan Pembelajaran.`,
                `2. Susun tepat **${lkpdActivityCount} aktivitas bertahap** (pemahaman konsep, latihan terstruktur, hingga studi kasus atau penerapan nyata).`,
                `3. Refleksi Diri: 2 pertanyaan singkat untuk mengukur pemahaman siswa.`,
              ].join('\n')
            : '',
          lkpdScope !== 'lkpd'
            ? [
                `\nBagian ${lkpdScope === 'keduanya' ? 'B' : 'A'} — Set Flashcard (6–8 kartu depan/belakang):`,
                `- Sisi Depan: Istilah / pertanyaan pemantik singkat`,
                `- Sisi Belakang: Penjelasan padat 1–2 kalimat + contoh konkret`,
              ].join('\n')
            : '',
          config.language === 'bilingual'
            ? `- Cantumkan padanan istilah Bahasa Inggris bila membantu pemahaman.`
            : ``,
          ``,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi File):`,
          `- Langsung hasilkan dan sediakan hasilnya sebagai **dokumen file Word (.docx)** yang mudah diedit sekaligus **file dokumen .pdf** siap cetak sesuai ukuran ${ratio.id}, lengkap dengan margin rapi dan ruang tulis bagi siswa.`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'instruksi berbelit-belit, tidak ada ruang tulis untuk siswa, aktivitas terlalu abstrak untuk jenjang sasaran, font tidak ramah cetak';
        break;
      }

      case 'audio': {
        const audioFormatDesc: Record<typeof audioFormat, string> = {
          monolog: 'monolog host tunggal yang hangat dan mudah diikuti',
          dialog: 'dialog dua pembicara (Host Pemandu & Penjelas Materi)',
          cerita: 'narasi bercerita (storytelling) dengan alur pembuka, konflik ringan, dan pelajaran utama',
        };
        prompt = [
          `Peran: Anda adalah produser dan penulis naskah podcast edukasi yang hangat serta komunikatif.`,
          `Tugas: Tulis **skrip audio / dialog pembelajaran** berdurasi sekitar **${audioDurationMin} menit** mengenai "${analysis.topic}" untuk pendengar **${level.id}**.`,
          ``,
          `Gaya Penuturan:`,
          `- Format Suara: ${audioFormatDesc[audioFormat]}`,
          `- Target Durasi: sekitar ${audioDurationMin} menit (± ${audioDurationMin * 135} kata narasi)`,
          `- Nada Bahasa: ${level.toneId}`,
          `- Kalimat pendek agar nyaman dibacakan oleh TTS / narator manusia.`,
          ``,
          `Materi Inti yang Wajib Dibahas:`,
          keyPointListId,
          `\nIstilah Kunci yang Harus Dijelaskan secara Santai: ${keywordLine}.`,
          ``,
          `Struktur Segmen:`,
          `1. Pembuka & Pertanyaan Pemantik (15–20 detik)`,
          `2. Penjelasan Utama + Analogi Sehari-hari`,
          `3. Fakta Menarik atau Contoh Nyata`,
          `4. Rangkuman 3 Poin Cepat & Penutup`,
          `Sertakan penanda jeda seperti [jeda 1 detik] dan penekanan nada agar siap langsung dibacakan atau dimasukkan ke generator suara AI.`,
          config.language === 'bilingual'
            ? `\nBila ada istilah ilmiah, sebutkan juga ejaan/istilah Bahasa Inggris secara natural.`
            : ``,
          ``,
          `Perintah Keluaran Akhir (Wajib Langsung Jadi Web Aplikasi):`,
          `- Langsung bangun dan hasilkan sebagai **web aplikasi pemutar audio edukasi interaktif** (kode HTML/CSS/JS satu file atau React siap buka di browser) lengkap dengan kontrol Putar/Jeda (Web Speech TTS browser), pengatur kecepatan bicara, penanda segmen & transkrip tersorot yang mengikuti narasi, serta tombol ulangi segmen.`,
          extraClean ? `\nInstruksi Tambahan: ${extraClean}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        negativePrompt =
          'bahasa terlalu kaku, kalimat majemuk panjang yang sulit bernapas, tanpa jeda intonasi, mengulang fakta tanpa contoh konkret';
        break;
      }
    }

    if (config.mediaFormat === 'video') {
      checklist.push(`${sceneCount} scene × ${sceneDuration} detik (total ${totalVideoDuration} detik)`);
    }
    checklist.push(
      `Disesuaikan untuk jenjang ${level.id}`,
      `Format ${ratio.id}`,
      `${keywords.length} kata kunci diekstrak dari materi asli`
    );
    if (analysis.numbersAndMetrics.length > 0) {
      checklist.push(`${analysis.numbersAndMetrics.length} angka/data penting ikut disematkan`);
    }
    if (imageInfo) {
      checklist.push(`Referensi warna & dimensi gambar (${imageInfo.width}×${imageInfo.height} px) ikut disertakan`);
    }
  }

  const combinedPrompt = [
    prompt.trim(),
    negativePrompt
      ? config.language === 'en'
        ? `\n\nNegative Prompt / Avoid:\n${negativePrompt}`
        : `\n\nPrompt Negatif / Yang Perlu Dihindari:\n${negativePrompt}`
      : '',
  ]
    .join('')
    .trim();

  const wordCount = combinedPrompt ? combinedPrompt.split(/\s+/).length : 0;

  const toolGuide = buildToolGuide({
    mediaFormat: config.mediaFormat,
    ratioLabel: config.aspectRatio,
    sceneCount,
    sceneDuration,
    totalVideoDuration,
    toolNote: toolHint.noteId,
    tools: toolHint.tools,
    language: config.language,
  });

  return {
    title: `${MEDIA_TITLE_MAP[config.mediaFormat]} — ${analysis.topic}`,
    prompt: combinedPrompt,
    negativePrompt,
    checklist,
    toolGuide,
    wordCount,
    charCount: combinedPrompt.length,
    recommendedTools: toolHint.tools,
  };
}

function buildToolGuide(params: {
  mediaFormat: MediaFormatId;
  ratioLabel: AspectRatioId;
  sceneCount: number;
  sceneDuration: number;
  totalVideoDuration: number;
  toolNote: string;
  tools: string[];
  language: PromptConfig['language'];
}): ToolGuide {
  const {
    mediaFormat,
    ratioLabel,
    sceneCount,
    sceneDuration,
    totalVideoDuration,
    toolNote,
    tools,
    language,
  } = params;

  const isBilingual = language === 'bilingual';

  switch (mediaFormat) {
    case 'infografis':
      return {
        note: toolNote,
        tools,
        steps: [
          'Klik tombol Salin Prompt, lalu tempel ke generator gambar atau Canva/Gemini yang mendukung rasio ' +
            ratioLabel +
            '.',
          'Atur ukuran kanvas ke ' +
            ratioLabel +
            ' sebelum menghasilkan visual agar tata letak tidak terpotong.',
          isBilingual
            ? 'Gunakan bagian prompt Bahasa Inggris untuk membuat latar/ilustrasi bersih, lalu tambahkan label Bahasa Indonesia di Canva atau PowerPoint agar ejaan akurat.'
            : 'Periksa kembali ejaan seluruh teks Indonesia, angka penting, dan keterbacaan ukuran huruf pada hasil visual.',
          'Jika ada bagian yang masih padat, minta AI merevisi ulang khusus bagian tersebut lalu unduh langsung sebagai file gambar (.png/.jpg) dan dokumen .pdf.',
        ],
      };

    case 'slide':
      return {
        note: toolNote,
        tools: Array.from(new Set([...tools, 'Gamma', 'Canva'])).slice(0, 4),
        steps: [
          'Salin prompt dan tempel ke ChatGPT, Gemini, Gamma, atau fitur AI pembuat presentasi yang mendukung ekspor file.',
          'Minta AI memastikan setiap slide memakai rasio ' +
            ratioLabel +
            ' dengan poin ringkas (maksimal 12 kata per baris).',
          'Gunakan rekomendasi visual pada setiap slide untuk menambahkan diagram, ikon, atau gambar pendukung yang seragam.',
          'Unduh langsung sebagai file PowerPoint (.pptx / .ppt), lalu tinjau kembali alur penjelasan dari slide pembuka hingga pertanyaan diskusi.',
        ],
      };

    case 'ilustrasi':
      return {
        note: toolNote,
        tools: Array.from(new Set(['Gemini', 'ChatGPT', 'Claude', ...tools])).slice(0, 4),
        steps: [
          'Salin prompt dan tempel ke AI pembuat kode/web (Gemini, ChatGPT, atau Claude) agar langsung dibuatkan web aplikasi ilustrasi interaktif.',
          'Bila memakai generator gambar terpisah terlebih dahulu, pilih rasio ' +
            ratioLabel +
            ' dan sertakan bagian "Prompt Negatif" agar visual tetap bersih.',
          'Buka file HTML/preview web aplikasi hasilnya di browser, lalu uji fitur label interaktif, zoom, dan tampilan responsif.',
          'Unduh/simpan tampilan ilustrasi atau bagikan tautan web aplikasi tersebut kepada peserta didik.',
        ],
      };

    case 'video':
      return {
        note: toolNote,
        tools: Array.from(new Set(['Gemini', 'Veo / Kling', 'CapCut', ...tools])).slice(0, 4),
        steps: [
          `Tempel prompt lengkap ini ke Gemini, ChatGPT, atau Claude untuk menghasilkan naskah & storyboard ${sceneCount} scene (masing-masing ${sceneDuration} detik, total ${totalVideoDuration} detik).`,
          `Untuk setiap scene (Scene 1 s.d. Scene ${sceneCount}), salin deskripsi visualnya ke alat pembuat video AI (mis. Veo, Kling, Runway, atau Canva Video) dengan durasi ${sceneDuration} detik dan rasio ${ratioLabel}.`,
          `Rekam sendiri atau buat Voice Over (mis. ElevenLabs / CapCut TTS) sesuai naskah tiap scene agar pas dibacakan dalam ${sceneDuration} detik.`,
          'Gabungkan seluruh klip di editor video (CapCut/Canva), tambahkan teks sorotan singkat, musik latar pelan, dan periksa kesesuaian transisi.',
        ],
      };

    case 'diagram':
      return {
        note: toolNote,
        tools: Array.from(new Set(['Gemini', 'ChatGPT', 'Mermaid Live'])).slice(0, 3),
        steps: [
          'Salin prompt lalu tempel ke Gemini, ChatGPT, atau Claude yang mendukung pembuatan file gambar dan PDF.',
          'Jika kode Mermaid.js ikut dihasilkan, Anda juga dapat menempelkannya ke mermaid.live, Notion, atau plugin Mermaid di Canva.',
          'Periksa kembali arah panah dan kata kerja penghubung (seperti "menghasilkan" atau "terdiri dari") agar akurat sesuai materi.',
          'Unduh langsung hasilnya sebagai file gambar (.png/.svg) dan dokumen .pdf resolusi tinggi agar tajam saat dicetak atau dimasukkan ke slide.',
        ],
      };

    case 'kuis':
      return {
        note: toolNote,
        tools: Array.from(new Set(['Gemini', 'ChatGPT', 'Claude'])).slice(0, 3),
        steps: [
          'Salin prompt dan tempel ke AI pembuat kode/web (Gemini, ChatGPT, atau Claude) agar langsung dibangun menjadi web aplikasi kuis interaktif.',
          'Periksa ulang kunci jawaban serta pastikan tidak ada fakta di luar materi sumber yang Anda unggah.',
          'Uji langsung web aplikasi di browser: jawab beberapa soal, cek perhitungan skor otomatis, dan pastikan tombol ulangi kuis bekerja.',
          'Simpan file HTML atau bagikan tautan web aplikasi kuis tersebut kepada siswa (simpan rubrik esai terpisah bila diperlukan).',
        ],
      };

    case 'lkpd':
      return {
        note: toolNote,
        tools: Array.from(new Set(['Gemini', 'ChatGPT', 'Canva'])).slice(0, 3),
        steps: [
          'Tempel prompt ke ChatGPT, Gemini, atau Claude yang mendukung ekspor dokumen untuk langsung membuat file .docx dan .pdf.',
          'Buka file Word (.docx) yang dihasilkan bila ingin menyesuaikan identitas sekolah, logo, atau ukuran ' +
            ratioLabel +
            '.',
          'Pastikan setiap soal aktivitas memiliki ruang kosong yang cukup bagi siswa untuk menulis atau menggambar.',
          'Gunakan file .pdf siap cetak untuk dibagikan langsung (cetak flashcard dua sisi sebelum dipotong untuk aktivitas kelompok).',
        ],
      };

    case 'audio':
      return {
        note: toolNote,
        tools: Array.from(new Set(['Gemini', 'ChatGPT', 'Claude', 'NotebookLM'])).slice(0, 4),
        steps: [
          'Tempel prompt ke Gemini, ChatGPT, atau Claude agar langsung dibangun menjadi web aplikasi pemutar audio edukasi interaktif.',
          'Buka hasil web aplikasi di browser, lalu uji tombol Putar/Jeda, pengaturan kecepatan bicara (TTS), dan sorotan transkrip.',
          'Sesuaikan penanda [jeda] serta pelafalan istilah ilmiah jika diperlukan, atau gunakan naskahnya di ElevenLabs/CapCut/NotebookLM.',
          'Simpan file HTML atau bagikan tautan web aplikasi pemutar audio tersebut lewat grup kelas agar mudah diputar ulang siswa.',
        ],
      };
  }
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function formatTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildVideoScenePlan(params: {
  sceneCount: number;
  sceneDuration: number;
  topic: string;
  keyPoints: string[];
  keywords: string[];
  lang: 'id' | 'en';
}): string {
  const { sceneCount, sceneDuration, topic, keyPoints, keywords, lang } = params;
  const lines: string[] = [];

  for (let i = 0; i < sceneCount; i++) {
    const start = i * sceneDuration;
    const end = start + sceneDuration;
    const range = `${formatTimestamp(start)}–${formatTimestamp(end)} (${sceneDuration} ${lang === 'en' ? 's' : 'detik'})`;

    let focus = '';
    if (i === 0) {
      focus =
        lang === 'en'
          ? `Hook & Opening Question introducing "${topic}"`
          : `Hook & Pertanyaan Pemantik pembuka "${topic}"`;
    } else if (i === sceneCount - 1) {
      focus =
        lang === 'en'
          ? `Quick Recap & Closing Reflection prompt`
          : `Rangkuman Cepat & Ajakan Refleksi Penutup`;
    } else {
      const pointIdx = i - 1;
      const point = keyPoints[pointIdx];
      if (point) {
        focus = point.length > 120 ? `${point.slice(0, 117).trim()}…` : point;
      } else {
        const kw = keywords[pointIdx % Math.max(1, keywords.length)] ?? topic;
        focus =
          lang === 'en'
            ? `Visual illustration and example highlighting "${kw}"`
            : `Visualisasi contoh nyata untuk konsep "${kw}"`;
      }
    }

    lines.push(`- Scene ${i + 1} [${range}]: ${focus}`);
  }

  return lines.join('\n');
}

function buildEnglishPrompt(params: {
  analysis: TextAnalysis;
  config: PromptConfig;
  level: { en: string; toneEn: string };
  style: { en: string };
  ratio: { en: string };
  toolHint: { noteEn: string };
  depthMeta: { slideCount: number; quizCount: number; durationSec: number };
  keywordLine: string;
  keyPoints: string[];
  metricsLine: string;
  imageNoteEn: string;
  extraClean: string;
}): string {
  const { analysis, config, level, style, ratio, toolHint, depthMeta, keywordLine, keyPoints, metricsLine, imageNoteEn, extraClean } =
    params;

  const bullets =
    keyPoints.length > 0
      ? keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')
      : `1. Core concept, real-world relevance, and takeaway summary for ${analysis.topic}.`;

  const infografisBlocks = clampInt(config.infografisBlocks ?? 5, 3, 8);
  const slideCount = clampInt(config.slideCount ?? depthMeta.slideCount, 4, 16);
  const sceneCount = clampInt(config.videoSceneCount ?? 5, 2, 12);
  const sceneDuration = clampInt(config.videoSceneDuration ?? 8, 3, 30);
  const totalVideoDuration = sceneCount * sceneDuration;
  const quizCount = clampInt(config.quizCount ?? depthMeta.quizCount, 5, 25);
  const lkpdActivityCount = clampInt(config.lkpdActivityCount ?? 2, 2, 6);
  const audioDurationMin = clampInt(
    config.audioDurationMin ?? Math.max(2, Math.round(depthMeta.durationSec / 45)),
    2,
    15
  );
  const videoPlanEn =
    config.mediaFormat === 'video'
      ? buildVideoScenePlan({
          sceneCount,
          sceneDuration,
          topic: analysis.topic,
          keyPoints,
          keywords: keywordLine.split(',').map((k) => k.trim()).filter(Boolean),
          lang: 'en',
        })
      : '';

  const formatLine: Record<MediaFormatId, string> = {
    infografis: `Create a high-clarity educational infographic poster titled "${analysis.topic}" organized into ${infografisBlocks} concise numbered visual blocks. Deliver the final output directly as both a high-resolution image file (.png / .jpg) and a print-ready .pdf document.`,
    slide: `Design a ${slideCount}-slide educational presentation deck about "${analysis.topic}". Include slide title, 3–4 concise bullets, visual direction${config.slideSpeakerNotes === false ? '' : ', and brief speaker notes'} per slide. Deliver the final output directly as a downloadable PowerPoint file (.pptx / .ppt).`,
    ilustrasi: `Generate a crisp editorial educational illustration depicting "${analysis.topic}" (${config.ilustrasiComposition ?? 'fokus'} composition)${config.ilustrasiLabels === 'polos' ? ' with NO text or labels inside the image' : ' with clean minimal labels'} and uncluttered negative space at the top for a title. Build and deliver it directly as an interactive web application (single-file HTML/CSS/JS or React app ready to open in the browser) with zoom/fullscreen and download controls.`,
    video: `Write a ${sceneCount}-scene educational video storyboard and voiceover script (${sceneDuration}s per scene, total ${totalVideoDuration}s / ${formatTimestamp(totalVideoDuration)}) about "${analysis.topic}" with timestamps, visual cues, and on-screen text.`,
    diagram: `Transform "${analysis.topic}" into a structured ${config.diagramKind ?? 'mindmap'} diagram (${config.diagramOutput === 'mermaid' ? 'valid Mermaid.js code' : config.diagramOutput === 'visual' ? 'visual hierarchy blueprint' : 'text hierarchy + valid Mermaid.js code'}) with labeled relationships. Deliver the final output directly as both an image file (.png / .svg) and a print-ready .pdf document.`,
    kuis: `Generate ${quizCount} assessment questions (${config.quizType === 'pg' ? '100% multiple choice A–D' : config.quizType === 'esai' ? '100% short HOTS reasoning' : '70% multiple choice A–D, 30% short HOTS reasoning'}) grounded in the material below, with Bloom taxonomy tags${config.quizIncludeKey === false ? ' (omit answer key for student handout)' : ' and an answer key'}. Build and deliver it directly as an interactive web application (single-file HTML/CSS/JS or React app) with answer inputs, automatic scoring, and a restart button.`,
    lkpd: `Create a printable ${config.lkpdScope === 'flashcard' ? 'set of 6–8 two-sided study flashcards' : config.lkpdScope === 'lkpd' ? `student worksheet (${lkpdActivityCount} guided ${config.lkpdMode ?? 'kelompok'} activities + reflection)` : `student worksheet (${lkpdActivityCount} guided ${config.lkpdMode ?? 'kelompok'} activities + reflection) plus 6–8 two-sided study flashcards`} about "${analysis.topic}". Deliver the final output directly as both an editable Word document (.docx) and a print-ready .pdf file.`,
    audio: `Write a natural ${audioDurationMin}-minute educational podcast/audio script (${config.audioFormat ?? 'dialog'} format) explaining "${analysis.topic}" with spoken pacing cues and an everyday analogy. Build and deliver it directly as an interactive web application (single-file HTML/CSS/JS or React app) featuring a browser TTS audio player with play/pause, playback speed control, and highlighted transcript segments.`,
  };

  return [
    `Role: Expert instructional designer and educational media creator.`,
    `Task: ${formatLine[config.mediaFormat]}`,
    ``,
    `Target Audience: ${level.en}`,
    `Tone & Readability: ${level.toneEn}`,
    `Visual Style: ${style.en}`,
    `Aspect Ratio / Format: ${ratio.en}`,
    `Recommended Structure: ${analysis.structureType}`,
    imageNoteEn || '',
    videoPlanEn ? `\nScene Breakdown (${sceneCount} scenes × ${sceneDuration}s = ${totalVideoDuration}s):\n${videoPlanEn}` : '',
    ``,
    `Key Concepts & Keywords: ${keywordLine}`,
    `Core Material Facts:`,
    bullets,
    metricsLine ? `Key Numbers / Metrics: ${metricsLine}` : '',
    extraClean ? `Additional Instructions: ${extraClean}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}
