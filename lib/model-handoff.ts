/**
 * Carries models from the free tools to the Instant Price page. They stay in this
 * browser tab's memory, so nothing is uploaded.
 */
let waiting: File[] = [];

export function sendModels(files: File[]): void {
  waiting = files;
}

export function takeModels(): File[] {
  const files = waiting;
  waiting = [];
  return files;
}
