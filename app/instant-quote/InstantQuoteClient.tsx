'use client';

import { useEffect, useId, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AlertCircle, MessageCircle, Plus, UploadCloud, X } from 'lucide-react';
import { INSTANT_QUOTE } from '@/lib/config';
import { trackEvent } from '@/lib/analytics';
import {
  ModelReadError,
  PRICEABLE_FORMATS,
  getExtension,
  readModelFile,
  type ParsedModel,
} from '@/lib/model-analysis';
import { describeRates, formatRate, formatRupees, getPrintPrice, type MaterialName } from '@/lib/print-price';
import { getInstantQuoteWhatsAppUrl, getWhatsAppUrl } from '@/lib/utils';

const UploadedModelViewer = dynamic(() => import('@/components/3d/UploadedModelViewer'), {
  ssr: false,
});

const UNITS = [
  { label: 'mm', mm: 1 },
  { label: 'cm', mm: 10 },
  { label: 'inch', mm: 25.4 },
];
const MATERIALS = Object.keys(INSTANT_QUOTE.materials) as MaterialName[];

interface QuoteItem {
  id: number;
  fileName: string;
  model: ParsedModel;
  unitMm: number;
  resize: number;
  quantity: number;
  material: MaterialName;
  infill: number;
}

function priceItem(item: QuoteItem) {
  const mmPerUnit = item.unitMm * (item.resize / 100);
  const sizeMm = item.model.stats.size.map((side) => side * mmPerUnit);
  return {
    mmPerUnit,
    sizeMm,
    sizeLabel: `${sizeMm.map((side) => (side < 10 ? side.toFixed(1) : Math.round(side))).join(' × ')} mm`,
    ...getPrintPrice(item.model.stats, { ...item, mmPerUnit }),
  };
}

