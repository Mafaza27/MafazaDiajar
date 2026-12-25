import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeMaterialText } from './textAnalyzer';
import { generateLearningPrompt } from './promptEngine';
import type { EducationLevelId, MediaFormatId, PromptConfig } from '../types';
import { SAMPLE_MATERIALS } from '../data/samples';

const SAMPLE_TEXT = `
Proses Siklus Air di Alam
Siklus air adalah perputaran air secara terus-menerus dari bumi ke atmosfer lalu kembali ke bumi.
Tahap utama terdiri dari evaporasi (penguapan air laut), kondensasi (pembentukan awan), dan presipitasi (turunnya hujan).
Sekitar 97% air bumi berada di laut dan 3% berupa air tawar.
`;

const BASE_CONFIG: PromptConfig = {
  mediaFormat: 'infografis',
  educationLevel: 'smp',
  visualStyle: 'vector',
  aspectRatio: '4:5',
  language: 'id',
  targetTool: 'universal',
  depth: 'standar',
  extraNotes: '',
};

test('generateLearningPrompt produces tailored output for every media format', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);
  const formats: MediaFormatId[] = [
    'infografis',
    'slide',
    'ilustrasi',
    'video',
    'diagram',
    'kuis',
    'lkpd',
    'audio',
  ];

  for (const format of formats) {
    const result = generateLearningPrompt(analysis, { ...BASE_CONFIG, mediaFormat: format }, []);
    assert.ok(result.prompt.length > 150, `Prompt too short for ${format}`);
    assert.ok(result.negativePrompt.length > 15, `Negative prompt missing for ${format}`);
    assert.ok(result.prompt.includes('Prompt Negatif / Yang Perlu Dihindari:'), `Merged negative heading missing for ${format}`);
    assert.ok(result.prompt.includes(result.negativePrompt), `Merged negative text missing for ${format}`);
    assert.ok(!result.prompt.includes('Catatan Alat:'), `Catatan Alat should not be inside prompt body for ${format}`);
    assert.ok(result.toolGuide.steps.length >= 4, `Tool guide steps missing for ${format}`);
    assert.ok(result.toolGuide.tools.length >= 1, `Tool guide tools missing for ${format}`);
    assert.ok(result.prompt.includes('Siklus Air'), `Topic missing for ${format}`);
    assert.ok(result.wordCount > 25);
  }
});

test('generateLearningPrompt builds exact scene list and duration timestamps for video format', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);
  const result = generateLearningPrompt(
    analysis,
    {
      ...BASE_CONFIG,
      mediaFormat: 'video',
      videoSceneCount: 4,
      videoSceneDuration: 6,
    },
    []
  );

  assert.ok(result.prompt.includes('4 scene'));
  assert.ok(result.prompt.includes('6 detik'));
  assert.ok(result.prompt.includes('total 24 detik'));
  assert.ok(result.prompt.includes('Scene 1 [00:00–00:06 (6 detik)]'));
  assert.ok(result.prompt.includes('Scene 2 [00:06–00:12 (6 detik)]'));
  assert.ok(result.prompt.includes('Scene 3 [00:12–00:18 (6 detik)]'));
  assert.ok(result.prompt.includes('Scene 4 [00:18–00:24 (6 detik)]'));
  assert.ok(!result.prompt.includes('Scene 5 ['));
  assert.ok(result.toolGuide.steps.some((s) => s.includes('4 scene') && s.includes('6 detik')));
});

