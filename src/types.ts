export type MediaFormatId =
  | 'infografis'
  | 'slide'
  | 'ilustrasi'
  | 'video'
  | 'diagram'
  | 'kuis'
  | 'lkpd'
  | 'audio';

export type EducationLevelId = 'paud' | 'sd' | 'smp' | 'sma' | 'smk' | 'mahasiswa';

export type VisualStyleId =
  | 'textbook'
  | 'vector'
  | 'watercolor'
  | 'minimal'
  | 'diorama3d'
  | 'chalkboard';

export type AspectRatioId = '16:9' | '9:16' | '4:5' | 'A4';

export type PromptLanguageId = 'id' | 'bilingual' | 'en';

export type TargetToolId =
  | 'universal'
  | 'image-ai'
  | 'slide-ai'
  | 'llm-text'
  | 'audio-ai';

export type DepthLevelId = 'ringkas' | 'standar' | 'mendalam';

export type MaterialKind = 'pdf' | 'docx' | 'doc' | 'pptx' | 'ppt' | 'text' | 'image' | 'sample';

export interface ImageAnalysisInfo {
  width: number;
  height: number;
  orientation: 'landscape' | 'portrait' | 'square';
  dominantColors: string[];
  avgBrightness: number; // 0-255
  previewDataUrl: string;
}

export interface ParsedSection {
  title: string;
  body: string;
  points: string[];
}

export interface MaterialSource {
  id: string;
  name: string;
  kind: MaterialKind;
  sizeBytes: number;
  unitLabel?: string; // e.g. "8 halaman", "12 slide", "1920 × 1080 px"
  extractedText: string;
  notice?: string; // e.g. legacy binary warning or OCR hint
  imageInfo?: ImageAnalysisInfo;
  loadedAt: number;
}

export interface TextAnalysis {
  topic: string;
  wordCount: number;
  sentenceCount: number;
  sections: ParsedSection[];
  keyPoints: string[];
  keywords: string[];
  definitions: Array<{ term: string; explanation: string }>;
  numbersAndMetrics: string[];
  structureType:
    | 'proses'
    | 'perbandingan'
    | 'kronologi'
    | 'daftar'
    | 'konsep';
  suggestedVisualCue: string;
}

export type InfografisLayoutId = 'auto' | 'vertikal' | 'grid' | 'banding';
export type IlustrasiCompositionId = 'fokus' | 'adegan' | 'cutaway' | 'isometrik';
export type IlustrasiLabelMode = 'label' | 'polos';
export type DiagramKindId = 'mindmap' | 'flowchart' | 'timeline' | 'tabel';
export type DiagramOutputMode = 'keduanya' | 'mermaid' | 'visual';
export type QuizTypeId = 'campuran' | 'pg' | 'esai';
export type LkpdScopeId = 'keduanya' | 'lkpd' | 'flashcard';
export type LkpdModeId = 'kelompok' | 'mandiri';
export type AudioFormatId = 'dialog' | 'monolog' | 'cerita';

export interface PromptConfig {
  mediaFormat: MediaFormatId;
  educationLevel: EducationLevelId;
  visualStyle: VisualStyleId;
  aspectRatio: AspectRatioId;
  language: PromptLanguageId;
  targetTool: TargetToolId;
  depth: DepthLevelId;
  extraNotes: string;
  infografisBlocks?: number;
  infografisLayout?: InfografisLayoutId;
  slideCount?: number;
  slideSpeakerNotes?: boolean;
  ilustrasiComposition?: IlustrasiCompositionId;
  ilustrasiLabels?: IlustrasiLabelMode;
  videoSceneCount?: number;
  videoSceneDuration?: number;
  diagramKind?: DiagramKindId;
  diagramOutput?: DiagramOutputMode;
  quizCount?: number;
  quizType?: QuizTypeId;
  quizIncludeKey?: boolean;
  lkpdScope?: LkpdScopeId;
  lkpdMode?: LkpdModeId;
  lkpdActivityCount?: number;
  audioDurationMin?: number;
  audioFormat?: AudioFormatId;
}

export interface ToolGuide {
  note: string;
  tools: string[];
  steps: string[];
}

export interface GeneratedPromptResult {
  title: string;
  prompt: string;
  negativePrompt: string;
  checklist: string[];
  toolGuide: ToolGuide;
  wordCount: number;
  charCount: number;
  recommendedTools: string[];
}

