import type { ParsedSection, TextAnalysis } from '../types';

const INDONESIAN_STOPWORDS = new Set([
  'dan', 'yang', 'di', 'ke', 'dari', 'pada', 'untuk', 'dengan', 'ini', 'itu',
  'adalah', 'merupakan', 'yaitu', 'yakni', 'sebagai', 'dalam', 'oleh', 'atau',
  'juga', 'karena', 'sehingga', 'agar', 'supaya', 'bila', 'jika', 'apabila',
  'ketika', 'saat', 'telah', 'sudah', 'akan', 'sedang', 'dapat', 'bisa', 'harus',
  'perlu', 'hanya', 'lebih', 'kurang', 'sangat', 'paling', 'tidak', 'bukan',
  'belum', 'tanpa', 'antara', 'seperti', 'misalnya', 'contohnya', 'tersebut',
  'mereka', 'kami', 'kita', 'anda', 'saya', 'dia', 'ia', 'nya', 'secara',
  'bahwa', 'maka', 'lalu', 'kemudian', 'serta', 'maupun', 'tetapi', 'namun',
  'melainkan', 'sedangkan', 'walaupun', 'meskipun', 'hingga', 'sampai', 'sejak',
  'selama', 'sebelum', 'sesudah', 'setelah', 'setiap', 'semua', 'seluruh',
  'beberapa', 'banyak', 'sedikit', 'satu', 'dua', 'tiga', 'empat', 'lima',
  'pertama', 'kedua', 'ketiga', 'lain', 'lainnya', 'sendiri', 'sama', 'berbagai',
  'adanya', 'menjadi', 'memiliki', 'mempunyai', 'menggunakan', 'melakukan',
  'membuat', 'memberikan', 'menunjukkan', 'merupakan', 'terdiri', 'atas',
  'bawah', 'dalam', 'luar', 'bagian', 'hal', 'cara', 'kali', 'tahun', 'bulan',
  'hari', 'terjadi', 'dapat', 'pula', 'pun', 'lah', 'kah', 'apa', 'siapa',
  'kapan', 'dimana', 'mengapa', 'bagaimana', 'tentang', 'mengenai', 'bagi',
  'terhadap', 'melalui', 'menuju', 'kepada', 'sekitar', 'hampir', 'masih',
  'kembali', 'langsung', 'besar', 'kecil', 'tinggi', 'rendah', 'baru', 'lama',
  'baik', 'buruk', 'slide', 'halaman', 'page', 'bab', 'subbab', 'materi',
  'bantuan', 'proses', 'terutama', 'berlangsung', 'mengandung', 'bentuk',
  'menghasilkan', 'mengubah', 'dibutuhkan', 'sekaligus', 'dasar', 'utama',
  'pengertian', 'tahapan', 'faktor', 'peran', 'memengaruhi', 'kecepatan',
  'termasuk', 'berupa', 'menjadi', 'membutuhkan', 'semakin', 'cukup', 'batas',
  'masuk', 'ideal', 'memecah', 'jaringan', 'melalui', 'bergantung', 'pada',
  // Common English stopwords
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'what', 'all', 'can', 'will', 'one',
  'our', 'out', 'use', 'into', 'than', 'then', 'them', 'some', 'more', 'very',
  'also', 'just', 'like', 'about', 'which', 'their', 'there', 'when', 'where',
  'who', 'how', 'why', 'used', 'using', 'make', 'each', 'many', 'such',
]);

const DEFINITION_MARKERS =
  /\b(adalah|merupakan|yaitu|yakni|didefinisikan sebagai|berfungsi untuk|berperan dalam|bertujuan untuk|means|is defined as|refers to)\b/i;

const PROCESS_MARKERS =
  /\b(tahap|langkah|proses|pertama|kedua|ketiga|selanjutnya|kemudian|akhirnya|siklus|alur|urutan|step|stage|phase|cycle|process)\b/gi;

const COMPARISON_MARKERS =
  /\b(berbeda|perbedaan|persamaan|dibandingkan|sedangkan|sebaliknya|kelebihan|kekurangan|versus|vs\.?|compare|difference|advantage|disadvantage)\b/gi;

const TIMELINE_MARKERS =
  /\b(sejarah|kronologi|abad|periode|era|masa|tahun \d{3,4}|perang|peristiwa|awal|puncak|akhir|history|timeline|century)\b/gi;

