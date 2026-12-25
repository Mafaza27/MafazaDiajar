import React, { useRef, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Loader2,
  ScanText,
  Trash2,
  Upload,
} from 'lucide-react';
import type { MaterialSource, SampleMaterial } from '../types';
import { formatFileSize, getMaterialKindLabel } from '../utils/fileParsers';

interface MaterialDropzoneProps {
  source: MaterialSource | null;
  samples: SampleMaterial[];
  isParsing: boolean;
  parseError: string | null;
  ocrState: { active: boolean; percent: number; status: string; error: string | null };
  onFileSelected: (file: File) => void;
  onSelectSample: (sample: SampleMaterial) => void;
  onClearSource: () => void;
  onRunOcr: () => void;
}

const ACCEPTED_EXT =
  '.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv,.png,.jpg,.jpeg,.webp,.bmp';

export const MaterialDropzone: React.FC<MaterialDropzoneProps> = ({
  source,
  samples,
  isParsing,
  parseError,
  ocrState,
  onFileSelected,
  onSelectSample,
  onClearSource,
  onRunOcr,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border overflow-hidden transition-colors ${
        isDragging
          ? 'border-[#F6C84D] bg-[#F6C84D]/[0.05]'
          : 'border-[#1B2740] bg-[#0B1222]/90'
      }`}
    >
      <input
        ref={inputRef}
        id="material-file-input"
        type="file"
        accept={ACCEPTED_EXT}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onFileSelected(file);
            e.target.value = '';
          }
        }}
      />

      {!source ? (
        <div className="px-6 py-12 sm:py-16 text-center flex flex-col items-center justify-center">
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 transition-colors ${
              isDragging
                ? 'border-[#F6C84D]/60 bg-[#F6C84D]/15 text-[#FCD86D]'
                : 'border-[#243556] bg-[#10192E] text-[#A2B0C9]'
            }`}
          >
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>

          <h2 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
            Seret file materi ke sini atau klik untuk memilih
          </h2>
          <p className="mt-1.5 text-xs sm:text-[13px] text-[#8495B3] max-w-md leading-relaxed">
            PDF, Word (.doc, .docx), PowerPoint (.ppt, .pptx), teks, dan gambar (PNG, JPG, WEBP) ·
            Diproses 100% lokal.
          </p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 px-4 py-2 text-xs font-semibold text-[#F1F5F9] bg-[#121D33] hover:bg-[#1A2947] border border-[#2C3E61] hover:border-[#F6C84D]/55 rounded-xl transition-colors cursor-pointer"
          >
            Pilih File Materi
          </button>
        </div>
      ) : (
        <div className="px-4 sm:px-5 py-3.5 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {source.imageInfo ? (
                <img
                  src={source.imageInfo.previewDataUrl}
                  alt={`Pratinjau ${source.name}`}
                  className="w-11 h-11 object-cover rounded-xl shrink-0 border border-[#253657] bg-[#070D1B]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-[#F6C84D]/12 border border-[#F6C84D]/30 text-[#FCD86D] flex items-center justify-center shrink-0">
                  <FileText className="w-[18px] h-[18px]" aria-hidden="true" />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#F8FAFC] truncate" title={source.name}>
                  {source.name}
                </p>
                <p className="text-[11.5px] text-[#7E90AE] tabular-nums mt-0.5 truncate">
                  {getMaterialKindLabel(source.kind)}
                  {source.sizeBytes > 0 ? ` · ${formatFileSize(source.sizeBytes)}` : ''}
                  {source.unitLabel ? ` · ${source.unitLabel}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                aria-label="Ganti file materi"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] bg-[#121D33] hover:bg-[#1A2947] border border-[#243556] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-[#8C9CB8]" aria-hidden="true" />
                Ganti
              </button>
              <button
                type="button"
                onClick={onClearSource}
                aria-label={`Hapus file ${source.name}`}
                title="Hapus file"
                className="p-1.5 text-[#7E90AE] hover:text-[#FDA4AF] hover:bg-[#4C1D24]/45 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {source.imageInfo && (
            <div className="mt-3 pt-2.5 border-t border-[#18233A] flex flex-wrap items-center gap-2 text-xs text-[#A2B0C9]">
              <span>Palet:</span>
              <div className="flex items-center gap-1" aria-label="Warna dominan gambar">
                {source.imageInfo.dominantColors.slice(0, 4).map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    className="inline-block w-3.5 h-3.5 rounded-sm border border-[#2C3E61]"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{source.imageInfo.orientation}</span>
              <span aria-hidden="true">·</span>
              <ImageIcon className="w-3 h-3 text-[#F6C84D]" aria-hidden="true" />
              <span className="text-[#8495B3]">Disematkan otomatis</span>
            </div>
          )}

          {source.notice && (
            <p className="mt-2.5 text-xs leading-relaxed text-[#9EB0CE] border-t border-[#18233A] pt-2.5">
              {source.notice}
            </p>
          )}

          {source.imageInfo && (
            <div className="mt-3 pt-3 border-t border-[#18233A] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onRunOcr}
                disabled={ocrState.active}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 btn-gold"
              >
                {ocrState.active ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ScanText className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {ocrState.active ? 'Membaca teks…' : 'Ekstrak Teks (OCR Lokal)'}
              </button>
              {ocrState.status && (
                <span className="text-xs text-[#A2B0C9] tabular-nums">{ocrState.status}</span>
              )}
              {ocrState.error && (
                <p className="w-full text-xs text-[#FDA4AF]">{ocrState.error}</p>
              )}
              {ocrState.active && (
                <div className="w-full h-1.5 rounded-full bg-[#192640] overflow-hidden">
                  <div
                    className="h-full bg-[#F6C84D] transition-all duration-150"
                    style={{ width: `${ocrState.percent}%` }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {(isParsing || parseError) && (
        <div className="px-4 sm:px-5 py-2 border-t border-[#18233A] bg-[#080F1E]">
          {isParsing && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#FCD86D]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Membaca isi dokumen langsung di perangkat Anda…</span>
            </div>
          )}
          {parseError && (
            <p role="alert" className="text-xs font-medium text-[#FDA4AF]">
              {parseError}
            </p>
          )}
        </div>
      )}

      {/* Integrated quick-sample strip (no duplicate filename!) */}
      <div className="px-4 sm:px-5 py-2.5 border-t border-[#18233A] bg-[#080F1E] flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7283A2] whitespace-nowrap">
          Contoh Cepat
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {samples.map((sample) => {
            const isActive = source?.id === `sample-${sample.id}`;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'seg-active font-semibold'
                    : 'border-[#1B2740] bg-[#0C1426] text-[#95A5C2] hover:text-[#FFFFFF] hover:border-[#2C3E61]'
                }`}
              >
                {sample.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
