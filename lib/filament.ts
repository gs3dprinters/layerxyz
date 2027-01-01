/** Sums behind the filament and infill calculators. Weights in grams, lengths in metres. */

/** Typical densities in g/cm³. Brands differ by a few percent. */
export const FILAMENTS = [
  { name: 'PLA', density: 1.24 },
  { name: 'PETG', density: 1.27 },
  { name: 'ABS', density: 1.04 },
  { name: 'ASA', density: 1.07 },
  { name: 'TPU', density: 1.21 },
  { name: 'Nylon', density: 1.14 },
  { name: 'PC', density: 1.2 },
] as const;

export const DIAMETERS = [1.75, 2.85] as const;

/** Weight of one metre. A millimetre-wide square strand 1 m long is exactly 1 cm³. */
export function gramsPerMetre(density: number, diameter: number): number {
  return (Math.PI / 4) * diameter ** 2 * density;
}

export interface PrintUse {
  grams: number;
  metres: number;
  /** In the same money as the spool price. Null without a price. */
  cost: number | null;
  /** Whole prints that a full spool is enough for */
  printsPerSpool: number;
  /** Spools needed, counting a part-used one as whole */
  spools: number;
}

/** What `copies` prints use, with `extra` percent on top for waste. */
export function filamentForPrint(options: {
  amount: number;
  unit: 'g' | 'm';
  copies: number;
  extra: number;
  perMetre: number;
  spoolGrams: number;
  spoolPrice: number | null;
}): PrintUse {
  const { amount, unit, copies, extra, perMetre, spoolGrams, spoolPrice } = options;
  const each = (unit === 'g' ? amount : amount * perMetre) * (1 + extra / 100);
  const grams = each * copies;
  // A hair of tolerance, so that 4 prints of 250 g do fit on a 1,000 g spool
  const whole = (value: number) => Math.floor(value + 1e-9);
  return {
    grams,
    metres: grams / perMetre,
    cost: spoolPrice === null ? null : (grams / spoolGrams) * spoolPrice,
    printsPerSpool: each > 0 ? whole(spoolGrams / each) : 0,
    spools: Math.ceil(grams / spoolGrams - 1e-9),
  };
}

/** Always two decimals, so that amounts line up */
export function money(amount: number, currency: string): string {
  return `${currency}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Reads what people type: "12.5", "12,5" and "1,200" all work. A comma before exactly
 * three digits separates thousands, and any other comma is a decimal point.
 */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim();
  if (!/\d/.test(trimmed)) return null;
  const plain = /^-?[1-9]\d{0,2}(,\d{2,3})*,\d{3}(\.\d*)?$/.test(trimmed) ? trimmed.replace(/,/g, '') : trimmed.replace(',', '.');
  const value = Number(plain);
  return Number.isFinite(value) ? value : null;
}