export interface SavedPromptEntry {
  id: string;
  savedAt: number;
  sourceName: string;
  sourceKind: MaterialKind;
  topic: string;
  config: PromptConfig;
  keywords: string[];
  extractedText: string;
  prompt: string;
  negativePrompt: string;
}

export interface SampleMaterial {
  id: string;
  shortLabel: string;
  subject: string;
  levelHint: EducationLevelId;
  name: string;
  unitLabel: string;
  text: string;
}

export interface SelectOption<T extends string> {
  id: T;
  label: string;
  shortLabel?: string;
  description?: string;
}

export const MEDIA_FORMAT_OPTIONS: SelectOption<MediaFormatId>[] = [
  { id: 'infografis', label: 'Infografis', shortLabel: 'Infografis', description: 'Ringkasan visual satu lembar terstruktur' },
  { id: 'slide', label: 'Slide Presentasi', shortLabel: 'Slide', description: 'Susunan dek materi slide demi slide' },
  { id: 'ilustrasi', label: 'Ilustrasi / Poster', shortLabel: 'Ilustrasi', description: 'Prompt gambar visual untuk alat AI grafis' },
  { id: 'video', label: 'Video Pendek', shortLabel: 'Video', description: 'Storyboard adegan & naskah narasi' },
  { id: 'diagram', label: 'Mind Map & Diagram', shortLabel: 'Diagram', description: 'Peta konsep & alur hubungan materi' },
  { id: 'kuis', label: 'Kuis & Evaluasi', shortLabel: 'Kuis', description: 'Soal pilihan ganda, esai, dan rubrik' },
  { id: 'lkpd', label: 'LKPD & Flashcard', shortLabel: 'LKPD', description: 'Lembar kerja siswa dan kartu belajar' },
  { id: 'audio', label: 'Skrip Audio / Podcast', shortLabel: 'Audio', description: 'Naskah monolog atau dialog pembelajaran' },
];

export const EDUCATION_LEVEL_OPTIONS: SelectOption<EducationLevelId>[] = [
  { id: 'paud', label: 'PAUD / TK' },
  { id: 'sd', label: 'SD / MI' },
  { id: 'smp', label: 'SMP / MTs' },
  { id: 'sma', label: 'SMA / MA' },
  { id: 'smk', label: 'SMK / Vokasi' },
  { id: 'mahasiswa', label: 'Perguruan Tinggi' },
];

export const VISUAL_STYLE_OPTIONS: SelectOption<VisualStyleId>[] = [
  { id: 'textbook', label: 'Buku Teks Modern' },
  { id: 'vector', label: 'Ilustrasi Vektor Bersih' },
  { id: 'minimal', label: 'Infografis Minimalis' },
  { id: 'watercolor', label: 'Sketsa Cat Air' },
  { id: 'diorama3d', label: 'Diorama 3D Edukatif' },
  { id: 'chalkboard', label: 'Papan Tulis Kapur' },
];

export const ASPECT_RATIO_OPTIONS: SelectOption<AspectRatioId>[] = [
  { id: '16:9', label: '16:9 (Slide / Video)' },
  { id: '9:16', label: '9:16 (Vertikal / Shorts)' },
  { id: '4:5', label: '4:5 (Feed / Poster)' },
  { id: 'A4', label: 'A4 (Cetak / LKPD)' },
];

export const PROMPT_LANGUAGE_OPTIONS: SelectOption<PromptLanguageId>[] = [
  { id: 'id', label: 'Bahasa Indonesia' },
  { id: 'bilingual', label: 'Bilingual (Visual EN + Teks ID)' },
  { id: 'en', label: 'English' },
];

export const TARGET_TOOL_OPTIONS: SelectOption<TargetToolId>[] = [
  { id: 'universal', label: 'Universal (Semua Alat AI)' },
  { id: 'image-ai', label: 'Alat Gambar (Imagen / Flux / Midjourney)' },
  { id: 'slide-ai', label: 'Pembuat Slide (Canva / Gamma / PPT)' },
  { id: 'llm-text', label: 'Asisten Teks (ChatGPT / Gemini / Claude)' },
  { id: 'audio-ai', label: 'Audio & Video (NotebookLM / ElevenLabs)' },
];

export const DEPTH_LEVEL_OPTIONS: SelectOption<DepthLevelId>[] = [
  { id: 'ringkas', label: 'Ringkas' },
  { id: 'standar', label: 'Terstruktur' },
  { id: 'mendalam', label: 'Mendalam' },
];
