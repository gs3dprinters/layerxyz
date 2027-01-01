'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Download, RefreshCw } from 'lucide-react';
import { Notes, ToolStage } from '@/components/tools/ToolStage';
import { formatBytes, formatSize, saveFile, useMeshTool } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { sendModels } from '@/lib/model-handoff';
import type { StepResult } from '@/lib/step-export';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const DETAIL = [
  { label: 'Light', value: 2000 },
  { label: 'Medium', value: 8000 },
  { label: 'Full', value: 30000 },
];
const BED: [number, number] = [256, 256];

type Finished = Omit<StepResult, 'step'> & { file: Blob };

export default function StepClient() {
  const router = useRouter();
  const tool = useMeshTool();
  const { loaded, busy } = tool;
  const [source, setSource] = useState<File | null>(null);
  const [unit, setUnit] = useState(1);
  const [maxFaces, setMaxFaces] = useState(8000);
  const [finished, setFinished] = useState<Finished | null>(null);

  const stats = loaded?.model.stats;
  const size = useMemo(() => (stats ? stats.size.map((side) => side * unit) : [1, 1, 1]), [stats, unit]);
  const min = useMemo(() => (stats ? stats.min.map((low) => low * unit) : [0, 0, 0]), [stats, unit]);
  const parts = useMemo(() => (loaded ? [loaded.model.positions] : []), [loaded]);

  /** Any change to the settings makes an earlier result out of date */
  const set = (setter: (value: number) => void) => (value: number) => {
    setFinished(null);
    setter(value);
  };

  const convert = async () => {
    if (!loaded) return;
    const result = await tool.run<Finished>(
      { kind: 'step', positions: loaded.model.positions, mmPerUnit: unit, name: loaded.name, maxFaces },
      'Building the solid…'
    );
    if (!result) return;
    setFinished(result);
    trackEvent('tool_used', { tool: 'stl-to-step', faces: result.faces });
  };
  const download = () => {
    if (!finished) return;
    saveFile(finished.file, `${loaded?.name}.step`, 'model/step');
    trackEvent('tool_download', { tool: 'stl-to-step' });
  };
  const priceIt = () => {
    if (!source) return;
    sendModels([source]);
    trackEvent('tool_to_quote', { tool: 'stl-to-step' });
    router.push('/instant-quote');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your model" className="min-w-0">
        <ToolStage
          fileName={loaded?.fileName ?? null}
          busy={busy}
          error={tool.error}
          onFiles={async ([file]) => {
            if (!(await tool.load(file))) return;
            setSource(file);
            setFinished(null);
            setUnit(1);
          }}
          caption={`${formatSize(size)}. Drag to turn, scroll or pinch to zoom.`}
        >
          <PartsViewer
            parts={parts}
            mmPerUnit={unit}
            min={min}
            size={size}
            bed={BED}
            freeCamera
            label={`3D preview of ${loaded?.fileName}`}
          />
        </ToolStage>
      </section>

      <section aria-label="Conversion settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What to expect</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>Flat sides become single clean faces that you can sketch on, cut and extrude</li>
              <li>Curves and round holes become many small flat faces, not true curves</li>
              <li>It works best for brackets, boxes and plates, and less well for statues</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Your model stays on your device. It is not uploaded to us.
            </p>
          </>
        ) : (
          <fieldset disabled={busy !== null} className="min-w-0 space-y-6">
            <legend className="sr-only">Conversion settings</legend>
            {!loaded.model.hasOwnUnits && (
              <ChoiceRow legend="File was drawn in" options={UNITS} value={unit} onChange={set(setUnit)} />
            )}
            <ChoiceRow
              legend="Most detail to keep"
              options={DETAIL}
              value={maxFaces}
              onChange={set(setMaxFaces)}
              hint={`Up to about ${maxFaces.toLocaleString()} faces. ${
                maxFaces >= 30000 ? 'Many CAD programs will be slow with this many.' : 'Simple models are not changed.'
              }`}
            />
            {finished && (
              <Notes
                items={[
                  finished.isOpen &&
                    'The model has holes in its surface, so it was saved as a surface and not a solid. Repair it first to get a solid.',
                  finished.simplified &&
                    finished.faces > maxFaces * 1.1 &&
                    'It has more faces than you asked for, because fewer would have spoiled the shape.',
                  finished.simplified &&
                    `The model had too many faces, so it was simplified. The surface moved by up to about ${Math.max(0.01, finished.shift).toFixed(2)} mm where we measured it.`,
                ]}
              />
            )}
            {finished ? (
              <div className="pt-6 border-t border-[#E8DCCB]">
                <div aria-live="polite">
                  <p className="text-2xl font-semibold tracking-tight">
                    {finished.isOpen
                      ? 'Surface model ready'
                      : finished.solids === 1
                      ? 'Solid ready'
                      : `${finished.solids} solids ready`}
                  </p>
                  <p className="mt-1 mb-4 text-sm text-[#5A564E] tabular-nums">
                    {finished.faces.toLocaleString()} faces, from {stats!.triangles.toLocaleString()} triangles.{' '}
                    {formatBytes(finished.file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={download}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
                >
                  <Download size={18} aria-hidden="true" />
                  Download STEP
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
                onClick={() => void convert()}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
              >
                <RefreshCw size={18} aria-hidden="true" />
                Convert to STEP
              </button>
            )}
          </fieldset>
        )}
      </section>
    </div>
  );
}
