'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Copy, Download, RotateCw, X } from 'lucide-react';
import { Notes, ToolStage } from '@/components/tools/ToolStage';
import {
  cleanName,
  fileProblem,
  formatBytes,
  formatSize,
  saveFile,
  stlBytes,
  useMeshTool,
} from '@/components/tools/useMeshTool';
import { ChoiceRow, DecimalField } from '@/components/ui/FormControls';
import { PART_COLOURS } from '@/data/part-colours';
import { trackEvent } from '@/lib/analytics';
import {
  NO_TURN,
  anyOverlap,
  boxOf,
  joinParts,
  placeParts,
  turnAgain,
  type MergeLayout,
  type MergePart,
} from '@/lib/merge';
import { writeStl } from '@/lib/mesh-tools';
import { PRICEABLE_FORMATS, getExtension, type NamedModel } from '@/lib/model-analysis';
import { sendModels } from '@/lib/model-handoff';

const PartsViewer = dynamic(() => import('@/components/3d/PartsViewer'), { ssr: false });

const UNITS = [
  { label: 'mm', value: 1 },
  { label: 'cm', value: 10 },
  { label: 'inch', value: 25.4 },
];
const LAYOUTS: { label: string; value: MergeLayout }[] = [
  { label: 'Side by side', value: 'row' },
  { label: 'As in the files', value: 'keep' },
];
const AXES = ['Left and right', 'Front and back', 'Up and down'] as const;
const TURNS = ['Tip forward', 'Tip sideways', 'Spin'] as const;
const BED: [number, number] = [256, 256];
const MAX_PARTS = 60;

interface Item extends MergePart {
  id: number;
  fileName: string;
  hasOwnUnits: boolean;
}

let nextId = 1;