export function cleanFileBaseName(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  const normalized = withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return 'Materi Pembelajaran';
  return normalized
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

export function normalizeRawText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function splitIntoSentences(text: string): string[] {
  const lines = normalizeRawText(text)
    .split('\n')
    .map((line) => line.replace(/^[-•*▪◦]\s+/, '').trim())
    .filter((line) => line.length >= 12);

  const sentences: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip short standalone title/section headers with no terminal punctuation
    if (i === 0 && line.length <= 78 && !/[.!?]$/.test(line)) {
      continue;
    }
    if (/^(slide|halaman|bagian|bab)\s+\d+[:.\s-]/i.test(line)) {
      continue;
    }
    if (line.length <= 54 && !/[.!?;:]$/.test(line) && !/^\d+[.)]\s+/.test(line)) {
      continue;
    }
    const parts = line
      .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
      .map((p) => p.trim())
      .filter((p) => p.length >= 18);
    if (parts.length === 0 && line.length >= 18) {
      sentences.push(line);
    } else {
      sentences.push(...parts);
    }
  }
  return sentences;
}

export function parseSections(text: string): ParsedSection[] {
  const lines = normalizeRawText(text)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const sections: ParsedSection[] = [];
  let current: ParsedSection | null = null;

  const isHeading = (line: string, index: number): boolean => {
    if (line.length > 78) return false;
    if (/^#{1,3}\s+/.test(line)) return true;
    if (/^(slide|halaman|bab|bagian|modul|pertemuan|subbab)\s+\d+/i.test(line)) return true;
    if (/^\d+\.\s+[A-Z]/.test(line) && line.length <= 65 && !/[.!?]$/.test(line)) return true;
    if (/^[A-Z][A-Za-zÀ-ÿ0-9\s,&()/-]+:$/.test(line) && line.length <= 60) return true;
    if (line === line.toUpperCase() && /[A-Z]{3,}/.test(line) && line.length <= 58) return true;
    // Detect short standalone Title Case headings without terminal punctuation (skip index 0 if followed immediately by another heading)
    const words = line.split(/\s+/);
    const looksLikeTitleLine =
      index > 0 &&
      words.length >= 2 &&
      words.length <= 8 &&
      !/[.!?,;]$/.test(line) &&
      !/^([-•*▪◦]|\d+[.)])\s+/.test(line) &&
      /^[A-Z]/.test(line);
    if (looksLikeTitleLine) return true;
    return false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isHeading(line, i)) {
      if (current && (current.body || current.points.length > 0)) {
        sections.push(current);
      }
      const cleanTitle = line
        .replace(/^#{1,3}\s+/, '')
        .replace(/:$/, '')
        .trim();
      current = { title: cleanTitle, body: '', points: [] };
      continue;
    }

    if (!current) {
      current = { title: 'Ringkasan Utama', body: '', points: [] };
    }

    if (/^([-•*▪◦]|\d+[.)])\s+/.test(line)) {
      const point = line.replace(/^([-•*▪◦]|\d+[.)])\s+/, '').trim();
      if (point.length > 4) {
        current.points.push(point);
      }
    } else {
      current.body = current.body ? `${current.body} ${line}` : line;
    }
  }

  if (current && (current.body || current.points.length > 0 || sections.length === 0)) {
    sections.push(current);
  }

  return sections.slice(0, 10);
}

