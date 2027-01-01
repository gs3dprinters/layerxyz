'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { INSTANT_QUOTE } from '@/lib/config';
import type { MeshJob } from '@/lib/mesh-worker';
import {
  ModelReadError,
  PRICEABLE_FORMATS,
  getExtension,
  readModelFile,
  type ParsedModel,
} from '@/lib/model-analysis';

export interface LoadedModel {
  /** File name without its ending, safe to reuse for downloads */
  name: string;
  fileName: string;
  model: ParsedModel;
}

const FAILED = 'This model couldn’t be processed on this device. Try a smaller file, or send it to us on WhatsApp.';

/** "STL, 3MF or OBJ" */
export function listFormats(formats: string[]): string {
  const names = formats.filter((format) => format !== '.jpeg').map((format) => format.slice(1).toUpperCase());
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}` : names[0];
}

/** Why a file can't be opened, or null when it can */
export function fileProblem(file: File, formats: string[]): string | null {
  if (!formats.includes(getExtension(file.name))) return `${file.name}: use ${listFormats(formats)} files here.`;
  if (file.size > INSTANT_QUOTE.maxFileMb * 1024 * 1024) {
    return `${file.name}: this file is over ${INSTANT_QUOTE.maxFileMb} MB. Use a smaller file.`;
  }
  return null;
}

/** Loads one model and runs jobs on it in a worker. Shared by the STL tools. */
export function useMeshTool(formats: string[] = PRICEABLE_FORMATS, allowFlat = false) {
  const [loaded, setLoaded] = useState<LoadedModel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const stopCurrent = useRef<(() => void) | null>(null);
  /** Why the last job failed, for tools that run several in a row */
  const lastProblem = useRef<string | null>(null);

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
    const problem = fileProblem(file, formats);
    if (problem) {
      setError(problem);
      return null;
    }
    setBusy('Reading your model…');
    // Let the message appear before the heavy work starts
    await new Promise((resolve) => setTimeout(resolve, 30));
    try {
      const model = await readModelFile(file, allowFlat);
      const next = { name: cleanName(file.name), fileName: file.name, model };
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
        lastProblem.current = problem ?? null;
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

  return { loaded, error, busy, load, run, cancel, setError, lastProblem };
}

/** A file name without its ending or anything a computer won't accept */
export function cleanName(fileName: string): string {
  return fileName.replace(/\.(stl|3mf|obj)$/i, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'model';
}

export function formatBytes(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  if (mb < 0.1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

/** Size of a binary STL with this many triangles */
export const stlBytes = (triangles: number) => 84 + triangles * 50;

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
