import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeMaterialText,
  cleanFileBaseName,
  detectStructureType,
  extractDefinitions,
  extractKeywords,
  extractNumbersAndMetrics,
  parseSections,
} from './textAnalyzer';

test('cleanFileBaseName cleans underscores, dashes, and extension', () => {
  assert.equal(cleanFileBaseName('materi_fotosintesis-kelas7.pdf'), 'Materi Fotosintesis Kelas7');
  assert.equal(cleanFileBaseName('.pdf'), 'Materi Pembelajaran');
});

test('extractKeywords filters Indonesian stopwords and prioritizes frequent domain terms', () => {
  const sample = `
    Fotosintesis adalah proses pembuatan makanan oleh tumbuhan hijau.
    Dalam proses fotosintesis, klorofil menyerap cahaya matahari dan air.
    Klorofil pada daun mengubah karbon dioksida menjadi glukosa dan oksigen.
    Reaksi terang membutuhkan cahaya matahari secara langsung.
  `;
  const keywords = extractKeywords(sample, 6);
  assert.ok(keywords.length >= 4);
  assert.ok(keywords.some((k) => k.toLowerCase().includes('fotosintesis')));
  assert.ok(keywords.some((k) => k.toLowerCase().includes('klorofil')));
  assert.ok(!keywords.some((k) => k.toLowerCase() === 'adalah'));
  assert.ok(!keywords.some((k) => k.toLowerCase() === 'dan'));
});

test('parseSections splits PowerPoint slide headers and bullets accurately', () => {
  const text = `
Slide 1: Pendahuluan Tata Surya
Tata surya memiliki delapan planet utama.
- Merkurius terdekat dengan Matahari
- Venus paling panas

Slide 2: Planet Luar
Jupiter adalah planet terbesar di tata surya.
  `;
  const sections = parseSections(text);
  assert.equal(sections.length, 2);
  assert.equal(sections[0].title, 'Slide 1: Pendahuluan Tata Surya');
  assert.equal(sections[0].points.length, 2);
  assert.equal(sections[1].title, 'Slide 2: Planet Luar');
});

test('detectStructureType identifies timeline, process, and comparison cues', () => {
  assert.equal(
    detectStructureType('Pada tahun 1825 sejarah perang awal dimulai, era abad ke-19 menjadi masa puncak.').type,
    'kronologi'
  );
  assert.equal(
    detectStructureType('Tahap pertama adalah persiapan, langkah kedua proses pemanasan, lalu siklus selanjutnya berakhir.').type,
    'proses'
  );
  assert.equal(
    detectStructureType('Perbedaan utama dibandingkan metode lama memiliki kelebihan dan kekurangan masing-masing.').type,
    'perbandingan'
  );
});

test('extractDefinitions and extractNumbersAndMetrics capture key domain facts', () => {
  const defs = extractDefinitions([
    'Klorofil adalah pigmen hijau daun yang menyerap cahaya matahari untuk energi.',
  ]);
  assert.equal(defs.length, 1);
  assert.equal(defs[0].term, 'Klorofil');

  const nums = extractNumbersAndMetrics('Suhu ideal sekitar 25 °C sampai 35 °C selama 15 menit.');
  assert.ok(nums.some((n) => n.includes('25')));
  assert.ok(nums.some((n) => n.includes('35')));
});

test('analyzeMaterialText handles empty text safely without throwing', () => {
  const result = analyzeMaterialText('   ', 'catatan_biologi.docx');
  assert.equal(result.topic, 'Catatan Biologi');
  assert.equal(result.wordCount, 0);
  assert.deepEqual(result.keywords, []);
});

test('analyzeMaterialText detects standalone headings and skips title from keyPoints', () => {
  const doc = `Proses Fotosintesis pada Tumbuhan Hijau

Pengertian Dasar
Fotosintesis adalah proses pembuatan makanan oleh tumbuhan hijau dengan bantuan cahaya matahari.

Peran bagi Kehidupan
Fotosintesis menghasilkan oksigen yang dibutuhkan manusia dan hewan untuk bernapas.`;
  const result = analyzeMaterialText(doc);
  assert.ok(result.sections.length >= 2);
  assert.ok(!result.keyPoints.includes('Proses Fotosintesis pada Tumbuhan Hijau'));
  assert.ok(!result.keywords.some((k) => k.toLowerCase() === 'proses'));
  assert.ok(!result.keywords.some((k) => k.toLowerCase() === 'bantuan'));
});