test('generateLearningPrompt honors bilingual mode, custom keywords, extra notes, and image metadata', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);
  const result = generateLearningPrompt(
    analysis,
    {
      ...BASE_CONFIG,
      language: 'bilingual',
      mediaFormat: 'ilustrasi',
      extraNotes: 'Tambahkan label panah melingkar berwarna biru.',
    },
    ['Evaporasi', 'Kondensasi', 'Presipitasi'],
    {
      width: 1200,
      height: 800,
      orientation: 'landscape',
      dominantColors: ['#0284c7', '#e0f2fe', '#0f172a'],
      avgBrightness: 190,
      previewDataUrl: 'data:image/png;base64,',
    }
  );

  assert.ok(result.prompt.includes('Editorial educational illustration'));
  assert.ok(result.prompt.includes('Evaporasi, Kondensasi, Presipitasi'));
  assert.ok(result.prompt.includes('Tambahkan label panah melingkar berwarna biru.'));
  assert.ok(result.prompt.includes('1200×800 px'));
  assert.ok(result.prompt.includes('#0284c7'));
  assert.ok(result.prompt.includes('Prompt Negatif / Yang Perlu Dihindari:'));
  assert.ok(!result.prompt.includes('Catatan Alat:'));
});

test('generateLearningPrompt switches cleanly to English output with merged Negative Prompt', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);
  const result = generateLearningPrompt(
    analysis,
    { ...BASE_CONFIG, language: 'en', mediaFormat: 'kuis', depth: 'mendalam' },
    []
  );

  assert.ok(result.prompt.includes('Role: Expert instructional designer'));
  assert.ok(result.prompt.includes('12 assessment questions'));
  assert.ok(result.prompt.includes('Negative Prompt / Avoid:'));
  assert.ok(!result.prompt.includes('Tool Guidance:'));
});

test('generateLearningPrompt supports English video scene breakdown', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);
  const result = generateLearningPrompt(
    analysis,
    {
      ...BASE_CONFIG,
      language: 'en',
      mediaFormat: 'video',
      videoSceneCount: 3,
      videoSceneDuration: 10,
    },
    []
  );

  assert.ok(result.prompt.includes('Scene Breakdown (3 scenes × 10s = 30s)'));
  assert.ok(result.prompt.includes('Scene 1 [00:00–00:10 (10 s)]'));
  assert.ok(result.prompt.includes('Scene 3 [00:20–00:30 (10 s)]'));
  assert.ok(result.prompt.includes('Negative Prompt / Avoid:'));
});

test('generateLearningPrompt differentiates SMA, SMK, and Perguruan Tinggi levels', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);
  const smkResult = generateLearningPrompt(analysis, { ...BASE_CONFIG, educationLevel: 'smk' }, []);
  const uniResult = generateLearningPrompt(analysis, { ...BASE_CONFIG, educationLevel: 'mahasiswa' }, []);
  const smaResult = generateLearningPrompt(analysis, { ...BASE_CONFIG, educationLevel: 'sma' }, []);

  assert.ok(smkResult.prompt.includes('SMK / Vokasi (usia 16–18 tahun)'));
  assert.ok(uniResult.prompt.includes('Perguruan Tinggi / Mahasiswa'));
  assert.ok(smaResult.prompt.includes('SMA / MA'));
});

test('SAMPLE_MATERIALS provides valid quick-start materials across levels', () => {
  const levels = new Set<EducationLevelId>();
  assert.ok(SAMPLE_MATERIALS.length >= 4);
  for (const sample of SAMPLE_MATERIALS) {
    assert.ok(sample.id && sample.name && sample.text.trim().length > 50);
    levels.add(sample.levelHint);
  }
  assert.ok(levels.size >= 3);
});

