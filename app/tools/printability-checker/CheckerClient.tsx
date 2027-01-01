'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Check, X } from 'lucide-react';
import { ToolStage } from '@/components/tools/ToolStage';
import { formatSize, useMeshTool, type LoadedModel } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { PRINTERS } from '@/data/printers';
import { trackEvent } from '@/lib/analytics';
import { sendModels } from '@/lib/model-handoff';
import { MARK, type CheckResult } from '@/lib/printability';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const NOZZLES = [0.2, 0.4, 0.6, 0.8].map((value) => ({ label: `${value} mm`, value }));
/** Same order as MARK: fine, overhang, thin, edge of a hole */
const COLOURS = [
  [200, 184, 159],
  [234, 150, 40],
  [37, 99, 235],
  [200, 30, 30],
];

/** The same colours as amounts of light, which is what the 3D view works in */
const LIGHT = COLOURS.map((colour) => colour.map((value) => Math.round(255 * (value / 255) ** 2.2)));

type Level = 'good' | 'note' | 'problem';
interface Finding {
  level: Level;
  title: string;
  text: string;
  colour?: number;
  link?: { href: string; label: string };
}

function findingsFor(result: CheckResult, minWall: number): Finding[] {
  const list: Finding[] = [];
  const share = (part: number) => part / result.area;
  const percent = (part: number) => {
    const value = share(part) * 100;
    return value < 1 ? 'under 1%' : `${Math.round(value)}%`;
  };
  const longest = Math.max(...result.size);

  if (longest < 5) {
    list.push({
      level: 'problem',
      title: 'Very small',
      text: `The model is only ${formatSize(result.size)}. Change what the file was drawn in if that looks wrong.`,
    });
  }
  list.push(
    result.fits
      ? { level: 'good', title: 'Fits your printer', text: formatSize(result.size) }
      : {
          level: 'problem',
          title: 'Too big for your printer',
          text: `The model is ${formatSize(result.size)}. Make it smaller, or print it in parts.`,
          link: { href: '/tools/stl-splitter', label: 'Split it into parts' },
        }
  );

  const gap = result.openLength > longest * 0.0005;
  list.push(
    gap
      ? {
          level: 'problem',
          title: 'Holes in the surface',
          text: 'The surface isn’t fully closed, so parts may be left out of the print. Repair it in your slicer.',
          colour: MARK.edge,
        }
      : { level: 'good', title: 'Surface is closed', text: 'No holes found.' }
  );
  if (!gap && result.tangledEdges > 0) {
    list.push({
      level: 'note',
      title: 'Surfaces touch along an edge',
      text: 'Some edges join more than two surfaces. Most slicers cope, but check the sliced layers.',
    });
  }
  if (result.insideOut) {
    list.push({
      level: 'note',
      title: 'Surface faces inwards',
      text: 'The model is inside out. Most slicers fix this on import. If yours shows a warning, use its repair option.',
    });
  }

  const thin = result.thinArea > 5 && share(result.thinArea) > 0.001;
  list.push(
    thin
      ? {
          level: share(result.thinArea) > 0.05 ? 'problem' : 'note',
          title: 'Thin walls',
          text: `${percent(result.thinArea)} of the surface is on walls thinner than ${minWall} mm, down to about ${result.thinnest!.toFixed(1)} mm. These may break or not print.`,
          colour: MARK.thin,
        }
      : { level: 'good', title: 'Walls are thick enough', text: `Little or nothing is thinner than ${minWall} mm.` }
  );

  const hanging = result.overhangArea > 20 && share(result.overhangArea) > 0.003;
  list.push(
    hanging
      ? {
          level: 'note',
          title: 'Needs supports',
          text: `${percent(result.overhangArea)} of the surface leans out more than 45°. Turn supports on, or stand the model another way.`,
          colour: MARK.overhang,
        }
      : { level: 'good', title: 'Few or no supports needed', text: 'Hardly anything leans out more than 45°.' }
  );

  if (result.floating > 0) {
    list.push({
      level: 'problem',
      title: result.floating === 1 ? 'A piece floats in the air' : `${result.floating} pieces float in the air`,
      text: 'They don’t touch the bed or the rest of the model, so they can’t print where they are.',
    });
  }

  const footprint = result.size[0] * result.size[1];
  if (result.baseArea < Math.min(25, footprint * 0.02)) {
    list.push({
      level: 'note',
      title: 'No flat base',
      text: 'Very little touches the bed as it stands. Lay it on a flat side, or use a raft.',
    });
  } else if (result.size[2] > result.baseWidth * 5) {
    list.push({
      level: 'note',
      title: 'Tall on a narrow base',
      text: 'It could wobble or come loose while printing. Add a brim.',
    });
  } else {
    list.push({ level: 'good', title: 'Stands on a flat base', text: `About ${Math.round(result.baseArea / 100) || 'under 1'} cm² touches the bed.` });
  }

  const order: Level[] = ['problem', 'note', 'good'];
  return list.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level));
}

