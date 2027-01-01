/**
 * Carries models from the free tools to the Instant Price page. They stay in this
 * browser tab's memory, so nothing is uploaded.
 */
import type { MaterialName } from './print-price';

/** Choices already made in a tool, so that the customer doesn't make them twice */
export interface HandoffSettings {
  unitMm?: number;
  resize?: number;
  material?: MaterialName;
  infill?: number;
}

let waiting: { files: File[]; settings: HandoffSettings } = { files: [], settings: {} };

export function sendModels(files: File[], settings: HandoffSettings = {}): void {
  waiting = { files, settings };
}

export function takeModels(): { files: File[]; settings: HandoffSettings } {
  const taken = waiting;
  waiting = { files: [], settings: {} };
  return taken;
}
