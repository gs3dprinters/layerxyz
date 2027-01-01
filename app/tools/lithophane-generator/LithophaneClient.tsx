'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Download } from 'lucide-react';
import { Notes, Slider, ToolStage } from '@/components/tools/ToolStage';
import { cleanName, formatBytes, formatSize, saveFile, sizeOf, stlBytes } from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { lithophaneFootprint, makeLithophane, type LithophaneShape } from '@/lib/lithophane';
import { writeStl } from '@/lib/mesh-tools';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const FORMATS = ['.jpg', '.jpeg', '.png', '.webp'];
const SHAPES: { label: string; value: LithophaneShape }[] = [
  { label: 'Flat', value: 'flat' },
  { label: 'Curved', value: 'curved' },
  { label: 'Round lamp', value: 'cylinder' },
];
const SHAPE_HELP: Record<LithophaneShape, string> = {
  flat: 'A panel for a window, frame or light box.',
  curved: 'A bent panel that stands up by itself.',
  cylinder: 'A tube to go round a small LED light. The photo wraps all the way round.',
};
const DETAIL = [
  { label: 'Draft', value: 0.5 },
  { label: 'Normal', value: 0.3 },
  { label: 'Fine', value: 0.2 },
];
const BED: [number, number] = [256, 256];
const MAX_POINTS = 450_000;

interface Photo {
  name: string;
  fileName: string;
  image: ImageBitmap;
}

/** Brightness of the photo at the size the panel needs, from 0 to 1 */
function readLight(
  image: ImageBitmap,
  columns: number,
  rows: number,
  { contrast, brightness, invert }: { contrast: number; brightness: number; invert: boolean }
): Float32Array {
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('No canvas');
  // Clear areas of a picture count as white
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, columns, rows);
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, columns, rows);
  const { data } = context.getImageData(0, 0, columns, rows);
  const light = new Float32Array(columns * rows);
  const steepness = 1 + contrast / 100;
  for (let i = 0; i < light.length; i++) {
    const grey = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
    const value = (grey - 0.5) * steepness + 0.5 + brightness / 100;
    const held = Math.max(0, Math.min(1, value));
    light[i] = invert ? 1 - held : held;
  }
  return light;
}

