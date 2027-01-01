'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { ViewSide } from '@/components/3d/PartsViewer';
import { Notes, Slider, ToolStage } from '@/components/tools/ToolStage';
import { formatSize, useMeshTool } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { PRICEABLE_FORMATS } from '@/lib/model-analysis';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const SIDES: { side: ViewSide; label: string }[] = [
  { side: 'corner', label: 'Corner' },
  { side: 'front', label: 'Front' },
  { side: 'back', label: 'Back' },
  { side: 'left', label: 'Left' },
  { side: 'right', label: 'Right' },
  { side: 'top', label: 'Top' },
  { side: 'bottom', label: 'Bottom' },
];
const BED: [number, number] = [256, 256];
/** Drawing the edges of more than this stalls most phones */
const MAX_EDGES = 600_000;

export default function ViewerClient() {
  const router = useRouter();
  const tool = useMeshTool(PRICEABLE_FORMATS, true);
  const { loaded } = tool;
  const [file, setFile] = useState<File | null>(null);
  const [unit, setUnit] = useState(1);
  const [view, setView] = useState<{ side: ViewSide }>({ side: 'corner' });
  const [edges, setEdges] = useState(false);
  const [section, setSection] = useState(0);

  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * unit) : [1, 1, 1]), [stats, unit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * unit) : [0, 0, 0]), [stats, unit]);
  const parts = useMemo(() => (loaded ? [loaded.model.positions] : []), [loaded]);

  const volume = stats ? (stats.volume * unit ** 3) / 1000 : 0;
  const area = stats ? (stats.area * unit ** 2) / 100 : 0;
  const number = (value: number) =>
    value.toLocaleString(undefined, { maximumFractionDigits: value < 10 ? 2 : value < 100 ? 1 : 0 });
  const tooManyEdges = stats !== undefined && stats.triangles > MAX_EDGES;

  const priceIt = () => {
    if (!file) return;
    sendModels([file]);
    trackEvent('tool_to_quote', { tool: 'stl-viewer' });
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
            setSection(0);
            setEdges(false);
            setView({ side: 'corner' });
            trackEvent('tool_used', { tool: 'stl-viewer' });
          }}
          caption={`${formatSize(size)}. Drag to turn, scroll or pinch to zoom.`}
        >
          <PartsViewer
            parts={parts}
            mmPerUnit={unit}
            min={min}
            size={size}
            bed={BED}
            section={section > 0 ? section : null}
            wireframe={edges}
            view={view}
            freeCamera
            label={`3D view of ${loaded?.fileName}`}
          />
        </ToolStage>
        {loaded && (
          <div role="group" aria-label="Look from" className="mt-3 flex flex-wrap gap-2">
            {SIDES.map(({ side, label }) => (
              <button
                key={side}
                type="button"
                aria-pressed={view.side === side}
                onClick={() => setView({ side })}
                className={`px-3.5 py-2 rounded-full border text-sm transition-colors ${
                  view.side === side
                    ? 'bg-[#242321] border-[#242321] text-[#F5F0E8]'
                    : 'bg-white border-[#D4C5B0] hover:border-[#242321]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Model details" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded || !stats ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What you can see</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>Your model from every side, and cut open to show the inside</li>
              <li>Its size, volume, surface area and triangle count</li>
              <li>Whether the surface has holes that could spoil a print</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Your model stays on your device. It is not uploaded to us.
            </p>
          </>
        ) : (
          <div className="space-y-6">
            <dl className="text-sm tabular-nums divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
              {[
                ['Width', `${number(size[0])} mm`],
                ['Depth', `${number(size[1])} mm`],
                ['Height', `${number(size[2])} mm`],
                ['Volume', `${number(volume)} cm³`],
                ['Surface area', `${number(area)} cm²`],
                ['Triangles', stats.triangles.toLocaleString()],
                ['Surface', stats.hasGaps ? 'Has holes' : 'Closed'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#5A564E]">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {!loaded.model.hasOwnUnits && (
              <ChoiceRow legend="File was drawn in" options={UNITS} value={unit} onChange={setUnit} />
            )}
            <Slider
              label="Cut open"
              value={section}
              min={0}
              max={0.98}
              step={0.02}
              shown={section > 0 ? `${Math.round(section * 100)}%` : 'Whole model'}
              onChange={setSection}
            />
            <label className={`flex items-center gap-3 text-sm ${tooManyEdges ? 'opacity-50' : 'cursor-pointer'}`}>
              <input
                type="checkbox"
                checked={edges}
                disabled={tooManyEdges}
                onChange={(event) => setEdges(event.target.checked)}
                className="w-5 h-5 accent-[#242321]"
              />
              <span className="font-semibold">{tooManyEdges ? 'Too many triangles to show' : 'Show triangles'}</span>
            </label>
            <Notes
              items={[
                stats.volume === 0 && 'This model is a surface with no thickness, so it can’t be printed as it is.',
                stats.volume > 0 && stats.hasGaps && 'This model has holes in its surface. Repair it in your slicer before printing.',
              ]}
            />
            <button
              type="button"
              onClick={priceIt}
              disabled={stats.volume === 0}
              className="w-full disabled:opacity-40 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
            >
              See the price to have us print it
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
