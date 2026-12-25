import React from 'react';
import { Minus, Plus } from 'lucide-react';
import type {
  AudioFormatId,
  DiagramKindId,
  DiagramOutputMode,
  IlustrasiCompositionId,
  IlustrasiLabelMode,
  InfografisLayoutId,
  LkpdModeId,
  LkpdScopeId,
  PromptConfig,
  QuizTypeId,
} from '../types';

interface MediaToolSettingsBarProps {
  config: PromptConfig;
  onConfigChange: <K extends keyof PromptConfig>(key: K, value: PromptConfig[K]) => void;
}

const SCENE_DURATION_PRESETS = [5, 8, 10, 15];

function formatTotalDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} detik`;
  if (secs === 0) return `${mins} menit`;
  return `${mins} menit ${secs} detik`;
}

function Stepper({
  id,
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">{label}</span>
      <div className="inline-flex items-center rounded-lg border border-[#2C3E61] bg-[#070D1B] overflow-hidden">
        <button
          type="button"
          aria-label={`Kurangi ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="px-1.5 py-1 text-[#CBD5E1] hover:bg-[#131F38] disabled:opacity-40 cursor-pointer transition-colors"
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <input
          id={id}
          aria-label={label}
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const parsed = parseInt(e.target.value, 10);
            if (!Number.isNaN(parsed)) {
              onChange(Math.max(min, Math.min(max, parsed)));
            }
          }}
          className="w-8 text-center text-xs font-semibold font-mono tabular-nums text-[#FCD86D] bg-transparent py-1 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`Tambah ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="px-1.5 py-1 text-[#CBD5E1] hover:bg-[#131F38] disabled:opacity-40 cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      {suffix && <span className="text-xs text-[#A2B0C9] whitespace-nowrap">{suffix}</span>}
    </div>
  );
}