export default function LithophaneClient() {
  const router = useRouter();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [shape, setShape] = useState<LithophaneShape>('flat');
  const [width, setWidth] = useState(120);
  const [thick, setThick] = useState(3);
  const [thin, setThin] = useState(0.8);
  const [border, setBorder] = useState(3);
  const [detail, setDetail] = useState(0.3);
  const [contrast, setContrast] = useState(10);
  const [brightness, setBrightness] = useState(0);
  const [invert, setInvert] = useState(false);
  const [lit, setLit] = useState(true);
  const [made, setMade] = useState<{ positions: Float32Array; glow: Uint8Array } | null>(null);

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

  const height = photo ? (width * photo.image.height) / photo.image.width : 0;
  const options = useMemo(
    () => ({ shape, width, height, thin: Math.min(thin, thick - 0.4), thick, border }),
    [shape, width, height, thin, thick, border]
  );

  // Rebuilt a moment after the last change, so that sliders stay smooth
  useEffect(() => {
    if (!photo) return;
    const timer = setTimeout(() => {
      const step = Math.max(detail, Math.sqrt((width * height) / MAX_POINTS));
      const columns = Math.max(8, Math.round(width / step) + 1);
      const rows = Math.max(8, Math.round(height / step) + 1);
      try {
        const light = readLight(photo.image, columns, rows, { contrast, brightness, invert });
        setMade(makeLithophane(light, columns, rows, options));
      } catch {
        setError('This photo couldn’t be turned into a lithophane on this device. Try a smaller size.');
      }
      setBusy(null);
    }, 200);
    return () => clearTimeout(timer);
  }, [photo, options, width, height, detail, contrast, brightness, invert]);

  const load = async ([file]: File[]) => {
    if (!file || busy) return;
    setError(null);
    const isPhoto = /^image\/(jpeg|png|webp)$/.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!isPhoto) {
      setError(`${file.name}: use a JPG, PNG or WEBP photo.`);
      return;
    }
    setBusy('Making your lithophane…');
    try {
      const image = await createImageBitmap(file);
      const name = cleanName(file.name.replace(/\.[^.]*$/, ''));
      setMade(null);
      setPhoto({ name, fileName: file.name, image });
      // A tall photo at the usual width would not fit most printers
      const tallest = 200;
      setWidth(Math.max(40, Math.min(120, Math.floor((tallest * image.width) / image.height / 5) * 5)));
      trackEvent('tool_used', { tool: 'lithophane-generator' });
    } catch {
      setBusy(null);
      setError(`${file.name}: this photo couldn’t be opened. Save it as JPG or PNG and try again.`);
    }
  };

  const box = useMemo(() => (made ? sizeOf(made.positions) : null), [made]);
  const parts = useMemo(() => (made ? [made.positions] : []), [made]);
  const [across, deep] = lithophaneFootprint(options);
  const tooBig = Math.max(across, height, deep) > 256;
  const fileName = `${photo?.name} lithophane.stl`;

  const download = () => {
    if (!made) return;
    saveFile(writeStl(made.positions), fileName, 'model/stl');
    trackEvent('tool_download', { tool: 'lithophane-generator' });
  };
  const priceIt = () => {
    if (!made) return;
    sendModels([new File([writeStl(made.positions)], fileName)]);
    trackEvent('tool_to_quote', { tool: 'lithophane-generator' });
    router.push('/instant-quote');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your lithophane" className="min-w-0">
        <ToolStage
          fileName={photo?.fileName ?? null}
          busy={busy}
          error={error}
          formats={FORMATS}
          prompt="Choose a photo"
          again="Choose another photo"
          onFiles={(files) => void load(files)}
          caption={box ? `${formatSize(box.size)}. Drag to turn, scroll or pinch to zoom.` : undefined}
        >
          {box && (
            <PartsViewer
              parts={parts}
              colours={lit ? made!.glow : null}
              glowing={lit}
              mmPerUnit={1}
              min={box.min}
              size={box.size}
              bed={BED}
              view={FRONT}
              freeCamera
              label={`3D preview of a lithophane made from ${photo?.fileName}`}
            />
          )}
        </ToolStage>
        {photo && (
          <div className="mt-4 rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 sm:p-5">
            <ChoiceRow
              legend="Show it with the light"
              options={[
                { label: 'On', value: 'on' },
                { label: 'Off', value: 'off' },
              ]}
              value={lit ? 'on' : 'off'}
              onChange={(value) => setLit(value === 'on')}
              hint={lit ? 'A rough idea of how it looks with a lamp behind it.' : 'How the printed surface looks.'}
            />
          </div>
        )}
      </section>

      <section aria-label="Lithophane settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {!photo ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What is a lithophane?</h2>
            <p className="text-sm text-[#5A564E] leading-relaxed">
              A thin printed panel that looks plain until light shines through it. Thin areas glow and thick areas stay
              dark, so your photo appears. It makes a good gift or night light.
            </p>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Clear photos with good contrast work best, such as a face against a plain background. Your photo stays on your
              device. It is not uploaded to us.
            </p>
          </>
        ) : (
          <div className="space-y-6">
            <ChoiceRow legend="Shape" options={SHAPES} value={shape} onChange={setShape} hint={SHAPE_HELP[shape]} />
            <Slider
              label={shape === 'cylinder' ? 'Distance round' : 'Width'}
              value={width}
              min={40}
              max={shape === 'flat' ? 250 : 400}
              step={5}
              shown={
                shape === 'cylinder'
                  ? `${width} mm, ${Math.round(across)} mm across, ${Math.round(height)} mm tall`
                  : `${width} mm, ${Math.round(height)} mm tall`
              }
              onChange={setWidth}
            />
            <Slider label="Brightness" value={brightness} min={-50} max={50} step={5} shown={`${brightness > 0 ? '+' : ''}${brightness}`} onChange={setBrightness} />
            <Slider label="Contrast" value={contrast} min={-50} max={100} step={5} shown={`${contrast > 0 ? '+' : ''}${contrast}`} onChange={setContrast} />
            <details className="group">
              <summary className="text-sm font-semibold cursor-pointer">More settings</summary>
              <div className="mt-4 space-y-6">
                <Slider label="Thickest (dark areas)" value={thick} min={2} max={5} step={0.2} shown={`${thick.toFixed(1)} mm`} onChange={setThick} />
                <Slider label="Thinnest (bright areas)" value={thin} min={0.4} max={1.6} step={0.1} shown={`${thin.toFixed(1)} mm`} onChange={setThin} />
                <Slider label="Plain border" value={border} min={0} max={10} step={1} shown={border === 0 ? 'None' : `${border} mm`} onChange={setBorder} />
                <ChoiceRow legend="Detail" options={DETAIL} value={detail} onChange={setDetail} hint="Fine makes a larger file." />
                <label className="flex items-center gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={invert}
                    onChange={(event) => setInvert(event.target.checked)}
                    className="w-5 h-5 accent-[#242321]"
                  />
                  <span className="font-semibold">Swap light and dark</span>
                </label>
              </div>
            </details>
            <Notes items={[tooBig && 'This is larger than a 256 mm print bed. Make it smaller.']} />
            <div className="pt-6 border-t border-[#E8DCCB]">
              <p className="mb-4 text-sm text-[#5A564E] leading-relaxed">
                Print it standing up in white PLA, at 100% infill and 0.12 mm layers, with a brim to hold it steady.
              </p>
              <button
                type="button"
                onClick={download}
                disabled={!made}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors disabled:opacity-40"
              >
                <Download size={18} aria-hidden="true" />
                Download STL{made && ` (${formatBytes(stlBytes(made.positions.length / 9))})`}
              </button>
              <button
                type="button"
                onClick={priceIt}
                disabled={!made}
                className="mt-3 w-full px-6 py-4 rounded-full border border-[#242321] font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors disabled:opacity-40"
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

const FRONT = { side: 'front' as const };
