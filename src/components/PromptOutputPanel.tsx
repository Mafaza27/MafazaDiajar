import React from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  FileCheck2,
  History,
  RotateCcw,
} from 'lucide-react';
import {
  MEDIA_FORMAT_OPTIONS,
  type GeneratedPromptResult,
  type MediaFormatId,
  type PromptConfig,
  type TextAnalysis,
} from '../types';
import { MediaToolSettingsBar } from './MediaToolSettingsBar';

interface PromptOutputPanelProps {
  config: PromptConfig;
  selectedFormat: MediaFormatId;
  analysis: TextAnalysis;
  hasMaterial: boolean;
  result: GeneratedPromptResult;
  manualPrompt: string | null;
  onSelectFormat: (format: MediaFormatId) => void;
  onConfigChange: <K extends keyof PromptConfig>(key: K, value: PromptConfig[K]) => void;
  onManualPromptChange: (value: string | null) => void;
  onCopyText: (text: string, label: string) => void;
  onSaveHistory: () => void;
  onDownload: () => void;
  historyCount: number;
  onOpenHistory: () => void;
  copiedLabel: string | null;
}

const STRUCTURE_LABEL: Record<TextAnalysis['structureType'], string> = {
  proses: 'Alur Proses',
  perbandingan: 'Perbandingan',
  kronologi: 'Kronologi / Sejarah',
  daftar: 'Daftar Poin',
  konsep: 'Peta Konsep',
};

