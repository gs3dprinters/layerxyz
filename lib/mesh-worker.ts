/** Runs the mesh tools away from the page, so the page stays responsive. */
import {
  MeshToolError,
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
  | { kind: 'zip'; models: { name: string; positions: Float32Array }[]; notes: string };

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
    } else {
      // @ts-ignore: bundled with three, but not covered by its published types
      const { zipSync } = (await import('three/examples/jsm/libs/fflate.module.js')) as unknown as {
        zipSync(files: Record<string, Uint8Array>, options: { level: number }): Uint8Array;
      };
      const files: Record<string, Uint8Array> = {
        'READ ME.txt': new TextEncoder().encode(job.notes),
      };
      for (const { name, positions } of job.models) files[name] = writeStl(positions);
      const result = zipSync(files, { level: 3 });
      scope.postMessage({ result }, [result.buffer as ArrayBuffer]);
    }
  } catch (error) {
    scope.postMessage({
      error:
        error instanceof MeshToolError
          ? error.message
          : 'This model couldn’t be processed on this device. Try a smaller file, or send it to us on WhatsApp.',
    });
  }
};
