import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectMaterialKind,
  extractReadableStringsFromBinary,
  extractTextFromSlideXml,
  formatFileSize,
} from './fileParsers';

test('detectMaterialKind identifies all supported document and image types', () => {
  assert.equal(detectMaterialKind('bab1.pdf'), 'pdf');
  assert.equal(detectMaterialKind('modul.docx'), 'docx');
  assert.equal(detectMaterialKind('modul_lama.doc'), 'doc');
  assert.equal(detectMaterialKind('presentasi.pptx'), 'pptx');
  assert.equal(detectMaterialKind('presentasi_lama.ppt'), 'ppt');
  assert.equal(detectMaterialKind('diagram.PNG'), 'image');
  assert.equal(detectMaterialKind('catatan.md'), 'text');
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(3 * 1024 * 1024), '3.00 MB');
});

test('extractTextFromSlideXml extracts grouped paragraphs and decodes XML entities', () => {
  const xml = `
    <p:sp><p:txBody>
      <a:p><a:r><a:t>Hukum Newton &amp; Gerak</a:t></a:r></a:p>
      <a:p><a:r><a:t>F = m </a:t></a:r><a:r><a:t>x a (&quot;gaya&quot;)</a:t></a:r></a:p>
    </p:txBody></p:sp>
  `;
  const result = extractTextFromSlideXml(xml);
  assert.equal(result, 'Hukum Newton & Gerak\nF = m x a ("gaya")');
});

test('extractReadableStringsFromBinary extracts readable text runs from ASCII and UTF-16LE buffers', () => {
  const sentence = 'Proses fotosintesis terjadi pada kloroplas daun hijau.';
  const bytes = new Uint8Array(sentence.length * 2 + 8);
  // Some leading binary junk
  bytes[0] = 0xd0;
  bytes[1] = 0xcf;
  bytes[2] = 0x11;
  bytes[3] = 0xe0;
  // UTF-16LE encoded sentence
  for (let i = 0; i < sentence.length; i++) {
    bytes[4 + i * 2] = sentence.charCodeAt(i);
    bytes[5 + i * 2] = 0;
  }
  const extracted = extractReadableStringsFromBinary(bytes.buffer);
  assert.ok(extracted.includes('Proses fotosintesis terjadi pada kloroplas daun hijau.'));
});
