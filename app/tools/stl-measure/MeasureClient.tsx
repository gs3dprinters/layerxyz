'use client';

import { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { ViewSide } from '@/components/3d/PartsViewer';
import { Download } from 'lucide-react';
import { SideButtons, ToolStage } from '@/components/tools/ToolStage';
import { formatSize, saveFile, useMeshTool } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { angleAt, circleWidth, distance, type Point } from '@/lib/measure';
import { writeStl } from '@/lib/mesh-tools';
import { PRICEABLE_FORMATS } from '@/lib/model-analysis';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
type Mode = 'distance' | 'circle' | 'angle';
const MODES: { label: string; value: Mode }[] = [
  { label: 'Distance', value: 'distance' },
  { label: 'Hole', value: 'circle' },
  { label: 'Angle', value: 'angle' },
];
const HELP: Record<Mode, string[]> = {
  distance: ['Pick the first point on the model.', 'Pick the second point.'],
  circle: ['Look straight at the hole with the buttons below the model, then pick a point on its edge.', 'Pick a second point on the same edge.', 'Pick a third point on the same edge.'],
  angle: ['Pick a point on the first side.', 'Pick the corner.', 'Pick a point on the other side.'],
};
const BED: [number, number] = [256, 256];
const mm = (value: number) => `${value.toFixed(value < 100 ? 2 : 1)} mm`;

export default function MeasureClient() {
  const router = useRouter();
  const tool = useMeshTool(PRICEABLE_FORMATS, true);
  const { loaded } = tool;
  const [unit, setUnit] = useState(1);
  /** Extra resizing from matching a measurement */
  const [scale, setScale] = useState(1);
  const [mode, setMode] = useState<Mode>('distance');
  const [points, setPoints] = useState<Point[]>([]);
  const [wanted, setWanted] = useState('');
  const [view, setView] = useState<{ side: ViewSide }>({ side: 'corner' });

  const mmPerUnit = unit * scale;
  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * mmPerUnit) : [1, 1, 1]), [stats, mmPerUnit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * mmPerUnit) : [0, 0, 0]), [stats, mmPerUnit]);
  const parts = useMemo(() => (loaded ? [loaded.model.positions] : []), [loaded]);

  const needed = HELP[mode].length;
  const isDone = points.length === needed;
  const pick = useCallback(
    (point: Point) => setPoints((current) => (current.length >= needed ? [point] : [...current, point])),
    [needed]
  );

  const length = !isDone
    ? null
    : mode === 'distance'
    ? distance(points[0], points[1])
    : mode === 'circle'
    ? circleWidth(points[0], points[1], points[2])
    : null;
  const angle = isDone && mode === 'angle' ? angleAt(points[0], points[1], points[2]) : null;

  const target = Number(wanted.replace(',', '.'));
  const canResize = length !== null && length > 0 && target > 0 && Number.isFinite(target);

  const resize = () => {
    if (!canResize || length === null) return;
    const factor = target / length;
    setScale(scale * factor);
    setPoints((current) => current.map((point) => point.map((value) => value * factor) as Point));
    setWanted('');
    trackEvent('tool_used', { tool: 'stl-measure', action: 'resize' });
  };
  const change = (next: { unit?: number; scale?: number }) => {
    setUnit(next.unit ?? unit);
    setScale(next.scale ?? scale);
    setPoints([]);
  };

  const resized = () => writeStl(loaded!.model.positions.map((value) => value * mmPerUnit));
  const fileName = `${loaded?.name}${scale === 1 ? '' : ' resized'}.stl`;
  const download = () => {
    saveFile(resized(), fileName, 'model/stl');
    trackEvent('tool_download', { tool: 'stl-measure' });
  };
  const priceIt = () => {
    sendModels([new File([resized()], fileName)]);
    trackEvent('tool_to_quote', { tool: 'stl-measure' });
    router.push('/instant-quote');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your model" className="min-w-0">
        <ToolStage
          fileName={loaded?.fileName ?? null}
          busy={tool.busy}
          error={tool.error}
          onFiles={async ([file]) => {
            if (!(await tool.load(file))) return;
            change({ unit: 1, scale: 1 });
            setWanted('');
            setView({ side: 'corner' });
            trackEvent('tool_used', { tool: 'stl-measure' });
          }}
          caption={`${formatSize(size)}. Click or tap to measure, drag to turn, scroll or pinch to zoom.`}
        >
          <PartsViewer
            parts={parts}
            mmPerUnit={mmPerUnit}
            min={min}
            size={size}
            bed={BED}
            onPick={pick}
            dots={points}
            closeDots={mode === 'circle'}
            view={view}
            freeCamera
            label={`3D view of ${loaded?.fileName}. Pick two or three points to measure between them.`}
          />
        </ToolStage>
        {loaded && <SideButtons side={view.side} onPick={(side) => setView({ side })} />}
      </section>

      <section aria-label="Measurements" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded || !stats ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What you can measure</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>The distance between any two points</li>
              <li>The width of a hole or round edge, from three points on it</li>
              <li>The angle between two sides</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              You can then type the size a measurement should be, and resize the whole model to match. Your model stays on
              your device.
            </p>
          </>
        ) : (
          <div className="space-y-6">
            <ChoiceRow
              legend="Measure"
              options={MODES}
              value={mode}
              onChange={(value) => {
                setMode(value);
                setPoints([]);
              }}
            />
            <div className="rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5">
              <div aria-live="polite">
                {!isDone ? (
                  <p className="text-sm font-medium">{HELP[mode][points.length]}</p>
                ) : length !== null ? (
                  <>
                    <p className="text-3xl font-semibold tracking-tight tabular-nums">{mm(length)}</p>
                    <p className="mt-1 text-sm text-[#5A564E] tabular-nums">
                      {mode === 'circle'
                        ? 'across, from edge to edge'
                        : ['Width', 'Depth', 'Height']
                            .map((name, axis) => `${name} ${mm(Math.abs(points[0][axis] - points[1][axis]))}`)
                            .join(', ')}
                    </p>
                  </>
                ) : angle !== null ? (
                  <p className="text-3xl font-semibold tracking-tight tabular-nums">{angle.toFixed(1)}°</p>
                ) : (
                  <p className="text-sm font-medium">Those points are in a line. Pick three points spread round the edge.</p>
                )}
              </div>
              {points.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPoints([])}
                  className="mt-3 text-sm font-medium underline underline-offset-4"
                >
                  Start again
                </button>
              )}
            </div>

            {length !== null && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  resize();
                }}
              >
                <label htmlFor="wanted" className="block text-sm font-semibold mb-2">
                  Resize the model so this is (mm)
                </label>
                <div className="flex gap-2">
                  <input
                    id="wanted"
                    type="text"
                    inputMode="decimal"
                    value={wanted}
                    onChange={(event) => setWanted(event.target.value.replace(/[^\d.,]/g, '').slice(0, 8))}
                    className="flex-1 min-w-0 px-4 py-2.5 bg-white rounded-xl border border-[#D4C5B0] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#242321]"
                  />
                  <button
                    type="submit"
                    disabled={!canResize}
                    className="px-5 py-2.5 rounded-xl border border-[#242321] text-sm font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors disabled:opacity-40"
                  >
                    Resize
                  </button>
                </div>
              </form>
            )}

            <dl className="text-sm tabular-nums divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
              {['Width', 'Depth', 'Height'].map((name, axis) => (
                <div key={name} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#5A564E]">Whole model, {name.toLowerCase()}</dt>
                  <dd className="font-medium">{mm(size[axis])}</dd>
                </div>
              ))}
              {scale !== 1 && (
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-[#5A564E]">Resized to</dt>
                  <dd className="font-medium">
                    {(scale * 100).toFixed(1)}%{' '}
                    <button
                      type="button"
                      onClick={() => change({ scale: 1 })}
                      className="ml-2 underline underline-offset-4"
                    >
                      Undo
                    </button>
                  </dd>
                </div>
              )}
            </dl>
            {!loaded.model.hasOwnUnits && (
              <ChoiceRow
                legend="File was drawn in"
                options={UNITS}
                value={unit}
                onChange={(value) => change({ unit: value })}
              />
            )}
            <div>
              {scale !== 1 && (
                <button
                  type="button"
                  onClick={download}
                  className="mb-3 w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
                >
                  <Download size={18} aria-hidden="true" />
                  Download resized STL
                </button>
              )}
              <button
                type="button"
                onClick={priceIt}
                disabled={stats.volume === 0}
                className="w-full px-6 py-4 rounded-full border border-[#242321] font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors disabled:opacity-40"
              >
                See the price to have us print it
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
