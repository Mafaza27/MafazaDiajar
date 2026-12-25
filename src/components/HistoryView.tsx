import React, { useMemo, useState } from 'react';
import { ArrowLeft, Copy, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  EDUCATION_LEVEL_OPTIONS,
  MEDIA_FORMAT_OPTIONS,
  type MediaFormatId,
  type SavedPromptEntry,
} from '../types';
import { getMaterialKindLabel } from '../utils/fileParsers';

interface HistoryViewProps {
  entries: SavedPromptEntry[];
  onRestore: (entry: SavedPromptEntry) => void;
  onCopy: (text: string, label: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoToWorkspace: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  entries,
  onRestore,
  onCopy,
  onDelete,
  onClearAll,
  onGoToWorkspace,
}) => {
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<MediaFormatId | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (formatFilter !== 'all' && item.config.mediaFormat !== formatFilter) return false;
      if (!q) return true;
      return (
        item.topic.toLowerCase().includes(q) ||
        item.sourceName.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q)
      );
    });
  }, [entries, query, formatFilter]);

  const formatLabel = (id: MediaFormatId) =>
    MEDIA_FORMAT_OPTIONS.find((m) => m.id === id)?.label ?? id;

  const levelLabel = (id: string) =>
    EDUCATION_LEVEL_OPTIONS.find((l) => l.id === id)?.label ?? id;

  const formatDate = (ts: number) =>
    new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFFFF]">
              Riwayat <span className="text-[#F6C84D]">Prompt</span> Lokal
            </h1>
            <p className="mt-1.5 text-sm text-[#A2B0C9]">
              Tersimpan di perangkat ini tanpa akun atau API key.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToWorkspace}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#FCD86D] bg-[#121D33] hover:bg-[#1A2947] border border-[#E6B849]/55 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali
          </button>
        </div>

        {entries.length > 0 && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-semibold text-[#FDA4AF] hover:underline cursor-pointer whitespace-nowrap"
            >
              Hapus semua riwayat
            </button>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="bg-[#0B1222] border border-[#1D2A44] rounded-2xl py-16 px-6 text-center">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
            Belum ada prompt tersimpan
          </h2>
          <p className="mt-1.5 text-sm text-[#A2B0C9] max-w-md mx-auto">
            Saat membuat prompt di Workspace, tekan tombol &ldquo;Simpan ke Riwayat&rdquo; agar
            Anda dapat membukanya kembali kapan saja.
          </p>
          <button
            type="button"
            onClick={onGoToWorkspace}
            className="mt-5 inline-flex items-center px-5 py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer btn-gold"
          >
            Buka Workspace
          </button>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#7283A2] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="history-search" className="sr-only">
                Cari riwayat prompt
              </label>
              <input
                id="history-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari topik, nama file, atau isi prompt…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#1D2A44] bg-[#0B1222] text-[#F8FAFC] placeholder:text-[#5B6D8C] focus:border-[#F6C84D]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setFormatFilter('all')}
                className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                  formatFilter === 'all'
                    ? 'seg-active font-semibold'
                    : 'bg-[#0B1222] border-[#1B2740] text-[#95A5C2] hover:text-[#FFFFFF] font-medium'
                }`}
              >
                Semua ({entries.length})
              </button>
              {MEDIA_FORMAT_OPTIONS.filter((opt) =>
                entries.some((e) => e.config.mediaFormat === opt.id)
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormatFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                    formatFilter === opt.id
                      ? 'seg-active font-semibold'
                      : 'bg-[#0B1222] border-[#1B2740] text-[#95A5C2] hover:text-[#FFFFFF] font-medium'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-[#0B1222] border border-[#1D2A44] rounded-2xl py-12 px-6 text-center text-sm text-[#8495B3]">
              Tidak ada prompt yang cocok dengan pencarian Anda.
            </div>
          ) : (
            <div className="bg-[#0B1222] border border-[#1D2A44] rounded-2xl divide-y divide-[#1D2A44]">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-[#0F182C]/70 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-semibold text-[#F8FAFC] truncate">
                      {item.topic}
                    </h2>
                    <p className="mt-1 text-xs text-[#7C8DA8] tabular-nums">
                      {formatLabel(item.config.mediaFormat)} · {levelLabel(item.config.educationLevel)} ·{' '}
                      {getMaterialKindLabel(item.sourceKind)} ({item.sourceName}) ·{' '}
                      {formatDate(item.savedAt)}
                    </p>
                    <p className="mt-2 font-mono text-xs text-[#A2B0C9] line-clamp-2 leading-relaxed">
                      {item.prompt}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRestore(item)}
                      aria-label={`Buka prompt ${item.topic} di Workspace`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FCD86D] bg-[#F6C84D]/12 border border-[#F6C84D]/40 hover:bg-[#F6C84D]/20 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      Buka
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopy(item.prompt, `hist-${item.id}`)}
                      aria-label={`Salin prompt ${item.topic}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E2E8F0] bg-[#121D33] border border-[#223150] hover:bg-[#1A2947] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Salin
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Hapus prompt ${item.topic} dari riwayat`}
                      className="p-1.5 text-[#8495B3] hover:text-[#FDA4AF] hover:bg-[#4C1D24]/45 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