export default function InstantQuoteClient() {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  const priced = items.map((item) => ({ item, price: priceItem(item) }));
  const active = priced.find(({ item }) => item.id === selectedId) ?? priced[0];
  const total = priced.reduce((sum, { price }) => sum + price.total, 0);

  // A file dropped just outside the box would otherwise replace the page
  useEffect(() => {
    const stop = (event: DragEvent) => event.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
    };
  }, []);

  const addFiles = async (files: File[]) => {
    if (files.length === 0 || isReading) return;
    setIsReading(true);
    setErrors([]);
    const problems: string[] = [];

    for (const file of files) {
      const ext = getExtension(file.name);
      if (!PRICEABLE_FORMATS.includes(ext)) {
        problems.push(
          ext === '.step' || ext === '.stp'
            ? `${file.name}: STEP files can’t be priced here. Export it as STL or 3MF, or send it to us on WhatsApp.`
            : `${file.name}: use an STL, 3MF or OBJ file.`
        );
        continue;
      }
      if (file.size > INSTANT_QUOTE.maxFileMb * 1024 * 1024) {
        problems.push(
          `${file.name}: this file is over ${INSTANT_QUOTE.maxFileMb} MB. Send it to us on WhatsApp for a price.`
        );
        continue;
      }
      // Let the "Reading" message appear before the heavy work starts
      await new Promise((resolve) => setTimeout(resolve, 30));
      try {
        const model = await readModelFile(file);
        const id = nextId.current++;
        setItems((current) => [
          ...current,
          {
            id,
            fileName: file.name,
            model,
            unitMm: 1,
            resize: 100,
            quantity: 1,
            material: MATERIALS[0],
            infill: INSTANT_QUOTE.infillOptions[0].value,
          },
        ]);
        setSelectedId(id);
        trackEvent('quote_started', { format: ext });
      } catch (error) {
        const reason =
          error instanceof ModelReadError ? error.message : 'This file couldn’t be read.';
        problems.push(`${file.name}: ${reason}`);
      }
    }
    setErrors(problems);
    setIsReading(false);
  };

  const update = (patch: Partial<QuoteItem>) => {
    if (!active) return;
    setItems((current) =>
      current.map((item) => (item.id === active.item.id ? { ...item, ...patch } : item))
    );
  };

  const openPicker = () => inputRef.current?.click();

  const orderUrl = getInstantQuoteWhatsAppUrl({
    total: formatRupees(total),
    items: priced.map(({ item, price }) => ({
      fileName: item.fileName,
      details: `${item.quantity} pc, ${item.material}, ${item.infill}% infill, 0.20 mm layers, ${price.sizeLabel}`,
      price: `about ${price.gramsEach} g each${
        price.supportGrams > 0 ? ` (${price.supportGrams} g is supports)` : ''
      } at ${formatRate(item.material)} per gram, ${formatRupees(price.total)}`,
    })),
  });

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#242321] pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 sm:mb-10 max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05] mb-4">
            See your 3D print price
          </h1>
          <p className="text-base sm:text-lg text-[#5A564E] leading-relaxed">
            Add your 3D model and we work out how much it will weigh when printed. You pay{' '}
            {describeRates()}.
          </p>
        </header>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={PRICEABLE_FORMATS.join(',')}
          className="hidden"
          data-testid="model-input"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            void addFiles(files);
          }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
          {/* Model */}
          <section aria-label="Your models" className="min-w-0">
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
                void addFiles(Array.from(event.dataTransfer.files));
              }}
              className={`relative h-[340px] sm:h-[460px] lg:h-[540px] rounded-3xl overflow-hidden bg-[#FAF7F2] border transition-colors ${
                isDragging ? 'border-[#242321] ring-2 ring-[#242321]' : 'border-[#E8DCCB]'
              }`}
            >
              {active ? (
                <>
                  <UploadedModelViewer
                    positions={active.item.model.positions}
                    stats={active.item.model.stats}
                    mmPerUnit={active.price.mmPerUnit}
                    label={`3D preview of ${active.item.fileName}`}
                  />
                  <p className="absolute left-3 bottom-3 max-w-[calc(100%-1.5rem)] px-3 py-1.5 rounded-lg bg-[#FAF7F2] text-xs text-[#5A564E] pointer-events-none">
                    {active.price.sizeLabel}, shown on our {INSTANT_QUOTE.buildVolumeMm} mm print bed. Drag
                    to turn.
                  </p>
                </>
              ) : (
                <button
                  type="button"
                  onClick={openPicker}
                  disabled={isReading}
                  className="absolute inset-3 rounded-2xl border-2 border-dashed border-[#D4C5B0] hover:border-[#242321] transition-colors flex flex-col items-center justify-center text-center px-6"
                >
                  <UploadCloud size={36} className="mb-4 text-[#49392E]" aria-hidden="true" />
                  <span className="text-xl font-semibold mb-1.5">Choose your 3D model</span>
                  <span className="text-sm text-[#6F6B63]">
                    <span className="hidden sm:inline">Or drop it here. </span>
                    STL, 3MF or OBJ, up to {INSTANT_QUOTE.maxFileMb} MB each
                  </span>
                </button>
              )}
              {isReading && (
                <div
                  role="status"
                  className="absolute inset-0 bg-[#FAF7F2]/90 flex items-center justify-center text-sm font-medium"
                >
                  Reading your model…
                </div>
              )}
            </div>

            {errors.length > 0 && (
              <div
                role="alert"
                className="mt-4 p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-2xl flex gap-3"
              >
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 space-y-1.5 break-words">
                  {errors.map((error) => (
                    <p key={error}>{error}</p>
                  ))}
                  <a
                    href={getWhatsAppUrl('Hi LAYER XYZ, I have a 3D file I would like a printing price for.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block underline underline-offset-2 font-medium"
                  >
                    Send the file on WhatsApp
                  </a>
                </div>
              </div>
            )}

            {active && (
              <ul className="mt-4 space-y-2">
                {priced.map(({ item, price }) => (
                  <li
                    key={item.id}
                    className={`flex items-center rounded-2xl border bg-[#FAF7F2] ${
                      item.id === active.item.id ? 'border-[#242321]' : 'border-[#E8DCCB]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      aria-pressed={item.id === active.item.id}
                      className="flex-1 min-w-0 flex items-center justify-between gap-4 text-left px-4 py-3 rounded-2xl"
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold truncate">{item.fileName}</span>
                        <span className="block text-xs text-[#6F6B63]">
                          {price.gramsEach} g each, quantity {item.quantity}
                        </span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
                        {formatRupees(price.total)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setItems((current) => current.filter(({ id }) => id !== item.id))}
                      aria-label={`Remove ${item.fileName}`}
                      className="p-3 mr-1 text-[#6F6B63] hover:text-[#242321] rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={openPicker}
                    disabled={isReading}
                    className="inline-flex items-center gap-2 px-1 py-2.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    <Plus size={16} aria-hidden="true" />
                    Add another model
                  </button>
                </li>
              </ul>
            )}
          </section>

          {/* Settings and price */}
          <section
            aria-label="Print settings and price"
            className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7"
          >
            {active ? (
              <>
                <ModelNotes item={active.item} sizeMm={active.price.sizeMm} sizeLabel={active.price.sizeLabel} />
                {items.length > 1 && (
                  <p className="text-sm text-[#6F6B63] mb-5 truncate">
                    Settings for <span className="font-semibold text-[#242321]">{active.item.fileName}</span>
                  </p>
                )}
                <div key={active.item.id} className="space-y-6">
                  <ChoiceRow
                    legend="Material"
                    options={MATERIALS.map((name) => ({ value: name, label: name }))}
                    value={active.item.material}
                    onChange={(material) => update({ material })}
                    hint={`${formatRate(active.item.material)} per gram`}
                  />
                  <ChoiceRow
                    legend="Strength (infill)"
                    options={INSTANT_QUOTE.infillOptions}
                    value={active.item.infill}
                    onChange={(infill) => update({ infill })}
                    hint={INSTANT_QUOTE.infillOptions.find(({ value }) => value === active.item.infill)?.use}
                  />
                  {!active.item.model.hasOwnUnits && (
                    <ChoiceRow
                      legend="File was drawn in"
                      options={UNITS.map(({ label, mm }) => ({ value: mm, label }))}
                      value={active.item.unitMm}
                      onChange={(unitMm) => update({ unitMm })}
                    />
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <NumberField
                      label="Size (%)"
                      value={active.item.resize}
                      min={1}
                      max={1000}
                      onChange={(resize) => update({ resize })}
                    />
                    <NumberField
                      label="Quantity"
                      value={active.item.quantity}
                      min={1}
                      max={10000}
                      onChange={(quantity) => update({ quantity })}
                    />
                  </div>
                </div>

                <div className="mt-7 pt-6 border-t border-[#E8DCCB]">
                  <dl className="space-y-2 text-sm tabular-nums">
                    {active.price.supportGrams > 0 && (
                      <>
                        <Line label="Model" value={`${active.price.modelGrams} g`} />
                        <Line label="Supports" value={`${active.price.supportGrams} g`} />
                      </>
                    )}
                    <Line
                      label="Estimated weight, each"
                      value={`${active.price.gramsEach} g`}
                    />
                    <Line label={`Price each, at ${formatRate(active.item.material)} per gram`} value={formatRupees(active.price.priceEach)} />
                    {items.length > 1 && (
                      <Line
                        label={`This model, quantity ${active.item.quantity}`}
                        value={formatRupees(active.price.total)}
                      />
                    )}
                  </dl>
                  <div aria-live="polite" className="mt-5 flex items-baseline justify-between gap-4 flex-wrap">
                    <span className="font-semibold">
                      {items.length > 1 ? `Total for ${items.length} models` : 'Total'}
                    </span>
                    <span
                      data-testid="total"
                      className="text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums"
                    >
                      {formatRupees(total)}
                    </span>
                  </div>
                  <a
                    href={orderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { source: 'instant-quote' })}
                    className="mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
                  >
                    <MessageCircle size={18} aria-hidden="true" />
                    Order on WhatsApp
                  </a>
                  <p className="mt-3 text-sm text-[#6F6B63] leading-relaxed">
                    WhatsApp opens with these details filled in. Attach your model file to the chat so we can
                    print it.
                  </p>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold mb-3">How the price is worked out</h2>
                <p className="text-sm text-[#5A564E] leading-relaxed mb-5">
                  We measure your model as it would be printed in 0.20 mm layers: solid walls, a partly filled
                  inside, and supports under any part that leans out too far to print on its own. Then we multiply
                  the weight by the material’s rate per gram. A stronger or larger print weighs more, so it costs
                  more.
                </p>
                <p className="text-sm text-[#5A564E] leading-relaxed">
                  Your model is measured on your own device. Nothing is sent to us until you message us.
                </p>
              </>
            )}
          </section>
        </div>

        <p className="mt-8 text-sm text-[#6F6B63] leading-relaxed max-w-3xl">
          This is an estimate for the model standing the way it is shown here. Supports are included. We confirm
          the final weight and price before printing. Sanding, painting and delivery are not included.
        </p>
      </div>
    </div>
  );
}

function ModelNotes({ item, sizeMm, sizeLabel }: { item: QuoteItem; sizeMm: number[]; sizeLabel: string }) {
  const notes: string[] = [];
  if (!item.model.hasOwnUnits && Math.max(...sizeMm) < 5) {
    notes.push(`This model is only ${sizeLabel}. If that looks wrong, change what the file was drawn in.`);
  }
  if (sizeMm.some((side) => side > INSTANT_QUOTE.buildVolumeMm)) {
    notes.push(
      `This is larger than our ${INSTANT_QUOTE.buildVolumeMm} mm print bed. We would print it in sections and join them, so we confirm the price with you.`
    );
  }
  if (item.model.stats.hasGaps) {
    notes.push('This model has holes in its surface, so the weight may be off. We check it before you pay.');
  }
  if (notes.length === 0) return null;
  return (
    <div role="status" className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 space-y-2">
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-[#5A564E]">{label}</dt>
      <dd className="font-medium whitespace-nowrap">{value}</dd>
    </div>
  );
}

function ChoiceRow<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  hint,
}: {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint?: string;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold mb-2">{legend}</legend>
      <div className="flex gap-2">
        {options.map((option) => (
          <label key={option.value} className="flex-1 min-w-0 cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="block text-center text-sm py-2.5 rounded-xl border border-[#D4C5B0] bg-white hover:border-[#242321] transition-colors peer-checked:bg-[#242321] peer-checked:border-[#242321] peer-checked:text-[#F5F0E8] peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-[#242321]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className="mt-2 text-sm text-[#6F6B63]">{hint}</p>}
    </fieldset>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  // Kept as text so the box can be cleared while typing a new number
  const [text, setText] = useState(String(value));
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-2">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={text}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, '').slice(0, 6);
          const next = Number(digits);
          if (digits === '' || next < min) {
            setText(digits);
            return;
          }
          const allowed = Math.min(next, max);
          setText(String(allowed));
          onChange(allowed);
        }}
        onBlur={() => setText(String(value))}
        className="w-full px-4 py-2.5 bg-white rounded-xl border border-[#D4C5B0] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#242321]"
      />
    </div>
  );
}
