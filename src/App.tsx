import { useEffect, useMemo, useRef, useState } from 'react';
import { HistoryView } from './components/HistoryView';
import { MaterialDropzone } from './components/MaterialDropzone';
import { MaterialInputPanel } from './components/MaterialInputPanel';
import { PromptOutputPanel } from './components/PromptOutputPanel';
import { SAMPLE_MATERIALS } from './data/samples';

type ActiveTab = 'workspace' | 'history';
import type {
  MaterialSource,
  PromptConfig,
  SampleMaterial,
  SavedPromptEntry,
} from './types';
import { parseUploadedFile, runImageOcr } from './utils/fileParsers';
import { generateLearningPrompt } from './utils/promptEngine';
import { analyzeMaterialText } from './utils/textAnalyzer';

const HISTORY_STORAGE_KEY = 'ajarprompt_history_v1';

const DEFAULT_CONFIG: PromptConfig = {
  mediaFormat: 'infografis',
  educationLevel: 'smp',
  visualStyle: 'vector',
  aspectRatio: '4:5',
  language: 'id',
  targetTool: 'universal',
  depth: 'standar',
  extraNotes: '',
  videoSceneCount: 5,
  videoSceneDuration: 8,
};

function loadInitialHistory(): SavedPromptEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeSampleSource(sample: SampleMaterial): MaterialSource {
  return {
    id: `sample-${sample.id}`,
    name: sample.name,
    kind: 'sample',
    sizeBytes: 0,
    unitLabel: sample.unitLabel,
    extractedText: sample.text,
    loadedAt: Date.now(),
  };
}