test('generateLearningPrompt honors contextual tool settings across all media formats', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);

  const info = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'infografis',
    infografisBlocks: 6,
    infografisLayout: 'grid',
  }, []);
  assert.ok(info.prompt.includes('6 blok poin utama'));
  assert.ok(info.prompt.includes('Grid kartu modular'));

  const slide = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'slide',
    slideCount: 10,
    slideSpeakerNotes: false,
  }, []);
  assert.ok(slide.prompt.includes('10 slide presentasi'));
  assert.ok(slide.prompt.includes('tanpa catatan penyaji panjang'));

  const ilus = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'ilustrasi',
    ilustrasiComposition: 'cutaway',
    ilustrasiLabels: 'polos',
  }, []);
  assert.ok(ilus.prompt.includes('cutaway'));
  assert.ok(ilus.prompt.includes('Tanpa teks, tanpa huruf'));

  const diag = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'diagram',
    diagramKind: 'flowchart',
    diagramOutput: 'mermaid',
  }, []);
  assert.ok(diag.prompt.includes('Flowchart'));
  assert.ok(diag.prompt.includes('Mermaid.js'));

  const kuis = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'kuis',
    quizCount: 15,
    quizType: 'pg',
    quizIncludeKey: false,
  }, []);
  assert.ok(kuis.prompt.includes('15 soal evaluasi'));
  assert.ok(kuis.prompt.includes('100% Pilihan Ganda'));
  assert.ok(kuis.prompt.includes('Tanpa kunci jawaban terlebih dahulu'));

  const lkpd = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'lkpd',
    lkpdScope: 'lkpd',
    lkpdMode: 'mandiri',
    lkpdActivityCount: 4,
  }, []);
  assert.ok(lkpd.prompt.includes('mandiri'));
  assert.ok(lkpd.prompt.includes('4 aktivitas bertahap'));

  const audio = generateLearningPrompt(analysis, {
    ...BASE_CONFIG,
    mediaFormat: 'audio',
    audioDurationMin: 6,
    audioFormat: 'cerita',
  }, []);
  assert.ok(audio.prompt.includes('6 menit'));
  assert.ok(audio.prompt.includes('storytelling'));
});

test('generateLearningPrompt includes direct deliverable format commands in id and en modes', () => {
  const analysis = analyzeMaterialText(SAMPLE_TEXT);

  // Indonesian mode
  for (const format of ['ilustrasi', 'kuis', 'audio'] as const) {
    const res = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'id', mediaFormat: format }, []);
    assert.ok(res.prompt.toLowerCase().includes('web aplikasi'), `${format} id missing web aplikasi command`);
  }

  const slideId = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'id', mediaFormat: 'slide' }, []);
  assert.ok(slideId.prompt.includes('.pptx') && slideId.prompt.includes('.ppt'), 'slide id missing .pptx/.ppt command');

  const lkpdId = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'id', mediaFormat: 'lkpd' }, []);
  assert.ok(lkpdId.prompt.includes('.docx') && lkpdId.prompt.includes('.pdf'), 'lkpd id missing .docx/.pdf command');

  for (const format of ['infografis', 'diagram'] as const) {
    const res = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'id', mediaFormat: format }, []);
    assert.ok(
      res.prompt.toLowerCase().includes('file gambar') && res.prompt.includes('.pdf'),
      `${format} id missing image & pdf command`
    );
  }

  // English mode
  for (const format of ['ilustrasi', 'kuis', 'audio'] as const) {
    const res = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'en', mediaFormat: format }, []);
    assert.ok(res.prompt.toLowerCase().includes('interactive web application'), `${format} en missing web app command`);
  }

  const slideEn = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'en', mediaFormat: 'slide' }, []);
  assert.ok(slideEn.prompt.includes('.pptx') && slideEn.prompt.includes('.ppt'), 'slide en missing .pptx/.ppt command');

  const lkpdEn = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'en', mediaFormat: 'lkpd' }, []);
  assert.ok(lkpdEn.prompt.includes('.docx') && lkpdEn.prompt.includes('.pdf'), 'lkpd en missing .docx/.pdf command');

  for (const format of ['infografis', 'diagram'] as const) {
    const res = generateLearningPrompt(analysis, { ...BASE_CONFIG, language: 'en', mediaFormat: format }, []);
    assert.ok(
      res.prompt.toLowerCase().includes('image file') && res.prompt.includes('.pdf'),
      `${format} en missing image & pdf command`
    );
  }
});

