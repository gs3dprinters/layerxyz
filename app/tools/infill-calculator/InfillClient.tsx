'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Notes, Slider, ToolStage } from '@/components/tools/ToolStage';
import { formatSize, useMeshTool } from '@/components/tools/useMeshTool';
import { ChoiceRow, DecimalField, NumberField } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { INSTANT_QUOTE } from '@/lib/config';
import { gramsPerMetre, money } from '@/lib/filament';
import { sendModels } from '@/lib/model-handoff';
import { getPrintPrice, type MaterialName } from '@/lib/print-price';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const MATERIALS = Object.keys(INSTANT_QUOTE.materials) as MaterialName[];
const STEPS = [5, 10, 15, 20, 30, 40, 50, 75, 100];
const USES = INSTANT_QUOTE.infillOptions.slice(0, 3).map(({ value, use }) => ({ value, use }));
const CURRENCIES = ['₹', '$', '€', '£'].map((value) => ({ label: value, value }));
const BED: [number, number] = [INSTANT_QUOTE.buildVolumeMm, INSTANT_QUOTE.buildVolumeMm];

const show = (value: number, places = value < 1000 ? 1 : 0) =>
  value.toLocaleString(undefined, { maximumFractionDigits: places });

export default function InfillClient() {
  const router = useRouter();
  const tool = useMeshTool();
  const { loaded } = tool;
  const [file, setFile] = useState<File | null>(null);
  const [unit, setUnit] = useState(1);
  const [resize, setResize] = useState(100);
  const [material, setMaterial] = useState<MaterialName>(MATERIALS[0]);
  const [infill, setInfill] = useState(15);
  const [spoolPrice, setSpoolPrice] = useState<number | null>(null);
  const [currency, setCurrency] = useState('₹');

  const mmPerUnit = unit * (resize / 100);
  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * mmPerUnit) : [1, 1, 1]), [stats, mmPerUnit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * mmPerUnit) : [0, 0, 0]), [stats, mmPerUnit]);
  const parts = useMemo(() => (loaded ? [loaded.model.positions] : []), [loaded]);

  const perMetre = gramsPerMetre(INSTANT_QUOTE.materials[material].density, 1.75);
  const at = (percent: number) => {
    const { modelGrams, supportGrams, gramsEach } = getPrintPrice(stats!, {
      material,
      infill: percent,
      mmPerUnit,
      quantity: 1,
    });
    return {
      percent,
      modelGrams,
      supportGrams,
      grams: gramsEach,
      metres: gramsEach / perMetre,
      cost: spoolPrice === null ? null : (gramsEach / 1000) * spoolPrice,
    };
  };
  const now = stats ? at(infill) : null;
  const solid = stats ? at(100) : null;
  const rows = stats ? [...new Set([...STEPS, infill])].sort((a, b) => a - b).map(at) : [];

  // We print at set infills, so the price page opens on the nearest one that is at least as full
  const offered = INSTANT_QUOTE.infillOptions.find(({ value }) => value >= infill)!.value;

  const priceIt = () => {
    if (!file) return;
    sendModels([file], { unitMm: unit, resize, material, infill: offered });
    trackEvent('tool_to_quote', { tool: 'infill-calculator' });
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
            if (!(await tool.load(next))) return;
            setFile(next);
            setUnit(1);
            setResize(100);
            trackEvent('tool_used', { tool: 'infill-calculator' });
          }}
          caption={`${formatSize(size)}. Drag to turn, scroll or pinch to zoom.`}
        >
          <PartsViewer
            parts={parts}
            mmPerUnit={mmPerUnit}
            min={min}
            size={size}
            bed={BED}
            freeCamera
            label={`3D preview of ${loaded?.fileName}`}
          />
        </ToolStage>

        {stats && now && solid && (
          <div className="mt-4 rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5">
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">Weight, filament and cost at each infill</caption>
              <thead>
                <tr className="text-left text-[#5A564E]">
                  <th scope="col" className="pb-2 font-medium">Infill</th>
                  <th scope="col" className="pb-2 font-medium w-1/3">
                    <span className="sr-only">Share of the solid weight</span>
                  </th>
                  <th scope="col" className="pb-2 font-medium text-right">Weight</th>
                  <th scope="col" className="pb-2 font-medium text-right">Length</th>
                  {spoolPrice !== null && <th scope="col" className="pb-2 font-medium text-right">Cost</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.percent}
                    className={`border-t border-[#E8DCCB] ${row.percent === infill ? 'font-semibold' : ''}`}
                  >
                    <th scope="row" className="py-1 text-left font-[inherit]">
                      <button
                        type="button"
                        aria-pressed={row.percent === infill}
                        onClick={() => setInfill(row.percent)}
                        className="py-1.5 pr-3 underline-offset-4 hover:underline"
                      >
                        {row.percent}%
                      </button>
                    </th>
                    <td className="pr-3">
                      <span
                        aria-hidden="true"
                        className={`block h-2 rounded-full ${row.percent === infill ? 'bg-[#242321]' : 'bg-[#C8B89F]'}`}
                        style={{ width: `${solid.grams > 0 ? (row.grams / solid.grams) * 100 : 0}%` }}
                      />
                    </td>
                    <td className="text-right whitespace-nowrap">{show(row.grams)} g</td>
                    <td className="text-right whitespace-nowrap pl-3">{show(row.metres)} m</td>
                    {row.cost !== null && (
                      <td className="text-right whitespace-nowrap pl-3">
                        {money(row.cost, currency)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-label="Infill settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded || !stats || !now || !solid ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What you get</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>Your model’s weight and filament at every infill, side by side</li>
              <li>A starting point for display pieces, everyday parts and parts under load</li>
              <li>What it costs, if you add the price of your filament</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Infill only fills the space inside the walls, so the effect depends on the shape. That’s why this works from
              your own model. It stays on your device.
            </p>
          </>
        ) : (
          <div className="space-y-6">
            <div aria-live="polite">
              <p className="text-4xl font-semibold tracking-tight tabular-nums">{show(now.grams)} g</p>
              <p className="mt-1 text-sm text-[#5A564E] tabular-nums">
                at {infill}% infill, {show(now.metres)} m of 1.75 mm filament
                {now.cost !== null && `, ${money(now.cost, currency)}`}
              </p>
              {now.supportGrams > 0 && (
                <p className="mt-1 text-sm text-[#5A564E] tabular-nums">
                  {show(now.supportGrams)} g of this is supports.
                </p>
              )}
              {infill < 100 && solid.grams > now.grams && (
                <p className="mt-1 text-sm text-[#5A564E] tabular-nums">
                  {show(solid.grams - now.grams)} g lighter than printing it solid.
                </p>
              )}
            </div>
            <Slider label="Infill" value={infill} min={5} max={100} step={5} shown={`${infill}%`} onChange={setInfill} />
            <div>
              <h2 className="text-sm font-semibold mb-2">What is it for?</h2>
              <ul className="space-y-2">
                {USES.map(({ value, use }) => (
                  <li key={value}>
                    <button
                      type="button"
                      aria-pressed={infill === value}
                      onClick={() => setInfill(value)}
                      className={`w-full flex justify-between gap-4 text-left text-sm px-4 py-2.5 rounded-xl border transition-colors ${
                        infill === value
                          ? 'bg-[#242321] border-[#242321] text-[#F5F0E8]'
                          : 'bg-white border-[#D4C5B0] hover:border-[#242321]'
                      }`}
                    >
                      <span>{use}</span>
                      <span className="tabular-nums">{value}%</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <ChoiceRow
              legend="Material"
              options={MATERIALS.map((name) => ({ label: name, value: name }))}
              value={material}
              onChange={setMaterial}
            />
            <div key={loaded.fileName} className="grid grid-cols-[1.6fr_1fr] gap-4 items-start">
              {loaded.model.hasOwnUnits ? (
                <p className="text-sm text-[#5A564E] self-center">Your file says its own units.</p>
              ) : (
                <ChoiceRow legend="File was drawn in" options={UNITS} value={unit} onChange={setUnit} />
              )}
              <NumberField label="Size (%)" value={resize} min={1} max={5000} onChange={setResize} />
            </div>
            <div className="grid grid-cols-[1fr_1.2fr] gap-4 items-start">
              <DecimalField
                label="Price per kg"
                value={spoolPrice}
                max={10000000}
                unit={currency}
                hint="Optional"
                onChange={setSpoolPrice}
              />
              <ChoiceRow legend="Currency" options={CURRENCIES} value={currency} onChange={setCurrency} />
            </div>
            <Notes
              items={[
                stats.hasGaps && 'This model has holes in its surface, so the weight may be off. Repair it in your slicer.',
                size.some((side) => side > INSTANT_QUOTE.buildVolumeMm) &&
                  `This is larger than a ${INSTANT_QUOTE.buildVolumeMm} mm print bed. Split it, or make it smaller.`,
              ]}
            />
            <p className="text-sm text-[#6F6B63]">
              An estimate for 0.20 mm layers, 2 walls and tree supports. Your slicer gives the final weight.
            </p>
            <div>
              <button
                type="button"
                onClick={priceIt}
                className="w-full px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
              >
                See the price to have us print it
              </button>
              {offered !== infill && (
                <p className="mt-2 text-sm text-[#6F6B63] text-center">Opens at {offered}% infill, the next one up that we offer.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