export default function App() {
  const initialSample = SAMPLE_MATERIALS[0];

  const [activeTab, setActiveTab] = useState<ActiveTab>('workspace');
  const [source, setSource] = useState<MaterialSource | null>(() =>
    makeSampleSource(initialSample)
  );
  const [text, setText] = useState<string>(initialSample.text);
  const [customKeywords, setCustomKeywords] = useState<string[]>([]);
  const [config, setConfig] = useState<PromptConfig>({
    ...DEFAULT_CONFIG,
    educationLevel: initialSample.levelHint,
  });
  const [manualPrompt, setManualPrompt] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedPromptEntry[]>(loadInitialHistory);

  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [ocrState, setOcrState] = useState<{
    active: boolean;
    percent: number;
    status: string;
    error: string | null;
  }>({ active: false, percent: 0, status: '', error: null });

  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [history]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  };

  const analysis = useMemo(
    () => analyzeMaterialText(text, source?.name),
    [text, source?.name]
  );

  const hasMaterial = Boolean(text.trim() || source?.imageInfo);

  const promptResult = useMemo(
    () => generateLearningPrompt(analysis, config, customKeywords, source?.imageInfo),
    [analysis, config, customKeywords, source?.imageInfo]
  );

  const handleFileSelected = async (file: File) => {
    setParseError(null);
    setOcrState({ active: false, percent: 0, status: '', error: null });
    setIsParsing(true);
    try {
      const parsed = await parseUploadedFile(file);
      setSource(parsed);
      setText(parsed.extractedText);
      setCustomKeywords([]);
      setManualPrompt(null);
      setActiveTab('workspace');
      showToast(`File "${file.name}" berhasil dibaca di browser.`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'File tidak dapat dibaca. Pastikan format didukung atau tidak terkunci kata sandi.';
      setParseError(msg);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSelectSample = (sample: SampleMaterial) => {
    setParseError(null);
    setOcrState({ active: false, percent: 0, status: '', error: null });
    setSource(makeSampleSource(sample));
    setText(sample.text);
    setCustomKeywords([]);
    setManualPrompt(null);
    setConfig((prev) => ({ ...prev, educationLevel: sample.levelHint }));
  };

  const handleClearSource = () => {
    setSource(null);
    setText('');
    setCustomKeywords([]);
    setManualPrompt(null);
    setParseError(null);
    setOcrState({ active: false, percent: 0, status: '', error: null });
  };

  const handlePrimaryAction = () => {
    if (!hasMaterial) {
      document.getElementById('material-file-input')?.click();
      return;
    }
    const section = document.getElementById('prompt-output-section');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      document.getElementById('generated-prompt-editor')?.focus({ preventScroll: true });
    }, 250);
  };

  const handleRunOcr = async () => {
    if (!source?.imageInfo?.previewDataUrl) return;
    setOcrState({
      active: true,
      percent: 5,
      status: 'Menyiapkan OCR lokal…',
      error: null,
    });
    try {
      const ocrText = await runImageOcr(source.imageInfo.previewDataUrl, (pct, statusText) => {
        setOcrState({ active: true, percent: pct, status: statusText, error: null });
      });
      if (ocrText) {
        setText((prev) => (prev.trim() ? `${prev.trim()}\n\n${ocrText}` : ocrText));
        setCustomKeywords([]);
        setManualPrompt(null);
        setOcrState({
          active: false,
          percent: 100,
          status: 'Teks berhasil diekstrak dari gambar',
          error: null,
        });
        showToast('Teks dari gambar berhasil ditambahkan.');
      } else {
        setOcrState({
          active: false,
          percent: 0,
          status: '',
          error: 'Tidak ada tulisan yang terbaca jelas. Anda dapat menambahkan deskripsi materi secara manual.',
        });
      }
    } catch {
      setOcrState({
        active: false,
        percent: 0,
        status: '',
        error: 'Data bahasa OCR belum tersedia offline. Anda tetap dapat menuliskan deskripsi singkat isi gambar di kolom teks bawah.',
      });
    }
  };

  const handleAddKeyword = (keyword: string) => {
    const base = customKeywords.length > 0 ? customKeywords : analysis.keywords;
    if (base.some((k) => k.toLowerCase() === keyword.toLowerCase())) return;
    setCustomKeywords([...base, keyword]);
    setManualPrompt(null);
  };

  const handleRemoveKeyword = (keyword: string) => {
    const base = customKeywords.length > 0 ? customKeywords : analysis.keywords;
    setCustomKeywords(base.filter((k) => k !== keyword));
    setManualPrompt(null);
  };

  const handleConfigChange = <K extends keyof PromptConfig>(key: K, value: PromptConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
    setManualPrompt(null);
  };

  const handleCopyText = async (content: string, label: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedLabel(label);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedLabel(null), 2000);
    showToast(label === 'negative' ? 'Prompt negatif disalin.' : 'Prompt berhasil disalin.');
  };

  const handleSaveHistory = () => {
    if (!hasMaterial) return;
    const entry: SavedPromptEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: Date.now(),
      sourceName: source?.name ?? 'Teks Manual',
      sourceKind: source?.kind ?? 'text',
      topic: analysis.topic,
      config: { ...config },
      keywords: customKeywords.length > 0 ? customKeywords : analysis.keywords,
      extractedText: text,
      prompt: manualPrompt !== null ? manualPrompt : promptResult.prompt,
      negativePrompt: promptResult.negativePrompt,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 50));
    showToast('Prompt disimpan ke riwayat lokal.');
  };

  const handleDownloadPrompt = () => {
    if (!hasMaterial) return;
    const body = [
      promptResult.title,
      '='.repeat(Math.min(60, promptResult.title.length)),
      '',
      manualPrompt !== null ? manualPrompt : promptResult.prompt,
    ].join('\n');

    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeSlug = analysis.topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    link.download = `prompt-${config.mediaFormat}-${safeSlug || 'materi'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('File prompt (.txt) berhasil diunduh.');
  };

  const handleRestoreHistory = (entry: SavedPromptEntry) => {
    setSource({
      id: `restored-${entry.id}`,
      name: entry.sourceName,
      kind: entry.sourceKind,
      sizeBytes: 0,
      extractedText: entry.extractedText,
      loadedAt: entry.savedAt,
    });
    setText(entry.extractedText);
    setConfig({
      ...entry.config,
      videoSceneCount: entry.config.videoSceneCount ?? 5,
      videoSceneDuration: entry.config.videoSceneDuration ?? 8,
    });
    setCustomKeywords(entry.keywords);
    setManualPrompt(entry.prompt);
    setActiveTab('workspace');
    showToast(`Membuka kembali "${entry.topic}".`);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Item dihapus dari riwayat.');
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Semua riwayat lokal telah dibersihkan.');
  };

  return (
    <div className="min-h-screen flex flex-col text-[#F8FAFC]">
      <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-9">
        {activeTab === 'workspace' && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
            <div className="min-w-0">
              <MaterialInputPanel
                text={text}
                keywords={customKeywords}
                suggestedKeywords={analysis.keywords}
                config={config}
                hasMaterial={hasMaterial}
                onTextChange={(val) => {
                  setText(val);
                  setManualPrompt(null);
                }}
                onAddKeyword={handleAddKeyword}
                onRemoveKeyword={handleRemoveKeyword}
                onResetKeywords={() => {
                  setCustomKeywords([]);
                  setManualPrompt(null);
                }}
                onConfigChange={handleConfigChange}
                onPrimaryAction={handlePrimaryAction}
              />
            </div>

            <div className="min-w-0 space-y-4">
              <MaterialDropzone
                source={source}
                samples={SAMPLE_MATERIALS.slice(0, 4)}
                isParsing={isParsing}
                parseError={parseError}
                ocrState={ocrState}
                onFileSelected={handleFileSelected}
                onSelectSample={handleSelectSample}
                onClearSource={handleClearSource}
                onRunOcr={handleRunOcr}
              />

              <PromptOutputPanel
                config={config}
                selectedFormat={config.mediaFormat}
                analysis={analysis}
                hasMaterial={hasMaterial}
                result={promptResult}
                manualPrompt={manualPrompt}
                onSelectFormat={(fmt) => handleConfigChange('mediaFormat', fmt)}
                onConfigChange={handleConfigChange}
                onManualPromptChange={setManualPrompt}
                onCopyText={handleCopyText}
                onSaveHistory={handleSaveHistory}
                onDownload={handleDownloadPrompt}
                historyCount={history.length}
                onOpenHistory={() => setActiveTab('history')}
                copiedLabel={copiedLabel}
              />
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            entries={history}
            onRestore={handleRestoreHistory}
            onCopy={handleCopyText}
            onDelete={handleDeleteHistory}
            onClearAll={handleClearHistory}
            onGoToWorkspace={() => setActiveTab('workspace')}
          />
        )}
      </main>

      <footer className="border-t border-[#1A2540] bg-[#060B18] mt-10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7283A2]">
          <span>
            <strong className="text-[#FFFFFF] font-semibold">Mafaza</strong>
            <strong className="text-[#F6C84D] font-semibold">Diajar</strong> · Pengolahan dokumen
            dan gambar berjalan sepenuhnya di browser
          </span>
          <span>Riwayat tersimpan lokal di perangkat Anda</span>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-fit max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-xl bg-[#101A2F] border border-[#E6B849]/55 text-[#FCD86D] text-xs font-semibold text-center leading-snug shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
