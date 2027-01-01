'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Download, Plus, Scissors, X } from 'lucide-react';
import { Notes, Slider, ToolStage } from '@/components/tools/ToolStage';
import { formatSize, saveFile, sizeOf, useMeshTool, type LoadedModel } from '@/components/tools/useMeshTool';
import { ChoiceRow, NumberField } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { STUDIO_INFO } from '@/lib/config';
import { makePegs, planCuts, writeStl, type Axis, type CutPlane, type PegOptions, type SplitResult } from '@/lib/mesh-tools';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

/** Print volume in millimetres: width, depth, height */
const PRINTERS: { name: string; bed: [number, number, number] }[] = [
  { name: 'Bambu Lab A1, P1S, P1P, X1C', bed: [256, 256, 256] },
  { name: 'Bambu Lab A1 mini', bed: [180, 180, 180] },
  { name: 'Creality Ender-3 V2, V3 SE', bed: [220, 220, 250] },
  { name: 'Creality K1, K1C', bed: [220, 220, 250] },
  { name: 'Prusa MK4, MK4S', bed: [250, 210, 220] },
  { name: 'Prusa MINI', bed: [180, 180, 180] },
];
const OTHER = 'Other size';
const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const PEGS = [
  { label: 'None', value: 0 },
  { label: '4 mm', value: 4 },
  { label: '5 mm', value: 5 },
  { label: '8 mm', value: 8 },
];
const PEG_DEPTH: Record<number, number> = { 4: 6, 5: 8, 8: 12 };
const DIRECTIONS: { axis: Axis; add: string; label: string }[] = [
  { axis: 2, add: 'Height', label: 'Across the height' },
  { axis: 0, add: 'Width', label: 'Across the width' },
  { axis: 1, add: 'Depth', label: 'Across the depth' },
];
const MAX_PIECES = 64;

interface CutChoice {
  id: number;
  axis: Axis;
  /** Position along the model, 0 to 100 */
  percent: number;
}

interface Finished extends SplitResult {
  sizes: number[][];
  peg: PegOptions | null;
}

let nextCut = 1;

function fitCuts(size: number[], bed: number[]): CutChoice[] {
  return planCuts([0, 0, 0], size, bed).map(({ axis, at }) => ({
    id: nextCut++,
    axis,
    percent: (at / size[axis]) * 100,
  }));
}

function countPieces(cuts: { axis: Axis }[]): number {
  return [0, 1, 2].reduce((total, axis) => total * (cuts.filter((cut) => cut.axis === axis).length + 1), 1);
}

/** The middle of the longest stretch that has no cut yet */
function nextPosition(cuts: CutChoice[], axis: Axis): number {
  const stops = [0, ...cuts.filter((cut) => cut.axis === axis).map((cut) => cut.percent), 100].sort((a, b) => a - b);
  let best = 1;
  for (let i = 2; i < stops.length; i++) if (stops[i] - stops[i - 1] > stops[best] - stops[best - 1]) best = i;
  return (stops[best] + stops[best - 1]) / 2;
}

