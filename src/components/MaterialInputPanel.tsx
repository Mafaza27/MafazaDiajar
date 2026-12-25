import React, { useState } from 'react';
import { ArrowRight, Plus, X } from 'lucide-react';
import {
  ASPECT_RATIO_OPTIONS,
  DEPTH_LEVEL_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  PROMPT_LANGUAGE_OPTIONS,
  TARGET_TOOL_OPTIONS,
  VISUAL_STYLE_OPTIONS,
  type AspectRatioId,
  type DepthLevelId,
  type EducationLevelId,
  type PromptConfig,
  type PromptLanguageId,
  type TargetToolId,
  type VisualStyleId,
} from '../types';

interface MaterialInputPanelProps {
  text: string;
  keywords: string[];
  suggestedKeywords: string[];
  config: PromptConfig;
  hasMaterial: boolean;
  onTextChange: (value: string) => void;
  onAddKeyword: (keyword: string) => void;
  onRemoveKeyword: (keyword: string) => void;
  onResetKeywords: () => void;
  onConfigChange: <K extends keyof PromptConfig>(key: K, value: PromptConfig[K]) => void;
  onPrimaryAction: () => void;
}

const SHORT_TOOL_LABELS: Record<TargetToolId, string> = {
  universal: 'Universal',
  'image-ai': 'Imagen / Flux',
  'slide-ai': 'Canva / Slide',
  'llm-text': 'ChatGPT / Gemini',
  'audio-ai': 'Audio & Video',
};

const SHORT_LANG_LABELS: Record<PromptLanguageId, string> = {
  id: 'Indonesia',
  bilingual: 'Bilingual',
  en: 'Inggris',
};

