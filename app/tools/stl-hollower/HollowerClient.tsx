'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Box, Download } from 'lucide-react';
import { Notes, Slider, ToolStage } from '@/components/tools/ToolStage';
import { formatSize, saveFile, useMeshTool } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { writeStl, type HollowResult } from '@/lib/mesh-tools';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const HOLES = [
  { label: 'None', value: 0 },
  { label: '1', value: 1 },
  { label: '2', value: 2 },
];
const HOLE_SIZES = [3, 4, 6, 8].map((value) => ({ label: `${value} mm`, value }));
const BED: [number, number] = [256, 256];

const volumeLabel = (cubicMm: number) => {
  const ml = cubicMm / 1000;
  return `${ml < 10 ? ml.toFixed(1) : Math.round(ml).toLocaleString('en-IN')} ml`;
};

/** 2 mm suits small models. Large ones need more to stay stiff. */
const wallFor = (longestMm: number) => Math.min(10, Math.max(2, Math.round(longestMm / 50) / 2));

export default function HollowerClient() {
  const router = useRouter();
  const tool = useMeshTool();
  const { loaded, busy } = tool;
  const [unit, setUnit] = useState(1);
  const [wall, setWall] = useState(2);
  const [holes, setHoles] = useState(2);
  const [holeDiameter, setHoleDiameter] = useState(4);
  const [finished, setFinished] = useState<HollowResult | null>(null);
  const [section, setSection] = useState(0.5);

  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * unit) : [1, 1, 1]), [stats, unit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * unit) : [0, 0, 0]), [stats, unit]);
  const parts = useMemo(
    () => (finished ? [finished.positions] : loaded ? [loaded.model.positions] : []),
    [finished, loaded]
  );

  /** Any change to the settings makes an earlier result out of date */
  const set = <T,>(setter: (value: T) => void) => (value: T) => {
    setFinished(null);
    setter(value);
  };

  const changeUnit = (value: number) => {
    set(setUnit)(value);
    if (stats) setWall(wallFor(Math.max(...stats.size) * value));
  };

  const hollow = async () => {
    if (!loaded) return;
    const result = await tool.run<HollowResult>(
      { kind: 'hollow', positions: loaded.model.positions, mmPerUnit: unit, options: { wall, holes, holeDiameter } },
      'Hollowing your model…'
    );
    if (!result) return;
    setFinished(result);
    setSection(0.5);
    trackEvent('tool_used', { tool: 'stl-hollower' });
  };

  const fileName = `${loaded?.name} hollow.stl`;
  const download = () => {
    if (!finished) return;
    saveFile(writeStl(finished.positions), fileName, 'model/stl');
    trackEvent('tool_download', { tool: 'stl-hollower' });
  };
  const priceIt = () => {
    if (!finished) return;
    sendModels([new File([writeStl(finished.positions)], fileName)]);
    trackEvent('tool_to_quote', { tool: 'stl-hollower' });
    router.push('/instant-quote');
  };

  const before = stats ? stats.volume * unit ** 3 : 0;
  const after = finished ? Math.max(0, before - finished.removed) : 0;
  const saved = before > 0 ? Math.round((1 - after / before) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your model" className="min-w-0">
        <ToolStage
          fileName={loaded?.fileName ?? null}
          busy={busy}
          error={tool.error}
          onFile={async (file) => {
            const next = await tool.load(file);
            if (!next) return;
            setFinished(null);
            setUnit(1);
            setWall(wallFor(Math.max(...next.model.stats.size)));
          }}
          caption={finished ? 'Cut open to show the wall. Your file is whole.' : `${formatSize(size)}. Drag to turn.`}
        >
          <PartsViewer
            parts={parts}
            mmPerUnit={finished ? 1 : unit}
            min={min}
            size={size}
            bed={BED}
            section={finished && section > 0 ? section : null}
            label={finished ? `${loaded?.fileName}, hollowed and cut open` : `3D preview of ${loaded?.fileName}`}
          />
        </ToolStage>
        {finished && (
          <div className="mt-4 rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5">
            <Slider
              label="Look inside"
              value={section}
              min={0}
              max={0.98}
              step={0.02}
              shown={section > 0 ? `${Math.round(section * 100)}%` : 'Whole model'}
              onChange={setSection}
            />
          </div>
        )}
      </section>

      <section aria-label="Hollow settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What you get</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>An even wall, with the outside of your model kept as it is</li>
              <li>Drain holes through the base, so liquid resin can run out</li>
              <li>A look inside before you download</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Your model stays on your device. It is not uploaded to us.
            </p>
          </>
        ) : (
          <fieldset disabled={busy !== null} className="min-w-0 space-y-6">
            <legend className="sr-only">Hollow settings</legend>
            {!loaded.model.hasOwnUnits && (
              <ChoiceRow legend="File was drawn in" options={UNITS} value={unit} onChange={changeUnit} />
            )}
            <Slider
              label="Wall thickness"
              value={wall}
              min={1}
              max={10}
              step={0.5}
              shown={`about ${wall} mm`}
              onChange={set(setWall)}
            />
            <ChoiceRow
              legend="Drain holes in the base"
              options={HOLES}
              value={holes}
              onChange={set(setHoles)}
              hint={
                holes === 0
                  ? 'Only for filament printing. Resin would be trapped inside.'
                  : 'Needed for resin printing. Two holes let air in as resin runs out.'
              }
            />
            {holes > 0 && (
              <ChoiceRow legend="Hole size" options={HOLE_SIZES} value={holeDiameter} onChange={set(setHoleDiameter)} />
            )}

            <Notes
              items={[
                loaded.model.stats.hasGaps &&
                  'This model has holes in its surface, so check the result in your slicer before printing.',
                finished !== null &&
                  finished.holes < holes &&
                  'There was only room for one hole in the base.',
                finished !== null &&
                  finished.trimmed >= 0.2 &&
                  `The base was not flat, so ${finished.trimmed} mm was trimmed off it to make the hole.`,
                finished !== null &&
                  finished.keptSolid > before * 0.005 &&
                  'This model is made of solid pieces that overlap. It stays solid where they do. Join the pieces first to hollow it fully.',
              ]}
            />

            {finished ? (
              <div className="pt-6 border-t border-[#E8DCCB]">
                <div aria-live="polite">
                  <p className="text-2xl font-semibold tracking-tight">{saved}% less material</p>
                  <p className="mt-1 mb-4 text-sm text-[#5A564E] tabular-nums">
                    {volumeLabel(before)} solid, {volumeLabel(after)} hollow
                  </p>
                </div>
                <button
                  type="button"
                  onClick={download}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
                >
                  <Download size={18} aria-hidden="true" />
                  Download hollow STL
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
                onClick={() => void hollow()}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
              >
                <Box size={18} aria-hidden="true" />
                Hollow my model
              </button>
            )}
          </fieldset>
        )}
      </section>
    </div>
  );
}
