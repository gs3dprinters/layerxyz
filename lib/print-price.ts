import { INSTANT_QUOTE } from './config';
import type { ModelStats } from './model-analysis';

export type MaterialName = keyof typeof INSTANT_QUOTE.materials;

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
 * Estimated print weight x the material's rate per gram.
 * A print is a solid outer wall around a partly filled inside, so the weight is
 * the wall at full density plus the inside at the chosen infill.
 */
export function getPrintPrice(
  stats: Pick<ModelStats, 'volume' | 'area'>,
  { material, infill, mmPerUnit, quantity }: PrintSettings
): PrintPrice {
  const { ratePerGram, density } = INSTANT_QUOTE.materials[material];
  const volume = stats.volume * mmPerUnit ** 3;
  const area = stats.area * mmPerUnit ** 2;
  const wall = Math.min(volume, area * INSTANT_QUOTE.wallThicknessMm);
  const plastic = wall + (volume - wall) * (infill / 100);
  const grams = (plastic / 1000) * density;

  const gramsEach = Math.max(0.1, round(grams, 1));
  const priceEach = round(gramsEach * ratePerGram, 2);
  return { gramsEach, priceEach, total: round(priceEach * quantity, 2) };
}

const MATERIALS = Object.keys(INSTANT_QUOTE.materials) as MaterialName[];

/** Whole rupees stay short: ₹5, but ₹5.50 */
export function formatRate(material: MaterialName): string {
  const rate = INSTANT_QUOTE.materials[material].ratePerGram;
  return `₹${Number.isInteger(rate) ? rate : rate.toFixed(2)}`;
}

/** Every rate in one phrase, such as "₹5 per gram for PLA+, PLA and PETG, and ₹7 for ABS" */
export function describeRates(): string {
  const groups = new Map<string, string[]>();
  for (const name of MATERIALS) {
    const rate = formatRate(name);
    groups.set(rate, [...(groups.get(rate) ?? []), name]);
  }
  const join = (parts: string[], last: string) =>
    parts.length > 1 ? `${parts.slice(0, -1).join(', ')}${last}${parts[parts.length - 1]}` : parts[0];
  return join(
    Array.from(groups, ([rate, names], index) =>
      `${rate}${index === 0 ? ' per gram' : ''} for ${join(names, ' and ')}`
    ),
    ', and '
  );
}

export function formatRupees(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
