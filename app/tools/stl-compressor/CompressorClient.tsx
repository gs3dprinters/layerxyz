'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Download, Minimize2 } from 'lucide-react';
import { Notes, Slider, ToolStage } from '@/components/tools/ToolStage';
import { formatBytes, formatSize, saveFile, stlBytes, useMeshTool } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { writeStl, type CompressResult } from '@/lib/mesh-tools';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const FORMATS = ['.stl'];
const BED: [number, number] = [256, 256];
const COMPARE = [
  { label: 'Compressed', value: 'after' },
  { label: 'Original', value: 'before' },
];
/** Drawing the edges of more than this stalls most phones */
const MAX_EDGES = 600_000;

export default function CompressorClient() {
  const router = useRouter();
  const tool = useMeshTool(FORMATS);
  const { loaded, busy } = tool;
  const [fileBytes, setFileBytes] = useState(0);
  const [keep, setKeep] = useState(50);
  const [finished, setFinished] = useState<CompressResult | null>(null);
  const [shown, setShown] = useState('after');
  const [edges, setEdges] = useState(false);

  const stats = loaded?.model.stats;
  const before = loaded?.model.positions;
  const parts = useMemo(() => {
    if (!before) return [];
    return [finished && shown === 'after' ? finished.positions : before];
  }, [before, finished, shown]);

  const triangles = stats?.triangles ?? 0;
  const expected = stlBytes(Math.round((triangles * keep) / 100));
  const result = finished ? stlBytes(finished.positions.length / 9) : 0;
  const saved = fileBytes > 0 ? Math.round((1 - result / fileBytes) * 100) : 0;
  /** STL files don't say their unit, but almost all are in millimetres */
  const shift = finished && finished.shift > 0.0005 ? finished.shift : 0;
  const isText = fileBytes > stlBytes(triangles) * 1.5;
  const stoppedEarly = finished !== null && result > expected * 1.1;

  const compress = async () => {
    if (!loaded) return;
    const next = await tool.run<CompressResult>(
      { kind: 'compress', positions: loaded.model.positions, keep: keep / 100 },
      'Compressing your file…'
    );
    if (!next) return;
    setFinished(next);
    setShown('after');
    trackEvent('tool_used', { tool: 'stl-compressor', keep });
  };

  const fileName = `${loaded?.name} small.stl`;
  const download = () => {
    if (!finished) return;
    saveFile(writeStl(finished.positions), fileName, 'model/stl');
    trackEvent('tool_download', { tool: 'stl-compressor' });
  };
  const priceIt = () => {
    if (!finished) return;
    sendModels([new File([writeStl(finished.positions)], fileName)]);
    trackEvent('tool_to_quote', { tool: 'stl-compressor' });
    router.push('/instant-quote');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your model" className="min-w-0">
        <ToolStage
          fileName={loaded?.fileName ?? null}
          busy={busy}
          error={tool.error}
          formats={FORMATS}
          onFiles={async ([file]) => {
            if (!(await tool.load(file))) return;
            setFileBytes(file.size);
            setFinished(null);
            setKeep(50);
            setEdges(false);
          }}
          caption={`${formatSize(stats?.size ?? [1, 1, 1])}. Drag to turn, scroll or pinch to zoom.`}
        >
          {stats && (
            <PartsViewer
              parts={parts}
              mmPerUnit={1}
              min={stats.min}
              size={stats.size}
              bed={BED}
              wireframe={edges && parts[0].length / 9 <= MAX_EDGES}
              freeCamera
              label={`3D preview of ${loaded?.fileName}`}
            />
          )}
        </ToolStage>
        {finished && (
          <div className="mt-4 rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5 space-y-4">
            <ChoiceRow legend="Compare" options={COMPARE} value={shown} onChange={setShown} />
            <label className="flex items-center gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={edges}
                onChange={(event) => setEdges(event.target.checked)}
                className="w-5 h-5 accent-[#242321]"
              />
              <span className="font-semibold">Show triangles</span>
            </label>
          </div>
        )}
      </section>

      <section aria-label="Compression settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!loaded ? (
          <>
            <h2 className="text-lg font-semibold mb-3">How it works</h2>
            <p className="text-sm text-[#5A564E] leading-relaxed">
              An STL file is a list of triangles, and many files have far more than a printer can show. This tool removes
              the ones that matter least, starting with flat and smooth areas, then tells you how far the surface moved.
            </p>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Your model stays on your device. It is not uploaded to us.
            </p>
          </>
        ) : (
          <fieldset disabled={busy !== null} className="min-w-0 space-y-6">
            <legend className="sr-only">Compression settings</legend>
            <dl className="text-sm tabular-nums divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#5A564E]">Your file</dt>
                <dd className="font-medium">{formatBytes(fileBytes)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#5A564E]">Triangles</dt>
                <dd className="font-medium">{triangles.toLocaleString()}</dd>
              </div>
            </dl>
            <div>
              <Slider
                label="Triangles to keep"
                value={keep}
                min={5}
                max={100}
                step={5}
                shown={`${keep}%, about ${formatBytes(expected)}`}
                onChange={(value) => {
                  setFinished(null);
                  setKeep(value);
                }}
              />
              <p className="mt-2 text-sm text-[#6F6B63]">
                {keep === 100
                  ? 'The shape stays exactly the same.'
                  : 'Start at 50%. Go lower if you need a smaller file and the preview still looks right.'}
              </p>
            </div>
            <Notes
              items={[
                isText && 'Your file is a text STL. Saving it as binary makes it much smaller, even at 100%.',
                keep === 100 &&
                  !isText &&
                  'Your file is already binary, so 100% won’t make it smaller. Keep fewer triangles instead.',
                stoppedEarly && 'It stopped early, because removing more would have changed the shape.',
                shift > 0.2 &&
                  'The change may be visible on a print. Compare it with the original, or keep more triangles.',
              ]}
            />
            {finished ? (
              <div className="pt-6 border-t border-[#E8DCCB]">
                <div aria-live="polite">
                  <p className="text-2xl font-semibold tracking-tight">
                    {saved > 0 ? `${saved}% smaller` : 'No smaller than before'}
                  </p>
                  <p className="mt-1 mb-4 text-sm text-[#5A564E] tabular-nums">
                    {formatBytes(fileBytes)} before, {formatBytes(result)} after.{' '}
                    {shift === 0
                      ? 'The shape is unchanged.'
                      : `The surface moved by up to about ${shift < 0.01 ? '0.01' : shift.toFixed(2)} mm where we measured it.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={download}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
                >
                  <Download size={18} aria-hidden="true" />
                  Download smaller STL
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
                onClick={() => void compress()}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
              >
                <Minimize2 size={18} aria-hidden="true" />
                Compress my file
              </button>
            )}
          </fieldset>
        )}
      </section>
    </div>
  );
}
