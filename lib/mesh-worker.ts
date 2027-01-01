/** Runs the mesh tools away from the page, so the page stays responsive. */
import { checkModel, type CheckOptions } from './printability';
import { exportStep } from './step-export';
import { ModelReadError, read3mfObjects, readTriangles } from './model-analysis';
import {
  MeshToolError,
  compressModel,
  hollowModel,
  splitModel,
  writeStl,
  type CutPlane,
  type HollowOptions,
  type PegOptions,
} from './mesh-tools';

export type MeshJob =
  | { kind: 'split'; positions: Float32Array; mmPerUnit: number; planes: CutPlane[]; peg: PegOptions | null }
  | { kind: 'hollow'; positions: Float32Array; mmPerUnit: number; options: HollowOptions }
  | { kind: 'compress'; positions: Float32Array; keep: number }
  | { kind: 'convert'; file: File }
  | { kind: 'check'; positions: Float32Array; mmPerUnit: number; options: CheckOptions }
  | { kind: 'step'; positions: Float32Array; mmPerUnit: number; name: string; maxFaces: number }
  | { kind: 'zip'; models: { name: string; positions: Float32Array }[]; notes?: string };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<MeshJob>) => void) | null;
  postMessage(message: unknown, transfer?: Transferable[]): void;
};

scope.onmessage = async ({ data: job }) => {
  try {
    if (job.kind === 'split') {
      const result = splitModel(job.positions, job.mmPerUnit, job.planes, job.peg);
      scope.postMessage({ result }, result.parts.map((part) => part.buffer as ArrayBuffer));
    } else if (job.kind === 'hollow') {
      const result = hollowModel(job.positions, job.mmPerUnit, job.options);
      scope.postMessage({ result }, [result.positions.buffer as ArrayBuffer]);
    } else if (job.kind === 'compress') {
      const result = compressModel(job.positions, job.keep);
      scope.postMessage({ result }, [result.positions.buffer as ArrayBuffer]);
    } else if (job.kind === 'check') {
      const result = checkModel(job.positions, job.mmPerUnit, job.options);
      scope.postMessage({ result }, [result.positions.buffer as ArrayBuffer]);
    } else if (job.kind === 'step') {
      const { step, ...about } = exportStep(job.positions, job.mmPerUnit, job.name, job.maxFaces);
      scope.postMessage({ result: { ...about, file: new Blob([step], { type: 'model/step' }) } });
    } else if (job.kind === 'convert') {
      const result = /\.3mf$/i.test(job.file.name)
        ? await read3mfObjects(await job.file.arrayBuffer())
        : [{ name: '', positions: await readTriangles(job.file) }];
      if (result.every(({ positions }) => positions.length === 0)) {
        throw new ModelReadError('No 3D shape was found in this file.');
      }
      scope.postMessage({ result }, result.map(({ positions }) => positions.buffer as ArrayBuffer));
    } else {
      // @ts-ignore: bundled with three, but not covered by its published types
      const { zipSync } = (await import('three/examples/jsm/libs/fflate.module.js')) as unknown as {
        zipSync(files: Record<string, Uint8Array>, options: { level: number }): Uint8Array;
      };
      const files: Record<string, Uint8Array> = {};
      if (job.notes) files['READ ME.txt'] = new TextEncoder().encode(job.notes);
      for (const { name, positions } of job.models) files[name] = writeStl(positions);
      const result = zipSync(files, { level: 3 });
      scope.postMessage({ result }, [result.buffer as ArrayBuffer]);
    }
  } catch (error) {
    scope.postMessage({
      error:
        error instanceof MeshToolError || error instanceof ModelReadError
          ? error.message
          : job.kind === 'convert'
          ? 'This file couldn’t be read. It may be damaged. Export it again and retry.'
          : 'This model couldn’t be processed on this device. Try a smaller file, or send it to us on WhatsApp.',
    });
  }
};