export default function MergerClient() {
  const router = useRouter();
  const tool = useMeshTool(PRICEABLE_FORMATS);
  const { busy } = tool;
  const [items, setItems] = useState<Item[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [layout, setLayout] = useState<MergeLayout>('row');
  const [gap, setGap] = useState<number | null>(5);

  const active = items.find(({ id }) => id === activeId) ?? items[0];
  const placed = useMemo(() => placeParts(items, layout, gap ?? 0), [items, layout, gap]);
  const box = useMemo(() => {
    const each = placed.map(boxOf);
    const min = [0, 1, 2].map((axis) => Math.min(...each.map((part) => part.min[axis])));
    const max = [0, 1, 2].map((axis) => Math.max(...each.map((part) => part.max[axis])));
    return { min, size: max.map((high, axis) => high - min[axis]) };
  }, [placed]);
  const overlaps = useMemo(() => anyOverlap(placed), [placed]);
  const triangles = placed.reduce((sum, part) => sum + part.length / 9, 0);

  const addFiles = async (files: File[]) => {
    if (busy) return;
    const problems: string[] = [];
    let added = items.length;
    for (const [index, file] of files.entries()) {
      if (added >= MAX_PARTS) {
        problems.push(`You can merge up to ${MAX_PARTS} parts at once.`);
        break;
      }
      const problem = fileProblem(file, PRICEABLE_FORMATS);
      if (problem) {
        problems.push(problem);
        continue;
      }
      const objects = await tool.run<NamedModel[]>(
        { kind: 'convert', file },
        files.length > 1 ? `Reading file ${index + 1} of ${files.length}…` : 'Reading your file…'
      );
      if (!objects) {
        problems.push(`${file.name}: ${tool.lastProblem.current ?? 'This file couldn’t be read.'}`);
        continue;
      }
      const item: Item = {
        id: nextId++,
        fileName: file.name,
        positions: joinParts(objects.map(({ positions }) => positions)),
        mmPerUnit: 1,
        turn: NO_TURN,
        move: [0, 0, 0],
        hasOwnUnits: getExtension(file.name) === '.3mf',
      };
      added++;
      setItems((current) => [...current, item]);
      setActiveId(item.id);
    }
    if (added > items.length) trackEvent('tool_used', { tool: 'stl-merger', parts: added });
    tool.setError(problems.length > 0 ? problems.join(' ') : null);
  };

  const update = (patch: Partial<Item>) =>
    setItems((current) => current.map((item) => (item.id === active.id ? { ...item, ...patch } : item)));

  const fileName = items.length > 0 ? `${cleanName(items[0].fileName)} merged.stl` : 'merged.stl';
  const download = () => {
    saveFile(writeStl(joinParts(placed)), fileName, 'model/stl');
    trackEvent('tool_download', { tool: 'stl-merger' });
  };
  const priceIt = () => {
    sendModels([new File([writeStl(joinParts(placed))], fileName)]);
    trackEvent('tool_to_quote', { tool: 'stl-merger' });
    router.push('/instant-quote');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section aria-label="Your parts" className="min-w-0">
        <ToolStage
          fileName={items.length > 0 ? `${items.length} ${items.length === 1 ? 'part' : 'parts'}` : null}
          busy={busy}
          error={tool.error}
          multiple
          onFiles={(files) => void addFiles(files)}
          caption={`${formatSize(box.size)} together. Drag to turn, scroll or pinch to zoom.`}
        >
          {items.length > 0 && (
            <PartsViewer
              parts={placed}
              mmPerUnit={1}
              min={box.min}
              size={box.size}
              bed={BED}
              freeCamera
              label={`3D preview of ${items.length} parts together`}
            />
          )}
        </ToolStage>

        {items.length > 0 && (
          <ul className="mt-3 space-y-2">
            {items.map((item, index) => (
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
                  className="flex-1 min-w-0 flex items-center gap-3 text-left px-4 py-3 rounded-2xl"
                >
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: PART_COLOURS[index % PART_COLOURS.length] }}
                  />
                  <span className="min-w-0 text-sm font-semibold truncate">{item.fileName}</span>
                </button>
                <button
                  type="button"
                  disabled={items.length >= MAX_PARTS}
                  onClick={() => {
                    const copy = { ...item, id: nextId++ };
                    setItems((current) => [...current, copy]);
                    setActiveId(copy.id);
                  }}
                  aria-label={`Add a copy of ${item.fileName}`}
                  title="Add a copy"
                  className="p-3 text-[#6F6B63] hover:text-[#242321] rounded-full disabled:opacity-40"
                >
                  <Copy size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setItems((current) => current.filter(({ id }) => id !== item.id))}
                  aria-label={`Remove ${item.fileName}`}
                  title="Remove"
                  className="p-3 mr-1 text-[#6F6B63] hover:text-[#242321] rounded-full"
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Merge settings" className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7">
        {items.length === 0 ? (
          <>
            <h2 className="text-lg font-semibold mb-3">Two ways to merge</h2>
            <ul className="space-y-3 text-sm text-[#5A564E] leading-relaxed list-disc pl-5">
              <li>
                <span className="font-semibold text-[#242321]">Side by side:</span> put separate parts in one file to
                print them together
              </li>
              <li>
                <span className="font-semibold text-[#242321]">As in the files:</span> rebuild a model that was exported
                in pieces, with each piece where it belongs
              </li>
            </ul>
            <p className="mt-5 text-sm text-[#5A564E] leading-relaxed">
              You can also turn, move and copy each part. Your files stay on your device. They are not uploaded to us.
            </p>
          </>
        ) : (
          <fieldset disabled={busy !== null} className="min-w-0 space-y-6">
            <legend className="sr-only">Merge settings</legend>
            <ChoiceRow
              legend="Arrange the parts"
              options={LAYOUTS}
              value={layout}
              onChange={setLayout}
              hint={
                layout === 'row'
                  ? 'In rows, all standing on the print bed.'
                  : 'Each part stays where its own file puts it.'
              }
            />
            {layout === 'row' && (
              <DecimalField label="Space between parts" value={gap} max={500} unit="mm" onChange={setGap} />
            )}

            <div key={active.id} className="rounded-2xl border border-[#E8DCCB] bg-[#FAF7F2] p-4 space-y-5">
              <p className="text-sm text-[#5A564E] truncate">
                Change <span className="font-semibold text-[#242321]">{active.fileName}</span>
              </p>
              <div>
                <p className="text-sm font-semibold mb-2">Turn by 90°</p>
                <div className="flex gap-2">
                  {TURNS.map((label, axis) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => update({ turn: turnAgain(active.turn, axis as 0 | 1 | 2) })}
                      className="flex-1 min-w-0 inline-flex flex-col sm:flex-row items-center justify-center gap-1.5 px-2 py-2.5 rounded-xl border border-[#D4C5B0] bg-white text-sm hover:border-[#242321] transition-colors"
                    >
                      <RotateCw size={14} aria-hidden="true" className="flex-shrink-0" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold mb-2">Move (mm)</p>
                <div className="grid grid-cols-3 gap-2 items-end">
                  {AXES.map((label, axis) => (
                    <DecimalField
                      key={label}
                      label={label}
                      value={active.move[axis]}
                      min={-2000}
                      max={2000}
                      onChange={(value) =>
                        update({
                          move: active.move.map((old, k) => (k === axis ? value ?? 0 : old)) as [number, number, number],
                        })
                      }
                    />
                  ))}
                </div>
              </div>
              {!active.hasOwnUnits && (
                <ChoiceRow
                  legend="File was drawn in"
                  options={UNITS}
                  value={active.mmPerUnit}
                  onChange={(mmPerUnit) => update({ mmPerUnit })}
                />
              )}
            </div>

            <Notes
              items={[
                overlaps &&
                  'Some parts may overlap. Most slicers print overlapping parts as one solid piece. Move them apart if you don’t want that.',
                (box.size[0] > 256 || box.size[1] > 256 || box.size[2] > 256) &&
                  'Together they are larger than a 256 mm print bed.',
              ]}
            />

            <div>
              <button
                type="button"
                onClick={download}
                disabled={items.length < 2}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors disabled:opacity-40"
              >
                <Download size={18} aria-hidden="true" />
                {items.length < 2 ? 'Add another part to merge' : `Download merged STL (${formatBytes(stlBytes(triangles))})`}
              </button>
              <button
                type="button"
                onClick={priceIt}
                className="mt-3 w-full px-6 py-4 rounded-full border border-[#242321] font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors"
              >
                See the price to have us print {items.length < 2 ? 'it' : 'them'}
              </button>
            </div>
          </fieldset>
        )}
      </section>
    </div>
  );
}
