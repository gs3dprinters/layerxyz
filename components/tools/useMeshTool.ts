'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { INSTANT_QUOTE } from '@/lib/config';
import type { MeshJob } from '@/lib/mesh-worker';
import { ModelReadError, PRICEABLE_FORMATS, getExtension, readModelFile, type ParsedModel } from '@/lib/model-analysis';

export interface LoadedModel {
  /** File name without its ending, safe to reuse for downloads */
  name: string;
  fileName: string;
  model: ParsedModel;
}

const FAILED = 'This model couldn’t be processed on this device. Try a smaller file, or send it to us on WhatsApp.';

/** Loads one model and runs jobs on it in a worker. Shared by the STL tools. */
export function useMeshTool() {
  const [loaded, setLoaded] = useState<LoadedModel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const stopCurrent = useRef<(() => void) | null>(null);

  const cancel = useCallback(() => {
    stopCurrent.current?.();
    stopCurrent.current = null;
  }, []);

  // A file dropped just outside the box would otherwise replace the page
  useEffect(() => {
    const stop = (event: DragEvent) => event.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
      cancel();
    };
  }, [cancel]);

  const load = async (file: File | undefined): Promise<LoadedModel | null> => {
    if (!file || busy) return null;
    setError(null);
    if (!PRICEABLE_FORMATS.includes(getExtension(file.name))) {
      setError(`${file.name}: use an STL, 3MF or OBJ file.`);
      return null;
    }
    if (file.size > INSTANT_QUOTE.maxFileMb * 1024 * 1024) {
      setError(`${file.name}: this file is over ${INSTANT_QUOTE.maxFileMb} MB. Use a smaller file.`);
      return null;
    }
    setBusy('Reading your model…');
    // Let the message appear before the heavy work starts
    await new Promise((resolve) => setTimeout(resolve, 30));
    try {
      const model = await readModelFile(file);
      const name = file.name.replace(/\.[^.]*$/, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'model';
      const next = { name, fileName: file.name, model };
      setLoaded(next);
      return next;
    } catch (problem) {
      const reason = problem instanceof ModelReadError ? problem.message : 'This file couldn’t be read.';
      setError(`${file.name}: ${reason}`);
      return null;
    } finally {
      setBusy(null);
    }
  };

  /** Resolves to null when the job fails (the reason is shown) or is cancelled. */
  const run = <T,>(job: MeshJob, message: string): Promise<T | null> => {
    cancel();
    setError(null);
    setBusy(message);
    return new Promise((resolve) => {
      const worker = new Worker(new URL('../../lib/mesh-worker.ts', import.meta.url), { type: 'module' });
      const finish = (value: T | null, problem?: string) => {
        worker.terminate();
        stopCurrent.current = null;
        setBusy(null);
        if (problem) setError(problem);
        resolve(value);
      };
      stopCurrent.current = () => finish(null);
      worker.onmessage = ({ data }: MessageEvent<{ result?: T; error?: string }>) =>
        finish(data.result ?? null, data.error);
      worker.onerror = () => finish(null, FAILED);
      worker.postMessage(job);
    });
  };

  return { loaded, error, busy, load, run, cancel };
}

export function saveFile(data: BlobPart, name: string, type: string): void {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function formatSize(sides: number[]): string {
  return `${sides.map((side) => (side < 10 ? side.toFixed(1) : Math.round(side))).join(' × ')} mm`;
}

export function sizeOf(positions: Float32Array): { min: number[]; size: number[] } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i++) {
    const axis = i % 3;
    if (positions[i] < min[axis]) min[axis] = positions[i];
    if (positions[i] > max[axis]) max[axis] = positions[i];
  }
  return { min, size: max.map((high, axis) => high - min[axis]) };
}