export default function CheckerClient() {
  const router = useRouter();
  const tool = useMeshTool();
  const { loaded } = tool;
  const [file, setFile] = useState<File | null>(null);
  const [unit, setUnit] = useState(1);
  const [printer, setPrinter] = useState(PRINTERS[0].name);
  const [nozzle, setNozzle] = useState(0.4);
  const [result, setResult] = useState<{ found: CheckResult; minWall: number } | null>(null);

  const bed = (PRINTERS.find(({ name }) => name === printer) ?? PRINTERS[0]).bed;
  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * unit) : [1, 1, 1]), [stats, unit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * unit) : [0, 0, 0]), [stats, unit]);
  const parts = useMemo(
    () => (result ? [result.found.positions] : loaded ? [loaded.model.positions] : []),
    [result, loaded]
  );
  const colours = useMemo(() => {
    if (!result) return null;
    const out = new Uint8Array(result.found.marks.length * 9);
    result.found.marks.forEach((mark, f) => {
      for (let k = 0; k < 9; k++) out[f * 9 + k] = LIGHT[mark][k % 3];
    });
    return out;
  }, [result]);
  const findings = result ? findingsFor(result.found, result.minWall) : [];
  const problems = findings.filter(({ level }) => level === 'problem').length;
  const notes = findings.filter(({ level }) => level === 'note').length;
  const bedShown = useMemo<[number, number]>(() => [bed[0], bed[1]], [bed]);

  const check = async (next: { model?: LoadedModel; unit?: number; printer?: string; nozzle?: number }) => {
    const model = next.model ?? loaded;
    if (!model) return;
    setResult(null);
    const minWall = Math.round((next.nozzle ?? nozzle) * 20) / 10;
    const found = await tool.run<CheckResult>(
      {
        kind: 'check',
        positions: model.model.positions,
        mmPerUnit: next.unit ?? unit,
        options: { bed: PRINTERS.find(({ name }) => name === (next.printer ?? printer))!.bed, minWall },
      },
      'Checking your model…'
    );
    if (found) setResult({ found, minWall });
  };

  const priceIt = () => {
    if (!file) return;
    sendModels([file]);
    trackEvent('tool_to_quote', { tool: 'printability-checker' });
    router.push('/instant-quote');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your model" className="min-w-0">
        <ToolStage
          fileName={loaded?.fileName ?? null}
          busy={tool.busy}
          error={tool.error}
          onFiles={async ([next]) => {
            const model = await tool.load(next);
            if (!model) return;
            setFile(next);
            setUnit(1);
            trackEvent('tool_used', { tool: 'printability-checker' });
            await check({ model, unit: 1 });
          }}
          caption={`${formatSize(size)}. Drag to turn, scroll or pinch to zoom.`}
        >
          <PartsViewer
            parts={parts}
            colours={colours}
            mmPerUnit={result ? 1 : unit}
            min={min}
            size={size}
            bed={bedShown}
            freeCamera
            label={`3D preview of ${loaded?.fileName}`}
          />
        </ToolStage>
        {loaded && (
          <div className="mt-4 rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5">
            <fieldset disabled={tool.busy !== null} className="min-w-0 grid sm:grid-cols-2 gap-5">
              <legend className="sr-only">What to check for</legend>
              <div>
                <label htmlFor="printer" className="block text-sm font-semibold mb-2">
                  Your printer
                </label>
                <select
                  id="printer"
                  value={printer}
                  onChange={(event) => {
                    setPrinter(event.target.value);
                    void check({ printer: event.target.value });
                  }}
                  className="w-full px-4 py-2.5 bg-white rounded-xl border border-[#D4C5B0] text-base focus:outline-none focus:ring-2 focus:ring-[#242321]"
                >
                  {PRINTERS.map(({ name }) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>
              <ChoiceRow
                legend="Nozzle"
                options={NOZZLES}
                value={nozzle}
                onChange={(value) => {
                  setNozzle(value);
                  void check({ nozzle: value });
                }}
              />
              {!loaded.model.hasOwnUnits && (
                <ChoiceRow
                  legend="File was drawn in"
                  options={UNITS}
                  value={unit}
                  onChange={(value) => {
                    setUnit(value);
                    void check({ unit: value });
                  }}
                />
              )}
            </fieldset>
          </div>
        )}
      </section>

      <section aria-label="Results" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!result ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What it checks</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>Size against your printer</li>
              <li>Holes, loose pieces and other damage in the surface</li>
              <li>Walls too thin for your nozzle</li>
              <li>Overhangs that need supports, and whether it stands firmly</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              It checks the model the way it stands in the file, for filament printing. Your model stays on your device.
            </p>
          </>
        ) : (
          <>
            <p aria-live="polite" className="text-2xl font-semibold tracking-tight mb-5">
              {problems > 0
                ? `${problems} ${problems === 1 ? 'problem' : 'problems'} to fix`
                : notes > 0
                ? `Printable, with ${notes} ${notes === 1 ? 'thing' : 'things'} to watch`
                : 'Looks ready to print'}
            </p>
            <ul className="divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
              {findings.map(({ level, title, text, colour, link }) => (
                <li key={title} className="py-3.5 flex gap-3">
                  {level === 'good' ? (
                    <Check size={18} aria-label="Good" className="mt-0.5 flex-shrink-0 text-green-700" />
                  ) : level === 'note' ? (
                    <AlertTriangle size={18} aria-label="Watch" className="mt-0.5 flex-shrink-0 text-amber-600" />
                  ) : (
                    <X size={18} aria-label="Problem" className="mt-0.5 flex-shrink-0 text-red-700" />
                  )}
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold">{title}</p>
                    <p className="text-[#5A564E] leading-relaxed">{text}</p>
                    {colour !== undefined && (
                      <p className="mt-1 flex items-center gap-2 text-[#5A564E]">
                        <span
                          aria-hidden="true"
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: `rgb(${COLOURS[colour].join(',')})` }}
                        />
                        {colour === MARK.thin ? 'Blue' : colour === MARK.overhang ? 'Orange' : 'Red'} on the model
                      </p>
                    )}
                    {link && (
                      <Link href={link.href} className="mt-1 inline-block font-medium underline underline-offset-4">
                        {link.label}
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={priceIt}
              className="mt-6 w-full px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
            >
              See the price to have us print it
            </button>
          </>
        )}
      </section>
    </div>
  );
}