export function extractKeywords(text: string, limit = 10): string[] {
  const cleaned = normalizeRawText(text)
    .replace(/^(slide|halaman|bagian|bab)\s+\d+[:.\s-]*/gim, ' ')
    .replace(/[^A-Za-zÀ-ÿ0-9\s-]/g, ' ');

  const rawTokens = cleaned
    .split(/\s+/)
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter((t) => t.length >= 3 && !/^\d+$/.test(t));

  const unigramFreq = new Map<string, number>();
  const displayCase = new Map<string, string>();
  const bigramFreq = new Map<string, number>();

  const validTokens = rawTokens.filter((token) => !INDONESIAN_STOPWORDS.has(token.toLowerCase()));

  for (const token of validTokens) {
    const key = token.toLowerCase();
    unigramFreq.set(key, (unigramFreq.get(key) ?? 0) + 1);
    if (!displayCase.has(key)) {
      displayCase.set(key, key.length <= 4 && token === token.toUpperCase() ? token : capitalize(key));
    }
  }

  // Count adjacent meaningful bigrams from original sequence so stopword boundaries break bigrams
  for (let i = 0; i < rawTokens.length - 1; i++) {
    const a = rawTokens[i];
    const b = rawTokens[i + 1];
    if (!a || !b) continue;
    const al = a.toLowerCase();
    const bl = b.toLowerCase();
    if (
      !INDONESIAN_STOPWORDS.has(al) &&
      !INDONESIAN_STOPWORDS.has(bl) &&
      al.length >= 4 &&
      bl.length >= 4 &&
      al !== bl
    ) {
      const phrase = `${al} ${bl}`;
      bigramFreq.set(phrase, (bigramFreq.get(phrase) ?? 0) + 1);
    }
  }

  const scored: Array<{ label: string; score: number; lower: string }> = [];

  for (const [phrase, count] of bigramFreq.entries()) {
    if (count >= 2) {
      const formatted = phrase
        .split(' ')
        .map((w) => capitalize(w))
        .join(' ');
      scored.push({ label: formatted, score: count * 2.6, lower: phrase });
    }
  }

  for (const [key, count] of unigramFreq.entries()) {
    const bonus = key.length >= 7 ? 0.45 : 0;
    scored.push({ label: displayCase.get(key) ?? capitalize(key), score: count + bonus, lower: key });
  }

  scored.sort((a, b) => b.score - a.score);

  const selected: string[] = [];
  const coveredWords = new Set<string>();

  for (const item of scored) {
    if (selected.length >= limit) break;
    // Skip single words already represented inside a high-scoring bigram
    if (!item.lower.includes(' ') && coveredWords.has(item.lower)) continue;
    if (selected.some((s) => s.toLowerCase() === item.lower)) continue;

    selected.push(item.label);
    if (item.lower.includes(' ')) {
      item.lower.split(' ').forEach((part) => coveredWords.add(part));
    }
  }

  return selected;
}

export function extractDefinitions(sentences: string[], limit = 4): Array<{ term: string; explanation: string }> {
  const results: Array<{ term: string; explanation: string }> = [];
  const seenTerms = new Set<string>();

  for (const sentence of sentences) {
    const match = sentence.match(/^([A-Za-zÀ-ÿ0-9\s()/-]{3,42}?)\s+(adalah|merupakan|yaitu|yakni|didefinisikan sebagai|berfungsi untuk|is defined as|refers to)\s+(.{12,180})/i);
    if (!match) continue;
    const rawTerm = match[1].trim().replace(/^[-•*]\s*/, '');
    if (rawTerm.split(/\s+/).length > 5) continue;
    const termKey = rawTerm.toLowerCase();
    if (INDONESIAN_STOPWORDS.has(termKey) || seenTerms.has(termKey)) continue;

    seenTerms.add(termKey);
    results.push({
      term: rawTerm,
      explanation: `${match[2]} ${match[3].replace(/[.]+$/, '')}.`,
    });
    if (results.length >= limit) break;
  }

  return results;
}

export function extractNumbersAndMetrics(text: string, limit = 6): string[] {
  const matches = normalizeRawText(text).match(
    /\b\d+(?:[.,]\d+)?\s*(?:%|°C|°F|km\/jam|km|m|cm|mm|kg|gram|g|liter|L|mL|menit|detik|jam|hari|tahun|juta|miliar|ribu|Hz|W|V|ATP|CO2|H2O|O2|AU|°)?\b/g
  );
  if (!matches) return [];

  const unique: string[] = [];
  for (const m of matches) {
    const clean = m.trim();
    if (clean.length < 2) continue;
    if (/^\d{1}$/.test(clean)) continue;
    if (!unique.includes(clean)) unique.push(clean);
    if (unique.length >= limit) break;
  }
  return unique;
}