function PillGroup<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: Array<{ id: T; label: string }>;
  onChange: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="inline-flex flex-wrap items-center gap-1">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`px-2.5 py-1 text-[11px] rounded-md transition-colors cursor-pointer whitespace-nowrap border ${
              active
                ? 'seg-active font-semibold'
                : 'bg-[#0C1426] text-[#95A5C2] border-[#1D2A44] hover:text-[#FFFFFF] hover:border-[#2C3E61]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export const MediaToolSettingsBar: React.FC<MediaToolSettingsBarProps> = ({
  config,
  onConfigChange,
}) => {
  const depthDefaultSlides = config.depth === 'ringkas' ? 5 : config.depth === 'mendalam' ? 12 : 8;
  const depthDefaultQuiz = config.depth === 'ringkas' ? 5 : config.depth === 'mendalam' ? 12 : 8;
  const depthDefaultBlocks = config.depth === 'ringkas' ? 3 : config.depth === 'mendalam' ? 6 : 5;
  const depthDefaultAudioMin = config.depth === 'ringkas' ? 2 : config.depth === 'mendalam' ? 5 : 3;

  const renderContent = () => {
    switch (config.mediaFormat) {
      case 'infografis': {
        const blocks = config.infografisBlocks ?? depthDefaultBlocks;
        const layout = config.infografisLayout ?? 'auto';
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Stepper
                id="infografis-blocks"
                label="Blok Poin"
                value={blocks}
                min={3}
                max={8}
                onChange={(v) => onConfigChange('infografisBlocks', v)}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Tata Letak
                </span>
                <PillGroup<InfografisLayoutId>
                  ariaLabel="Tata letak infografis"
                  value={layout}
                  options={[
                    { id: 'auto', label: 'Otomatis' },
                    { id: 'vertikal', label: 'Vertikal' },
                    { id: 'grid', label: 'Grid' },
                    { id: 'banding', label: 'Banding' },
                  ]}
                  onChange={(v) => onConfigChange('infografisLayout', v)}
                />
              </div>
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              {blocks} blok · {config.aspectRatio}
            </p>
          </>
        );
      }

      case 'slide': {
        const count = config.slideCount ?? depthDefaultSlides;
        const speakerNotes = config.slideSpeakerNotes ?? true;
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Stepper
                id="slide-count"
                label="Jumlah Slide"
                value={count}
                min={4}
                max={16}
                onChange={(v) => onConfigChange('slideCount', v)}
              />
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Catatan Guru
                </span>
                <PillGroup<'on' | 'off'>
                  ariaLabel="Sertakan catatan penyaji slide"
                  value={speakerNotes ? 'on' : 'off'}
                  options={[
                    { id: 'on', label: 'Sertakan' },
                    { id: 'off', label: 'Tanpa' },
                  ]}
                  onChange={(v) => onConfigChange('slideSpeakerNotes', v === 'on')}
                />
              </div>
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              Total: {count} slide
            </p>
          </>
        );
      }

      case 'ilustrasi': {
        const comp = config.ilustrasiComposition ?? 'fokus';
        const labels = config.ilustrasiLabels ?? 'label';
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Komposisi
                </span>
                <PillGroup<IlustrasiCompositionId>
                  ariaLabel="Komposisi ilustrasi"
                  value={comp}
                  options={[
                    { id: 'fokus', label: 'Fokus' },
                    { id: 'adegan', label: 'Adegan' },
                    { id: 'cutaway', label: 'Irisan' },
                    { id: 'isometrik', label: 'Isometrik' },
                  ]}
                  onChange={(v) => onConfigChange('ilustrasiComposition', v)}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Label
                </span>
                <PillGroup<IlustrasiLabelMode>
                  ariaLabel="Mode label teks pada ilustrasi"
                  value={labels}
                  options={[
                    { id: 'label', label: 'Minimal' },
                    { id: 'polos', label: 'Tanpa Teks' },
                  ]}
                  onChange={(v) => onConfigChange('ilustrasiLabels', v)}
                />
              </div>
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              {labels === 'polos' ? 'Visual murni' : 'Dengan label'}
            </p>
          </>
        );
      }

      case 'video': {
        const sceneCount = config.videoSceneCount ?? 5;
        const sceneDuration = config.videoSceneDuration ?? 8;
        const totalSeconds = sceneCount * sceneDuration;
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <Stepper
                id="video-scene-count"
                label="Scene"
                value={sceneCount}
                min={2}
                max={12}
                onChange={(v) => onConfigChange('videoSceneCount', v)}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <Stepper
                  id="video-scene-duration"
                  label="Durasi/Scene"
                  value={sceneDuration}
                  min={3}
                  max={30}
                  suffix="dtk"
                  onChange={(v) => onConfigChange('videoSceneDuration', v)}
                />
                <div className="hidden sm:flex items-center gap-1 ml-0.5">
                  {SCENE_DURATION_PRESETS.map((preset) => {
                    const active = sceneDuration === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onConfigChange('videoSceneDuration', preset)}
                        className={`px-1.5 py-1 text-[11px] font-medium font-mono tabular-nums rounded-md transition-colors cursor-pointer whitespace-nowrap border ${
                          active
                            ? 'seg-active font-semibold'
                            : 'bg-[#0C1426] text-[#95A5C2] border-[#1D2A44] hover:text-[#FFFFFF] hover:border-[#2C3E61]'
                        }`}
                      >
                        {preset}d
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              Total: {formatTotalDuration(totalSeconds)}
            </p>
          </>
        );
      }

      case 'diagram': {
        const kind = config.diagramKind ?? 'mindmap';
        const output = config.diagramOutput ?? 'keduanya';
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Jenis
                </span>
                <PillGroup<DiagramKindId>
                  ariaLabel="Jenis diagram"
                  value={kind}
                  options={[
                    { id: 'mindmap', label: 'Mind Map' },
                    { id: 'flowchart', label: 'Flowchart' },
                    { id: 'timeline', label: 'Timeline' },
                    { id: 'tabel', label: 'Tabel' },
                  ]}
                  onChange={(v) => onConfigChange('diagramKind', v)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Output
                </span>
                <PillGroup<DiagramOutputMode>
                  ariaLabel="Format keluaran diagram"
                  value={output}
                  options={[
                    { id: 'keduanya', label: 'Lengkap' },
                    { id: 'mermaid', label: 'Mermaid' },
                    { id: 'visual', label: 'Visual' },
                  ]}
                  onChange={(v) => onConfigChange('diagramOutput', v)}
                />
              </div>
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono whitespace-nowrap">
              {output === 'mermaid' ? 'Kode Mermaid' : output === 'visual' ? 'Panduan visual' : 'Teks + Mermaid'}
            </p>
          </>
        );
      }

      case 'kuis': {
        const count = config.quizCount ?? depthDefaultQuiz;
        const type = config.quizType ?? 'campuran';
        const includeKey = config.quizIncludeKey ?? true;
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <Stepper
                id="quiz-count"
                label="Soal"
                value={count}
                min={5}
                max={25}
                onChange={(v) => onConfigChange('quizCount', v)}
              />
              <PillGroup<QuizTypeId>
                ariaLabel="Jenis soal kuis"
                value={type}
                options={[
                  { id: 'campuran', label: 'Campuran' },
                  { id: 'pg', label: 'PG A–D' },
                  { id: 'esai', label: 'Esai HOTS' },
                ]}
                onChange={(v) => onConfigChange('quizType', v)}
              />
              <PillGroup<'on' | 'off'>
                ariaLabel="Sertakan kunci jawaban"
                value={includeKey ? 'on' : 'off'}
                options={[
                  { id: 'on', label: '+ Kunci' },
                  { id: 'off', label: 'Tanpa Kunci' },
                ]}
                onChange={(v) => onConfigChange('quizIncludeKey', v === 'on')}
              />
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              {count} soal
            </p>
          </>
        );
      }

      case 'lkpd': {
        const scope = config.lkpdScope ?? 'keduanya';
        const mode = config.lkpdMode ?? 'kelompok';
        const activities = config.lkpdActivityCount ?? 2;
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <PillGroup<LkpdScopeId>
                ariaLabel="Cakupan LKPD atau flashcard"
                value={scope}
                options={[
                  { id: 'keduanya', label: 'LKPD + Kartu' },
                  { id: 'lkpd', label: 'LKPD Saja' },
                  { id: 'flashcard', label: 'Flashcard' },
                ]}
                onChange={(v) => onConfigChange('lkpdScope', v)}
              />
              <PillGroup<LkpdModeId>
                ariaLabel="Mode pengerjaan LKPD"
                value={mode}
                options={[
                  { id: 'kelompok', label: 'Kelompok' },
                  { id: 'mandiri', label: 'Mandiri' },
                ]}
                onChange={(v) => onConfigChange('lkpdMode', v)}
              />
              {scope !== 'flashcard' && (
                <Stepper
                  id="lkpd-activity-count"
                  label="Aktivitas"
                  value={activities}
                  min={2}
                  max={6}
                  onChange={(v) => onConfigChange('lkpdActivityCount', v)}
                />
              )}
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              {scope === 'flashcard' ? '6–8 kartu' : `${activities} aktivitas`}
            </p>
          </>
        );
      }

      case 'audio': {
        const durationMin = config.audioDurationMin ?? depthDefaultAudioMin;
        const format = config.audioFormat ?? (config.depth === 'ringkas' ? 'monolog' : 'dialog');
        return (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Stepper
                id="audio-duration-min"
                label="Durasi"
                value={durationMin}
                min={2}
                max={15}
                suffix="mnt"
                onChange={(v) => onConfigChange('audioDurationMin', v)}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
                  Format
                </span>
                <PillGroup<AudioFormatId>
                  ariaLabel="Format narasi audio"
                  value={format}
                  options={[
                    { id: 'dialog', label: 'Dialog 2 Org' },
                    { id: 'monolog', label: 'Monolog' },
                    { id: 'cerita', label: 'Storytelling' },
                  ]}
                  onChange={(v) => onConfigChange('audioFormat', v)}
                />
              </div>
            </div>
            <p className="text-xs font-semibold text-[#FCD86D] font-mono tabular-nums whitespace-nowrap">
              ± {durationMin * 135} kata
            </p>
          </>
        );
      }
    }
  };

  return (
    <div
      aria-label="Pengaturan khusus format media terpilih"
      className="px-4 sm:px-6 py-2.5 bg-[#080F1E] border-b border-[#18233A] flex flex-wrap items-center justify-between gap-x-3 gap-y-2"
    >
      {renderContent()}
    </div>
  );
};
