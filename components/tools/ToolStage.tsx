'use client';

import { useRef, useState, type ReactNode } from 'react';
import { AlertCircle, UploadCloud } from 'lucide-react';
import { INSTANT_QUOTE } from '@/lib/config';
import { PRICEABLE_FORMATS } from '@/lib/model-analysis';
import type { ViewSide } from '@/components/3d/PartsViewer';
import { getWhatsAppUrl } from '@/lib/utils';
import { listFormats } from './useMeshTool';

interface ToolStageProps {
  fileName: string | null;
  busy: string | null;
  error: string | null;
  onFiles: (files: File[]) => void;
  formats?: string[];
  /** Lets several files be chosen at once */
  multiple?: boolean;
  /** Shown in the empty upload box */
  prompt?: string;
  /** Link text once something is loaded */
  again?: string;
  /** Shown in the bottom corner of the preview */
  caption?: string;
  /** The 3D preview */
  children: ReactNode;
}

/** Upload box that turns into the 3D preview once a model is chosen. */
export function ToolStage({
  fileName,
  busy,
  error,
  onFiles,
  formats = PRICEABLE_FORMATS,
  multiple = false,
  prompt = multiple ? 'Choose your files' : 'Choose your 3D model',
  again = multiple ? 'Add more files' : 'Choose another model',
  caption,
  children,
}: ToolStageProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const openPicker = () => inputRef.current?.click();

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={formats.join(',')}
        multiple={multiple}
        className="hidden"
        data-testid="model-input"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = '';
          onFiles(files);
        }}
      />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          onFiles(Array.from(event.dataTransfer.files));
        }}
        className={`relative h-[340px] sm:h-[460px] lg:h-[540px] rounded-3xl overflow-hidden bg-[#FAF7F2] border transition-colors ${
          isDragging ? 'border-[#242321] ring-2 ring-[#242321]' : 'border-[#E8DCCB]'
        }`}
      >
        {fileName ? (
          <>
            {children}
            {caption && (
              <p className="absolute left-3 bottom-3 max-w-[calc(100%-1.5rem)] px-3 py-1.5 rounded-lg bg-[#FAF7F2] text-xs text-[#5A564E] pointer-events-none">
                {caption}
              </p>
            )}
          </>
        ) : (
          <button
            type="button"
            onClick={openPicker}
            disabled={busy !== null}
            className="absolute inset-3 rounded-2xl border-2 border-dashed border-[#D4C5B0] hover:border-[#242321] transition-colors flex flex-col items-center justify-center text-center px-6"
          >
            <UploadCloud size={36} className="mb-4 text-[#49392E]" aria-hidden="true" />
            <span className="text-xl font-semibold mb-1.5">{prompt}</span>
            <span className="text-sm text-[#6F6B63]">
              <span className="hidden sm:inline">Or drop it here. </span>
              {listFormats(formats)}, up to {INSTANT_QUOTE.maxFileMb} MB{multiple && ' each'}
            </span>
          </button>
        )}
        {busy && (
          <div
            role="status"
            className="absolute inset-0 bg-[#FAF7F2]/90 flex items-center justify-center text-sm font-medium"
          >
            {busy}
          </div>
        )}
      </div>

      {fileName && (
        <div className="mt-3 flex items-center justify-between gap-4 text-sm">
          <span className="min-w-0 truncate font-semibold">{fileName}</span>
          <button
            type="button"
            onClick={openPicker}
            disabled={busy !== null}
            className="py-2 whitespace-nowrap font-medium underline underline-offset-4 disabled:opacity-50"
          >
            {again}
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-2xl flex gap-3"
        >
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 space-y-1.5 break-words">
            <p>{error}</p>
            <a
              href={getWhatsAppUrl('Hi LAYER XYZ, I need help preparing a 3D file for printing.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block underline underline-offset-2 font-medium"
            >
              Get help on WhatsApp
            </a>
          </div>
        </div>
      )}
    </>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  shown,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** The value as people read it, such as "2 mm" */
  shown: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex justify-between gap-4 text-sm mb-1">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums text-[#5A564E]">{shown}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full h-8 accent-[#242321] cursor-pointer"
      />
    </label>
  );
}

export function Notes({ items }: { items: (string | false | null | undefined)[] }) {
  const notes = items.filter((item): item is string => Boolean(item));
  if (notes.length === 0) return null;
  return (
    <div role="status" className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 space-y-2">
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </div>
  );
}

const SIDES: { side: ViewSide; label: string }[] = [
  { side: 'corner', label: 'Corner' },
  { side: 'front', label: 'Front' },
  { side: 'back', label: 'Back' },
  { side: 'left', label: 'Left' },
  { side: 'right', label: 'Right' },
  { side: 'top', label: 'Top' },
  { side: 'bottom', label: 'Bottom' },
];

export function SideButtons({ side, onPick }: { side: ViewSide; onPick: (side: ViewSide) => void }) {
  return (
    <div role="group" aria-label="Look from" className="mt-3 flex flex-wrap gap-2">
      {SIDES.map((option) => (
        <button
          key={option.side}
          type="button"
          aria-pressed={side === option.side}
          onClick={() => onPick(option.side)}
          className={`px-3.5 py-2 rounded-full border text-sm transition-colors ${
            side === option.side
              ? 'bg-[#242321] border-[#242321] text-[#F5F0E8]'
              : 'bg-white border-[#D4C5B0] hover:border-[#242321]'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