export function detectStructureType(text: string): {
  type: TextAnalysis['structureType'];
  suggestedVisualCue: string;
} {
  const processScore = (text.match(PROCESS_MARKERS) ?? []).length;
  const compareScore = (text.match(COMPARISON_MARKERS) ?? []).length;
  const timelineScore = (text.match(TIMELINE_MARKERS) ?? []).length;
  const bulletCount = (text.match(/^[-•*▪◦]\s+/gm) ?? []).length;

  if (timelineScore >= 3 && timelineScore >= processScore) {
    return {
      type: 'kronologi',
      suggestedVisualCue: 'Garis waktu (timeline) berurutan dengan penanda tahun dan tonggak peristiwa',
    };
  }
  if (processScore >= 3 && processScore >= compareScore) {
    return {
      type: 'proses',
      suggestedVisualCue: 'Diagram alur bertahap dengan panah penghubung dari awal hingga hasil akhir',
    };
  }
  if (compareScore >= 2) {
    return {
      type: 'perbandingan',
      suggestedVisualCue: 'Tata letak dua kolom berdampingan atau tabel matriks perbandingan',
    };
  }
  if (bulletCount >= 3) {
    return {
      type: 'daftar',
      suggestedVisualCue: 'Grid kartu poin ringkas bernomor dengan ikon ilustratif yang konsisten',
    };
  }
  return {
    type: 'konsep',
    suggestedVisualCue: 'Peta konsep terpusat dengan topik utama di tengah dan cabang penjelasan',
  };
}

export function detectTopic(text: string, fallbackName?: string): string {
  const normalized = normalizeRawText(text);
  const firstLines = normalized
    .split('\n')
    .map((l) => l.replace(/^#{1,3}\s+/, '').replace(/^slide\s+\d+[:.\s-]*/i, '').trim())
    .filter((l) => l.length >= 4);

  if (firstLines.length > 0) {
    const candidate = firstLines[0].replace(/[:.]+$/, '');
    if (candidate.length >= 4 && candidate.length <= 78) {
      return candidate;
    }
    const shortClause = candidate.split(/[.!?]/)[0].trim();
    if (shortClause.length >= 4 && shortClause.length <= 78) {
      return shortClause;
    }
  }

  if (fallbackName) {
    return cleanFileBaseName(fallbackName);
  }
  return 'Materi Pembelajaran';
}

export function extractKeyPoints(sentences: string[], keywords: string[], limit = 6): string[] {
  if (sentences.length === 0) return [];
  const lowerKeywords = keywords.map((k) => k.toLowerCase());

  const scored = sentences.map((sentence, idx) => {
    const lower = sentence.toLowerCase();
    let score = 0;
    if (idx < 2) score += 1.5;
    if (DEFINITION_MARKERS.test(sentence)) score += 2.2;
    if (/\d/.test(sentence)) score += 1.0;
    for (const kw of lowerKeywords) {
      if (lower.includes(kw)) score += 1.2;
    }
    if (sentence.length >= 45 && sentence.length <= 190) {
      score += 1.1;
    } else if (sentence.length > 260) {
      score -= 1.0;
    }
    return { sentence, score, idx };
  });

  scored.sort((a, b) => b.score - a.score);
  const chosen = scored.slice(0, limit).sort((a, b) => a.idx - b.idx);
  return chosen.map((c) => truncateSentence(c.sentence, 210));
}

export function analyzeMaterialText(rawText: string, fallbackFileName?: string): TextAnalysis {
  const normalized = normalizeRawText(rawText);
  const words = normalized ? normalized.split(/\s+/).filter(Boolean) : [];
  const sentences = splitIntoSentences(normalized);
  const sections = parseSections(normalized);
  const keywords = extractKeywords(normalized, 10);
  const keyPoints = extractKeyPoints(sentences, keywords, 6);
  const definitions = extractDefinitions(sentences, 4);
  const numbersAndMetrics = extractNumbersAndMetrics(normalized, 6);
  const structure = detectStructureType(normalized);
  const topic = detectTopic(normalized, fallbackFileName);

  return {
    topic,
    wordCount: words.length,
    sentenceCount: sentences.length,
    sections,
    keyPoints,
    keywords,
    definitions,
    numbersAndMetrics,
    structureType: structure.type,
    suggestedVisualCue: structure.suggestedVisualCue,
  };
}

function capitalize(word: string): string {
  if (!word) return '';
  return word[0].toUpperCase() + word.slice(1);
}

function truncateSentence(sentence: string, maxLen: number): string {
  if (sentence.length <= maxLen) return sentence;
  const sliced = sentence.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}