export const PromptOutputPanel: React.FC<PromptOutputPanelProps> = ({
  config,
  selectedFormat,
  analysis,
  hasMaterial,
  result,
  manualPrompt,
  onSelectFormat,
  onConfigChange,
  onManualPromptChange,
  onCopyText,
  onSaveHistory,
  onDownload,
  historyCount,
  onOpenHistory,
  copiedLabel,
}) => {
  const displayedPrompt = manualPrompt !== null ? manualPrompt : result.prompt;
  const activeOption = MEDIA_FORMAT_OPTIONS.find((m) => m.id === selectedFormat);
  const isMainCopied = copiedLabel === 'main';

  return (
    <section
      id="prompt-output-section"
      aria-label="Hasil prompt media belajar"
      className="bg-[#0B1222]/95 border border-[#1B2740] rounded-2xl overflow-hidden flex flex-col shadow-[0_12px_40px_-16px_rgba(0,0,0,0.65)]"
    >
      {/* Format Selector Bar */}
      <div className="px-4 sm:px-6 pt-4 pb-3.5 border-b border-[#18233A]">
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <h2 className="font-display text-[15px] sm:text-base font-bold text-[#F8FAFC]">
            Pilih Jenis Media Belajar
          </h2>
          {activeOption?.description && (
            <span className="hidden md:inline text-xs text-[#7283A2] truncate">
              {activeOption.description}
            </span>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Format media pembelajaran"
          className="flex items-center flex-wrap gap-1.5"
        >
          {MEDIA_FORMAT_OPTIONS.map((opt) => {
            const active = selectedFormat === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                title={opt.label}
                onClick={() => onSelectFormat(opt.id)}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'seg-active font-semibold'
                    : 'bg-[#0C1426] border-[#1B2740] text-[#95A5C2] hover:text-[#FFFFFF] hover:border-[#2C3E61] font-medium'
                }`}
              >
                {opt.shortLabel ?? opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Tool Settings Bar for EVERY selected media type */}
      <MediaToolSettingsBar config={config} onConfigChange={onConfigChange} />

      {/* Main Prompt Output Stage */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col">
        {!hasMaterial ? (
          <div className="py-12 px-4 text-center rounded-xl bg-[#070D1B] border border-dashed border-[#243454]">
            <FileCheck2
              className="w-8 h-8 mx-auto mb-3 text-[#F6C84D]/80"
              aria-hidden="true"
            />
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              Prompt siap disusun dari materi Anda
            </h3>
            <p className="mt-1.5 text-sm text-[#8495B3] max-w-md mx-auto leading-relaxed">
              Seret file dokumen atau gambar ke area unggah di atas, atau pilih salah satu contoh
              materi untuk langsung melihat hasil prompt.
            </p>
            <button
              type="button"
              onClick={onOpenHistory}
              className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-[#FCD86D] bg-[#121D33] hover:bg-[#1A2947] border border-[#E6B849]/45 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <History className="w-4 h-4 text-[#F6C84D]" aria-hidden="true" />
              {historyCount > 0 ? `Riwayat (${historyCount})` : 'Riwayat'}
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#F8FAFC] truncate">
                  {result.title}
                </h3>
                <p className="text-xs text-[#7C8DA8] font-mono tabular-nums mt-0.5">
                  {STRUCTURE_LABEL[analysis.structureType]} · {analysis.sections.length} bagian ·{' '}
                  {analysis.keywords.length} istilah ·{' '}
                  {displayedPrompt.trim().split(/\s+/).filter(Boolean).length} kata
                </p>
              </div>

              {manualPrompt !== null && (
                <button
                  type="button"
                  onClick={() => onManualPromptChange(null)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#FCD86D] bg-[#F6C84D]/12 border border-[#F6C84D]/35 hover:bg-[#F6C84D]/20 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Kembali ke otomatis
                </button>
              )}
            </div>

            <label htmlFor="generated-prompt-editor" className="sr-only">
              Prompt media belajar yang dihasilkan
            </label>
            <textarea
              id="generated-prompt-editor"
              value={displayedPrompt}
              onChange={(e) => onManualPromptChange(e.target.value)}
              rows={13}
              className="w-full flex-1 min-h-[290px] rounded-xl bg-[#060B17] border border-[#1B2740] focus:border-[#E6B849]/65 p-4 font-mono text-[12.5px] leading-[1.7] text-[#E2EBF8] resize-y transition-colors"
            />

            {/* Primary Actions Bar — Salin Prompt is the sole golden primary CTA */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onCopyText(displayedPrompt, 'main')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap btn-gold"
              >
                {isMainCopied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Prompt Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Salin Prompt
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSaveHistory}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-[13px] font-medium text-[#E2E8F0] bg-[#111A2E] hover:bg-[#182542] border border-[#223252] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bookmark className="w-4 h-4 text-[#F6C84D]" aria-hidden="true" />
                Simpan ke Riwayat
              </button>

              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-[13px] font-medium text-[#CBD5E1] bg-transparent border border-[#1E2C47] hover:bg-[#10192E] hover:text-[#FFFFFF] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#8C9CB8]" aria-hidden="true" />
                Unduh .txt
              </button>

              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-[13px] font-medium text-[#E2E8F0] bg-[#111A2E] hover:bg-[#182542] border border-[#223252] hover:border-[#E6B849]/50 hover:text-[#FCD86D] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <History className="w-4 h-4 text-[#F6C84D]" aria-hidden="true" />
                {historyCount > 0 ? `Riwayat (${historyCount})` : 'Riwayat'}
              </button>
            </div>

            {/* Tool Note & Step-by-Step Usage Guide */}
            <div className="mt-5 pt-4 border-t border-[#18233A]">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                <h4 className="text-[12.5px] font-semibold text-[#F8FAFC]">
                  Cara Pakai &amp; Panduan Langkah demi Langkah
                </h4>
                <span className="text-[11.5px] text-[#FCD86D]/90 font-medium">
                  Rekomendasi: {result.toolGuide.tools.join(' · ')}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#95A5C2] mb-3.5">
                {result.toolGuide.note}
              </p>

              <ol className="space-y-2.5">
                {result.toolGuide.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#CBD5E1]"
                  >
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#F6C84D]/12 border border-[#F6C84D]/25 font-mono text-[10.5px] font-bold text-[#FCD86D] tabular-nums shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-4 pt-3 border-t border-[#18233A] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#7283A2]">
                {result.checklist.map((item, idx) => (
                  <React.Fragment key={item}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{item}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