export default function SplitterClient() {
  const router = useRouter();
  const tool = useMeshTool();
  const { loaded, busy } = tool;
  const [unit, setUnit] = useState(1);
  const [resize, setResize] = useState(100);
  const [printer, setPrinter] = useState(PRINTERS[0].name);
  const [custom, setCustom] = useState<[number, number, number]>([256, 256, 256]);
  const [cuts, setCuts] = useState<CutChoice[]>([]);
  const [pegSize, setPegSize] = useState(5);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [spread, setSpread] = useState(0.5);

  const bedFor = (name: string, other: [number, number, number]) =>
    PRINTERS.find((option) => option.name === name)?.bed ?? other;
  const bed = bedFor(printer, custom);

  const mmPerUnit = unit * (resize / 100);
  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * mmPerUnit) : [1, 1, 1]), [stats, mmPerUnit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * mmPerUnit) : [0, 0, 0]), [stats, mmPerUnit]);
  const planes = useMemo<CutPlane[]>(
    () => cuts.map(({ axis, percent }) => ({ axis, at: min[axis] + (size[axis] * percent) / 100 })),
    [cuts, min, size]
  );
  const parts = useMemo(
    () => finished?.parts ?? (loaded ? [loaded.model.positions] : []),
    [finished, loaded]
  );
  const noPlanes = useMemo<CutPlane[]>(() => [], []);
  const bedShown = useMemo<[number, number]>(() => [bed[0], bed[1]], [bed]);

  const pieces = countPieces(cuts);
  const fits = size.every((side, axis) => side <= bed[axis]);

  /** Any change to the settings makes an earlier result out of date */
  const change = (next: { unit?: number; resize?: number; printer?: string; custom?: [number, number, number]; file?: LoadedModel }) => {
    setFinished(null);
    if (next.unit !== undefined) setUnit(next.unit);
    if (next.resize !== undefined) setResize(next.resize);
    if (next.printer !== undefined) setPrinter(next.printer);
    if (next.custom !== undefined) setCustom(next.custom);
    const model = (next.file ?? loaded)?.model;
    if (!model) return;
    const scale = (next.unit ?? unit) * ((next.resize ?? resize) / 100);
    const nextSize = model.stats.size.map((side) => side * scale);
    const nextBed = bedFor(next.printer ?? printer, next.custom ?? custom);
    // A wrong unit can ask for thousands of pieces. Leave those to the note below.
    const needed = planCuts([0, 0, 0], nextSize, nextBed);
    setCuts(countPieces(needed) > MAX_PIECES ? [] : fitCuts(nextSize, nextBed));
  };

  const editCuts = (edit: (current: CutChoice[]) => CutChoice[]) => {
    setFinished(null);
    setCuts(edit);
  };

  const split = async () => {
    if (!loaded) return;
    const peg = pegSize ? { diameter: pegSize, depth: PEG_DEPTH[pegSize] } : null;
    // Two cuts in the same place would leave a paper-thin slice
    const apart = planes.filter(
      (plane, i) => !planes.slice(0, i).some((other) => other.axis === plane.axis && Math.abs(other.at - plane.at) < 1)
    );
    const result = await tool.run<SplitResult>(
      { kind: 'split', positions: loaded.model.positions, mmPerUnit, planes: apart, peg },
      'Cutting your model…'
    );
    if (!result) return;
    setFinished({ ...result, peg, sizes: result.parts.map((part) => sizeOf(part).size) });
    trackEvent('tool_used', { tool: 'stl-splitter', parts: result.parts.length });
  };

  const partName = (index: number) => `${loaded?.name} part ${String(index + 1).padStart(2, '0')}.stl`;

  const download = async () => {
    if (!finished || !loaded) return;
    const models = finished.parts.map((positions, index) => ({ name: partName(index), positions }));
    if (finished.peg && finished.pegs > 0) {
      models.push({ name: `Pegs, print ${finished.pegs}.stl`, positions: makePegs(finished.pegs, finished.peg) });
    }
    const notes = [
      `${loaded.name}: ${finished.parts.length} parts`,
      '',
      'All sizes are in millimetres.',
      ...finished.sizes.map((sides, index) => `${partName(index)}: ${formatSize(sides)}`),
      '',
      finished.pegs > 0
        ? 'Print each part with its flat cut face on the bed where you can. Test one peg in one hole first, then glue the pegs and the cut faces.'
        : 'Print each part with its flat cut face on the bed where you can, then glue the cut faces together.',
      '',
      `Made with the free STL Splitter by LAYER XYZ, a 3D printing studio in Coimbatore: ${STUDIO_INFO.siteUrl}/tools/stl-splitter`,
    ].join('\r\n');
    const zip = await tool.run<Uint8Array<ArrayBuffer>>({ kind: 'zip', models, notes }, 'Preparing your download…');
    if (!zip) return;
    saveFile(zip, `${loaded.name} split.zip`, 'application/zip');
    trackEvent('tool_download', { tool: 'stl-splitter' });
  };

  const priceIt = () => {
    if (!finished) return;
    const files = finished.parts.map((part, index) => new File([writeStl(part)], partName(index)));
    if (finished.peg && finished.pegs > 0) {
      files.push(new File([writeStl(makePegs(finished.pegs, finished.peg))], `${loaded?.name} pegs.stl`));
    }
    sendModels(files);
    trackEvent('tool_to_quote', { tool: 'stl-splitter' });
    router.push('/instant-quote');
  };

  const tooBig = finished?.sizes.filter((sides) => sides.some((side, axis) => side > bed[axis] + 0.01)).length ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your model" className="min-w-0">
        <ToolStage
          fileName={loaded?.fileName ?? null}
          busy={busy}
          error={tool.error}
          onFiles={async ([file]) => {
            const next = await tool.load(file);
            if (!next) return;
            change({ file: next, unit: 1, resize: 100 });
          }}
          caption={`${formatSize(size)}, shown on a ${bed[0]} × ${bed[1]} mm bed. Drag to turn.`}
        >
          <PartsViewer
            parts={parts}
            mmPerUnit={finished ? 1 : mmPerUnit}
            min={min}
            size={size}
            bed={bedShown}
            planes={finished ? noPlanes : planes}
            spread={finished ? spread : 0}
            label={finished ? `${loaded?.fileName} in ${parts.length} parts` : `3D preview of ${loaded?.fileName}`}
          />
        </ToolStage>

        {finished && (
          <div className="mt-4 rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5">
            <Slider
              label="Move parts apart"
              value={spread}
              min={0}
              max={1}
              step={0.02}
              shown={`${Math.round(spread * 100)}%`}
              onChange={setSpread}
            />
            <ul className="mt-3 grid sm:grid-cols-2 gap-x-6 text-sm tabular-nums">
              {finished.sizes.map((sides, index) => (
                <li key={index} className="flex justify-between gap-3 py-1.5 border-t border-[#E8DCCB]">
                  <span>Part {index + 1}</span>
                  <span className="text-[#5A564E]">{formatSize(sides)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-label="Split settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What you get</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>Parts sized for your printer, with every cut face closed</li>
              <li>Matching peg holes, and loose pegs to print, so the parts line up</li>
              <li>A ZIP with one STL for each part</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Your model stays on your device. It is not uploaded to us.
            </p>
          </>
        ) : (
          <fieldset disabled={busy !== null} className="min-w-0 space-y-6">
            <legend className="sr-only">Split settings</legend>
            <div>
              <label htmlFor="printer" className="block text-sm font-semibold mb-2">
                Your printer
              </label>
              <select
                id="printer"
                value={printer}
                onChange={(event) => change({ printer: event.target.value })}
                className="w-full px-4 py-2.5 bg-white rounded-xl border border-[#D4C5B0] text-base focus:outline-none focus:ring-2 focus:ring-[#242321]"
              >
                {PRINTERS.map(({ name }) => (
                  <option key={name}>{name}</option>
                ))}
                <option>{OTHER}</option>
              </select>
              {printer === OTHER && (
                <div className="grid grid-cols-3 gap-3 mt-3">
                  {['Width (mm)', 'Depth (mm)', 'Height (mm)'].map((label, axis) => (
                    <NumberField
                      key={label}
                      label={label}
                      value={custom[axis]}
                      min={50}
                      max={2000}
                      onChange={(value) =>
                        change({ custom: custom.map((old, i) => (i === axis ? value : old)) as [number, number, number] })
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            <div key={loaded.fileName} className="grid grid-cols-[1.6fr_1fr] gap-4 items-start">
              {loaded.model.hasOwnUnits ? (
                <p className="text-sm text-[#5A564E] self-center">Your file says its own units.</p>
              ) : (
                <ChoiceRow legend="File was drawn in" options={UNITS} value={unit} onChange={(value) => change({ unit: value })} />
              )}
              <NumberField label="Size (%)" value={resize} min={1} max={5000} onChange={(value) => change({ resize: value })} />
            </div>

            <div>
              <h2 className="text-sm font-semibold mb-2">Cuts</h2>
              {cuts.length === 0 && (
                <p className="text-sm text-[#5A564E]">
                  {fits
                    ? 'This model already fits your printer. Add a cut if you still want to split it.'
                    : `This would need more than ${MAX_PIECES} parts. Check the size and what the file was drawn in, or add your own cuts.`}
                </p>
              )}
              <ul className="space-y-1">
                {cuts.map((cut) => (
                  <li key={cut.id} className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <Slider
                        label={DIRECTIONS.find(({ axis }) => axis === cut.axis)!.label}
                        value={cut.percent}
                        min={1}
                        max={99}
                        step={0.5}
                        shown={`at ${Math.round((size[cut.axis] * cut.percent) / 100)} mm`}
                        onChange={(percent) =>
                          editCuts((current) => current.map((other) => (other.id === cut.id ? { ...other, percent } : other)))
                        }
                      />
                    </div>
                    <button
                      type="button"
                      aria-label="Remove this cut"
                      onClick={() => editCuts((current) => current.filter(({ id }) => id !== cut.id))}
                      className="p-2 text-[#6F6B63] hover:text-[#242321] rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="text-sm text-[#5A564E] mr-1">Add a cut across:</span>
                {DIRECTIONS.map(({ axis, add }) => (
                  <button
                    key={add}
                    type="button"
                    disabled={cuts.length >= 12}
                    onClick={() => editCuts((current) => [...current, { id: nextCut++, axis, percent: nextPosition(current, axis) }])}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#D4C5B0] bg-white text-sm hover:border-[#242321] disabled:opacity-50"
                  >
                    <Plus size={14} aria-hidden="true" />
                    {add}
                  </button>
                ))}
              </div>
            </div>

            <ChoiceRow
              legend="Pegs to line up the parts"
              options={PEGS}
              value={pegSize}
              onChange={(value) => {
                setFinished(null);
                setPegSize(value);
              }}
              hint={
                pegSize ? 'Holes are made 0.3 mm wider than the pegs so they slide in.' : 'The cut faces are left flat.'
              }
            />

            <Notes
              items={[
                loaded.model.stats.hasGaps &&
                  'This model has holes in its surface, so check the parts in your slicer before printing.',
                pieces > MAX_PIECES && `That is ${pieces} parts. Use ${MAX_PIECES} or fewer.`,
                tooBig > 0 && `${tooBig === 1 ? 'One part is' : `${tooBig} parts are`} still larger than your printer. Move or add a cut.`,
                finished !== null &&
                  finished.facesWithoutPegs > 0 &&
                  `${finished.facesWithoutPegs === 1 ? 'One cut face was' : `${finished.facesWithoutPegs} cut faces were`} too small for a peg. Glue ${finished.facesWithoutPegs === 1 ? 'it' : 'those'} by eye.`,
              ]}
            />

            {finished ? (
              <div className="pt-6 border-t border-[#E8DCCB]">
                <p aria-live="polite" className="text-2xl font-semibold tracking-tight mb-4">
                  {finished.parts.length} parts{finished.pegs > 0 && `, ${finished.pegs} pegs`}
                </p>
                <button
                  type="button"
                  onClick={() => void download()}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
                >
                  <Download size={18} aria-hidden="true" />
                  Download parts (ZIP)
                </button>
                <button
                  type="button"
                  onClick={priceIt}
                  className="mt-3 w-full px-6 py-4 rounded-full border border-[#242321] font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors"
                >
                  See the price to have us print it
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void split()}
                disabled={cuts.length === 0 || pieces > MAX_PIECES}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors disabled:opacity-40"
              >
                <Scissors size={18} aria-hidden="true" />
                {cuts.length === 0 ? 'Add a cut to split' : `Split into ${pieces} parts`}
              </button>
            )}
          </fieldset>
        )}
      </section>
    </div>
  );
}