export const MaterialInputPanel: React.FC<MaterialInputPanelProps> = ({
  text,
  keywords,
  suggestedKeywords,
  config,
  hasMaterial,
  onTextChange,
  onAddKeyword,
  onRemoveKeyword,
  onResetKeywords,
  onConfigChange,
  onPrimaryAction,
}) => {
  const [keywordDraft, setKeywordDraft] = useState('');

  const handleAddKw = () => {
    const clean = keywordDraft.trim();
    if (!clean) return;
    onAddKeyword(clean);
    setKeywordDraft('');
  };

  const activeKeywords = keywords.length > 0 ? keywords : suggestedKeywords;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <section
      aria-label="Pengaturan dan isi materi prompt"
      className="space-y-5"
    >
      {/* Hero Copy */}
      <div>
        <h1 className="font-display text-[28px] sm:text-[34px] font-bold tracking-tight text-[#FFFFFF] leading-[1.12] text-balance">
          Ubah <span className="text-[#F6C84D]">materi</span> jadi prompt siap pakai.
        </h1>
        <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#95A5C2] max-w-md">
          Unggah PDF, Word, PowerPoint, atau gambar langsung di browser. Prompt lengkap beserta
          prompt negatif tersusun otomatis tanpa API key.
        </p>
      </div>

      {/* Grouped Configuration Card */}
      <div className="rounded-2xl border border-[#1B2740] bg-[#0B1222]/90 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#18233A]">
          <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
            Pengaturan Prompt
          </h2>
          <span className="text-[11px] font-mono text-[#7283A2]">
            {SHORT_LANG_LABELS[config.language]} · {config.aspectRatio}
          </span>
        </div>

        {/* Target Generator — balanced chip grid without giant gold brick */}
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-2">
            Target Generator
          </span>
          <div
            role="group"
            aria-label="Target alat pembuat media"
            className="flex flex-wrap gap-1.5"
          >
            {TARGET_TOOL_OPTIONS.map((opt) => {
              const active = config.targetTool === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  title={opt.label}
                  onClick={() => onConfigChange('targetTool', opt.id)}
                  className={`py-1.5 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'seg-active font-semibold'
                      : 'bg-[#070D1B] text-[#9EB0CE] border-[#1B2740] hover:text-[#FFFFFF] hover:border-[#2C3E61]'
                  }`}
                >
                  {SHORT_TOOL_LABELS[opt.id]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bahasa & Kedalaman — stacked full-width so labels never truncate */}
        <div className="space-y-3.5">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-1.5">
              Bahasa Prompt
            </span>
            <div
              role="radiogroup"
              aria-label="Bahasa prompt"
              className="rounded-xl border border-[#1B2740] bg-[#070D1B] p-1 grid grid-cols-3 gap-1"
            >
              {PROMPT_LANGUAGE_OPTIONS.map((opt) => {
                const active = config.language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onConfigChange('language', opt.id)}
                    className={`py-1.5 px-1 text-[11px] rounded-lg border transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'seg-active font-semibold'
                        : 'border-transparent text-[#95A5C2] hover:text-[#FFFFFF] hover:bg-[#10192E]'
                    }`}
                  >
                    {SHORT_LANG_LABELS[opt.id]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-1.5">
              Kedalaman
            </span>
            <div
              role="radiogroup"
              aria-label="Tingkat kedalaman prompt"
              className="rounded-xl border border-[#1B2740] bg-[#070D1B] p-1 grid grid-cols-3 gap-1"
            >
              {DEPTH_LEVEL_OPTIONS.map((opt) => {
                const active = config.depth === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onConfigChange('depth', opt.id as DepthLevelId)}
                    className={`py-1.5 px-1 text-[11px] rounded-lg border transition-colors cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'seg-active font-semibold'
                        : 'border-transparent text-[#95A5C2] hover:text-[#FFFFFF] hover:bg-[#10192E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Jenjang & Gaya Visual */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="cfg-level"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-1.5"
            >
              Jenjang
            </label>
            <select
              id="cfg-level"
              value={config.educationLevel}
              onChange={(e) =>
                onConfigChange('educationLevel', e.target.value as EducationLevelId)
              }
              className="w-full rounded-xl border border-[#1B2740] bg-[#070D1B] px-3 py-2 text-xs text-[#F8FAFC] focus:border-[#E6B849]/70 transition-colors"
            >
              {EDUCATION_LEVEL_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cfg-style"
              className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-1.5"
            >
              Gaya Visual
            </label>
            <select
              id="cfg-style"
              value={config.visualStyle}
              onChange={(e) => onConfigChange('visualStyle', e.target.value as VisualStyleId)}
              className="w-full rounded-xl border border-[#1B2740] bg-[#070D1B] px-3 py-2 text-xs text-[#F8FAFC] focus:border-[#E6B849]/70 transition-colors"
            >
              {VISUAL_STYLE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Rasio / Ukuran */}
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-1.5">
            Rasio / Ukuran
          </span>
          <div
            role="radiogroup"
            aria-label="Rasio dan ukuran media"
            className="rounded-xl border border-[#1B2740] bg-[#070D1B] p-1 grid grid-cols-4 gap-1"
          >
            {ASPECT_RATIO_OPTIONS.map((opt) => {
              const active = config.aspectRatio === opt.id;
              const shortRatio = opt.label.split(' ')[0];
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  title={opt.label}
                  onClick={() => onConfigChange('aspectRatio', opt.id as AspectRatioId)}
                  className={`py-1.5 px-1.5 text-[11px] font-mono rounded-lg border transition-colors cursor-pointer whitespace-nowrap truncate ${
                    active
                      ? 'seg-active font-semibold'
                      : 'border-transparent text-[#95A5C2] hover:text-[#FFFFFF] hover:bg-[#10192E]'
                  }`}
                >
                  {shortRatio}
                </button>
              );
            })}
          </div>
        </div>

        {/* Catatan Tambahan */}
        <div>
          <label
            htmlFor="cfg-notes"
            className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8] mb-1.5"
          >
            Catatan Tambahan <span className="normal-case font-normal text-[#5E7091]">(opsional)</span>
          </label>
          <input
            id="cfg-notes"
            type="text"
            value={config.extraNotes}
            onChange={(e) => onConfigChange('extraNotes', e.target.value)}
            placeholder="Mis. gunakan contoh lokal Indonesia"
            className="w-full rounded-xl border border-[#1B2740] bg-[#070D1B] px-3.5 py-2 text-xs sm:text-[13px] text-[#F8FAFC] placeholder:text-[#556787] focus:border-[#E6B849]/70 transition-colors"
          />
        </div>
      </div>

      {/* Mobile-only jump button (on desktop output sits right beside this column) */}
      <button
        type="button"
        onClick={onPrimaryAction}
        className={`lg:hidden w-full py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
          hasMaterial
            ? 'btn-gold font-bold'
            : 'bg-[#111B30] hover:bg-[#192744] text-[#CBD5E1] border border-[#243556]'
        }`}
      >
        <span>{hasMaterial ? 'Lihat & Salin Prompt' : 'Pilih Materi untuk Mulai'}</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Extracted Material Text & Keywords Card */}
      <div className="rounded-2xl border border-[#1B2740] bg-[#0B1222]/90 p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3 mb-2.5">
          <label
            htmlFor="extracted-material-text"
            className="font-display text-sm font-semibold text-[#F8FAFC]"
          >
            Isi Materi Terbaca
          </label>
          <span className="text-[11px] text-[#7283A2] font-mono tabular-nums whitespace-nowrap">
            {wordCount} kata
          </span>
        </div>

        <textarea
          id="extracted-material-text"
          rows={5}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Isi teks hasil pembacaan dokumen atau tempel ringkasan materi di sini…"
          className="w-full rounded-xl border border-[#1B2740] bg-[#070D1B] focus:border-[#E6B849]/65 px-3.5 py-2.5 text-xs leading-relaxed text-[#CBD5E1] placeholder:text-[#556787] resize-y transition-colors"
        />

        <div className="mt-3.5 pt-3.5 border-t border-[#18233A]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8C9CB8]">
              Kata Kunci ({activeKeywords.length})
            </span>
            {keywords.length > 0 && (
              <button
                type="button"
                onClick={onResetKeywords}
                className="text-[11px] font-medium text-[#FCD86D] hover:underline cursor-pointer whitespace-nowrap"
              >
                Ekstrak ulang
              </button>
            )}
          </div>

          {activeKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {activeKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => onRemoveKeyword(kw)}
                  aria-label={`Hapus kata kunci ${kw}`}
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#10192D] hover:bg-[#182644] border border-[#1E2C47] rounded-md transition-colors cursor-pointer"
                >
                  <span>{kw}</span>
                  <X className="w-3 h-3 text-[#6E81A2]" aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#7283A2] mb-2.5">
              Kata kunci akan muncul otomatis setelah materi diisi.
            </p>
          )}

          <div className="flex items-center gap-2">
            <label htmlFor="add-keyword-input" className="sr-only">
              Tambah kata kunci
            </label>
            <input
              id="add-keyword-input"
              type="text"
              value={keywordDraft}
              onChange={(e) => setKeywordDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddKw();
                }
              }}
              placeholder="Tambah istilah wajib (mis. Klorofil)"
              className="flex-1 min-w-0 rounded-lg border border-[#1B2740] bg-[#070D1B] px-3 py-1.5 text-xs text-[#F8FAFC] placeholder:text-[#556787] focus:border-[#E6B849]/65 transition-colors"
            />
            <button
              type="button"
              onClick={handleAddKw}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] bg-[#121D33] border border-[#243556] hover:border-[#E6B849]/50 hover:text-[#FCD86D] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Tambah
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
