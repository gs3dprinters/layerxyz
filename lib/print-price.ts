import { INSTANT_QUOTE } from './config';
import type { ModelStats } from './model-analysis';

export type MaterialName = keyof typeof INSTANT_QUOTE.densities;

export interface PrintSettings {
  material: MaterialName;
  /** Percent of the inside that is filled, 0 to 100 */
  infill: number;
  /** Millimetres per file unit, including any resize the customer asked for */
  mmPerUnit: number;
  quantity: number;
}

export interface PrintPrice {
  gramsEach: number;
  priceEach: number;
  total: number;
}

const round = (value: number, places: number) => {
  const factor = 10 ** places;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

/**
 * Estimated print weight x rate per gram.
 * A print is a solid outer wall around a partly filled inside, so the weight is
 * the wall at full density plus the inside at the chosen infill.
 */
export function getPrintPrice(
  stats: Pick<ModelStats, 'volume' | 'area'>,
  { material, infill, mmPerUnit, quantity }: PrintSettings
): PrintPrice {
  const volume = stats.volume * mmPerUnit ** 3;
  const area = stats.area * mmPerUnit ** 2;
  const wall = Math.min(volume, area * INSTANT_QUOTE.wallThicknessMm);
  const plastic = wall + (volume - wall) * (infill / 100);
  const grams = (plastic / 1000) * INSTANT_QUOTE.densities[material];

  const gramsEach = Math.max(0.1, round(grams, 1));
  const priceEach = round(gramsEach * INSTANT_QUOTE.ratePerGram, 2);
  return { gramsEach, priceEach, total: round(priceEach * quantity, 2) };
}

export function formatRupees(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
