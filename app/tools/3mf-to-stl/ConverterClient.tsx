'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Download, X } from 'lucide-react';
import { ToolStage } from '@/components/tools/ToolStage';
import {
  cleanName,
  fileProblem,
  formatBytes,
  formatSize,
  saveFile,
  sizeOf,
  stlBytes,
  useMeshTool,
} from '@/components/tools/useMeshTool';
import { ChoiceRow } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { writeStl } from '@/lib/mesh-tools';
import type { NamedModel } from '@/lib/model-analysis';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const FORMATS = ['.3mf', '.obj'];
const BED: [number, number] = [256, 256];
const LAYOUT = [
  { label: 'One STL', value: 'joined' },
  { label: 'One STL for each', value: 'separate' },
];

interface Converted {
  id: number;
  fileName: string;
  objects: NamedModel[];
}

let nextId = 1;

function join(objects: NamedModel[]): Float32Array {
  const out = new Float32Array(objects.reduce((sum, { positions }) => sum + positions.length, 0));
  let offset = 0;
  for (const { positions } of objects) {
    out.set(positions, offset);
    offset += positions.length;
  }
  return out;
}

export default function ConverterClient() {
  const router = useRouter();
  const tool = useMeshTool(FORMATS);
  const { busy } = tool;
  const [items, setItems] = useState<Converted[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [layout, setLayout] = useState('joined');

  const active = items.find(({ id }) => id === activeId) ?? items[items.length - 1];
  const parts = useMemo(() => active?.objects.map(({ positions }) => positions) ?? [], [active]);
  const box = useMemo(() => {
    const each = parts.map(sizeOf);
    const low = [0, 1, 2].map((axis) => Math.min(...each.map(({ min }) => min[axis])));
    const high = [0, 1, 2].map((axis) => Math.max(...each.map(({ min, size }) => min[axis] + size[axis])));
    return { min: low, size: high.map((value, axis) => value - low[axis]) };
  }, [parts]);

  const hasSeveral = items.some(({ objects }) => objects.length > 1);

  const addFiles = async (files: File[]) => {
    if (busy) return;
    const problems: string[] = [];
    for (const [index, file] of files.entries()) {
      const problem = fileProblem(file, FORMATS);
      if (problem) {
        problems.push(problem);
        continue;
      }
      const objects = await tool.run<NamedModel[]>(
        { kind: 'convert', file },
        files.length > 1 ? `Converting file ${index + 1} of ${files.length}…` : 'Converting your file…'
      );
      if (!objects) {
        problems.push(`${file.name}: ${tool.lastProblem.current ?? 'This file couldn’t be converted.'}`);
        continue;
      }
      const next = { id: nextId++, fileName: file.name, objects };
      setItems((current) => [...current, next]);
      setActiveId(next.id);
      trackEvent('tool_used', { tool: '3mf-to-stl', objects: objects.length });
    }
    tool.setError(problems.length > 0 ? problems.join(' ') : null);
  };

  /** The STL files one source file turns into, each with a name of its own */
  const outputs = (item: Converted): { name: string; positions: Float32Array }[] => {
    const base = cleanName(item.fileName);
    if (layout === 'joined' || item.objects.length === 1) return [{ name: `${base}.stl`, positions: join(item.objects) }];
    const used = new Set<string>();
    return item.objects.map(({ name, positions }, index) => {
      const label = name ? cleanName(name) : `object ${String(index + 1).padStart(2, '0')}`;
      let unique = `${base} - ${label}.stl`;
      for (let copy = 2; used.has(unique.toLowerCase()); copy++) unique = `${base} - ${label} (${copy}).stl`;
      used.add(unique.toLowerCase());
      return { name: unique, positions };
    });
  };

  const download = async (chosen: Converted[]) => {
    const seen = new Map<string, number>();
    const models = chosen.flatMap(outputs).map(({ name, positions }) => {
      // Two source files can have the same name
      const copy = (seen.get(name.toLowerCase()) ?? 0) + 1;
      seen.set(name.toLowerCase(), copy);
      return { name: copy > 1 ? name.replace(/\.stl$/, ` copy ${copy}.stl`) : name, positions };
    });
    trackEvent('tool_download', { tool: '3mf-to-stl' });
    if (models.length === 1) {
      saveFile(writeStl(models[0].positions), models[0].name, 'model/stl');
      return;
    }
    const zip = await tool.run<Uint8Array<ArrayBuffer>>({ kind: 'zip', models }, 'Preparing your download…');
    if (zip) saveFile(zip, `${chosen.length === 1 ? cleanName(chosen[0].fileName) : 'Converted'} STL files.zip`, 'application/zip');
  };

  const priceIt = () => {
    sendModels(items.flatMap(outputs).map(({ name, positions }) => new File([writeStl(positions)], name)));
    trackEvent('tool_to_quote', { tool: '3mf-to-stl' });
    router.push('/instant-quote');
  };

  const total = items.reduce((sum, item) => sum + outputs(item).length, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your files" className="min-w-0">
        <ToolStage
          fileName={active?.fileName ?? null}
          busy={busy}
          error={tool.error}
          formats={FORMATS}
          multiple
          onFiles={(files) => void addFiles(files)}
          caption={`${formatSize(box.size)}. Drag to turn, scroll or pinch to zoom.`}
        >
          {active && (
            <PartsViewer
              parts={parts}
              mmPerUnit={1}
              min={box.min}
              size={box.size}
              bed={BED}
              freeCamera
              label={`3D preview of ${active.fileName}`}
            />
          )}
        </ToolStage>
      </section>

      <section aria-label="Converted files" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {items.length === 0 ? (
          <>
            <h2 className="text-lg font-semibold mb-3">What you get</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>Binary STL files in millimetres, at the size they have in your 3MF</li>
              <li>Several objects joined as they are arranged, or saved one by one</li>
              <li>As many files at once as you like</li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              STL files can’t hold colours or print settings, so keep your 3MF if you need those.
            </p>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              Your files stay on your device. They are not uploaded to us.
            </p>
          </>
        ) : (
          <fieldset disabled={busy !== null} className="min-w-0 space-y-6">
            <legend className="sr-only">Converted files</legend>
            {hasSeveral && (
              <ChoiceRow
                legend="Files with several objects"
                options={LAYOUT}
                value={layout}
                onChange={setLayout}
                hint={layout === 'joined' ? 'The objects stay where they are on the plate.' : 'Each object gets its own file.'}
              />
            )}
            <ul aria-live="polite" className="space-y-2">
              {items.map((item) => {
                const files = outputs(item);
                const bytes = files.reduce((sum, { positions }) => sum + stlBytes(positions.length / 9), 0);
                return (
                  <li
                    key={item.id}
                    className={`flex items-center rounded-2xl border bg-[#FAF7F2] ${
                      item === active ? 'border-[#242321]' : 'border-[#E8DCCB]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveId(item.id)}
                      aria-pressed={item === active}
                      className="flex-1 min-w-0 text-left px-4 py-3 rounded-2xl"
                    >
                      <span className="block text-sm font-semibold truncate">{cleanName(item.fileName)}</span>
                      <span className="block text-xs text-[#6F6B63]">
                        {files.length === 1 ? '1 STL' : `${files.length} STL files`}, {formatBytes(bytes)}
                      </span>
                    </button>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => void download([item])}
                        aria-label={`Download ${item.fileName} as STL`}
                        className="p-3 text-[#6F6B63] hover:text-[#242321] rounded-full"
                      >
                        <Download size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setItems((current) => current.filter(({ id }) => id !== item.id))}
                      aria-label={`Remove ${item.fileName}`}
                      className="p-3 mr-1 text-[#6F6B63] hover:text-[#242321] rounded-full"
                    >
                      <X size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div>
              <button
                type="button"
                onClick={() => void download(items)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
              >
                <Download size={18} aria-hidden="true" />
                {total === 1 ? 'Download STL' : `Download ${total} STL files (ZIP)`}
              </button>
              <button
                type="button"
                onClick={priceIt}
                className="mt-3 w-full px-6 py-4 rounded-full border border-[#242321] font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors"
              >
                See the price to have us print {total === 1 ? 'it' : 'them'}
              </button>
            </div>
          </fieldset>
        )}
      </section>
    </div>
  );
}
