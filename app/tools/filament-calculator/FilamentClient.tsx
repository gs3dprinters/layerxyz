'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ChoiceRow, DecimalField } from '@/components/ui/FormControls';
import { trackEvent } from '@/lib/analytics';
import { DIAMETERS, FILAMENTS, filamentForPrint, gramsPerMetre, money } from '@/lib/filament';

const OTHER = 'Other';
const CURRENCIES = ['₹', '$', '€', '£'].map((value) => ({ label: value, value }));

type Mode = 'print' | 'spool';

const show = (value: number, places = value < 10 ? 2 : value < 1000 ? 1 : 0) =>
  value.toLocaleString(undefined, { maximumFractionDigits: places });

export default function FilamentClient() {
  const [mode, setMode] = useState<Mode>('print');
  const [material, setMaterial] = useState<string>('PLA');
  const [ownDensity, setOwnDensity] = useState<number | null>(1.24);
  const [diameter, setDiameter] = useState<number>(1.75);

  const [unit, setUnit] = useState<'g' | 'm'>('g');
  const [amount, setAmount] = useState<number | null>(100);
  const [copies, setCopies] = useState<number | null>(1);
  const [extra, setExtra] = useState<number | null>(0);
  const [spoolGrams, setSpoolGrams] = useState<number | null>(1000);
  const [price, setPrice] = useState<number | null>(null);
  const [currency, setCurrency] = useState('₹');

  const [scales, setScales] = useState<number | null>(null);
  const [empty, setEmpty] = useState<number | null>(200);
  const [next, setNext] = useState<number | null>(null);

  // Counted once per visit, when someone first changes something
  const counted = useRef(false);
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    if (counted.current) return;
    counted.current = true;
    trackEvent('tool_used', { tool: 'filament-calculator' });
  }, [mode, material, ownDensity, diameter, unit, amount, copies, extra, spoolGrams, price, scales, empty, next]);

  const density = material === OTHER ? ownDensity : FILAMENTS.find(({ name }) => name === material)!.density;
  const perMetre = density ? gramsPerMetre(density, diameter) : null;

  const use =
    perMetre && amount && copies && extra !== null && spoolGrams
      ? filamentForPrint({ amount, unit, copies, extra, perMetre, spoolGrams, spoolPrice: price })
      : null;
  const left = scales !== null && empty !== null ? scales - empty : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6 lg:gap-8 items-start">
      <section
        aria-label="Your numbers"
        className="min-w-0 rounded-3xl bg-[#FAF7F2] border border-[#E8DCCB] p-5 sm:p-7 space-y-6"
      >
        <ChoiceRow
          legend="What do you want to know?"
          options={[
            { label: 'What a print uses', value: 'print' as Mode },
            { label: 'What’s left on a spool', value: 'spool' as Mode },
          ]}
          value={mode}
          onChange={setMode}
        />

        {mode === 'print' ? (
          <div key="print" className="space-y-6">
            <ChoiceRow
              legend="You know its"
              options={[
                { label: 'Weight', value: 'g' as const },
                { label: 'Length', value: 'm' as const },
              ]}
              value={unit}
              onChange={setUnit}
              hint="Your slicer shows both after slicing."
            />
            <div className="grid sm:grid-cols-3 gap-4 items-start">
              <DecimalField
                label={unit === 'g' ? 'Weight of one print' : 'Length for one print'}
                value={amount}
                max={100000}
                unit={unit}
                onChange={setAmount}
              />
              <DecimalField label="How many prints" value={copies} max={100000} onChange={setCopies} />
              <DecimalField label="Extra for waste" value={extra} max={200} unit="%" onChange={setExtra} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4 items-start">
              <DecimalField
                label="Filament on a full spool"
                value={spoolGrams}
                min={1}
                max={50000}
                unit="g"
                onChange={setSpoolGrams}
              />
              <DecimalField
                label="Price of a spool (optional)"
                value={price}
                max={10000000}
                unit={currency}
                onChange={setPrice}
              />
            </div>
            <ChoiceRow legend="Currency" options={CURRENCIES} value={currency} onChange={setCurrency} />
          </div>
        ) : (
          <div key="spool" className="grid sm:grid-cols-2 gap-4 items-start">
            <DecimalField
              label="Spool and filament on the scales"
              value={scales}
              max={50000}
              unit="g"
              onChange={setScales}
            />
            <DecimalField
              label="The same spool when empty"
              value={empty}
              max={10000}
              unit="g"
              hint="Often 150 to 250 g. Weigh an empty one of the same brand to be sure."
              onChange={setEmpty}
            />
            <DecimalField
              label="Weight of your next print (optional)"
              value={next}
              max={100000}
              unit="g"
              onChange={setNext}
            />
          </div>
        )}

        <div className="pt-6 border-t border-[#E8DCCB] grid sm:grid-cols-2 gap-4 items-start">
          <div>
            <label htmlFor="filament" className="block text-sm font-semibold mb-2">
              Filament
            </label>
            <select
              id="filament"
              value={material}
              onChange={(event) => setMaterial(event.target.value)}
              className="w-full px-4 py-2.5 bg-white rounded-xl border border-[#D4C5B0] text-base focus:outline-none focus:ring-2 focus:ring-[#242321]"
            >
              {FILAMENTS.map(({ name, density: typical }) => (
                <option key={name} value={name}>
                  {name} ({typical} g/cm³)
                </option>
              ))}
              <option value={OTHER}>Other</option>
            </select>
          </div>
          <ChoiceRow
            legend="Thickness"
            options={DIAMETERS.map((value) => ({ label: `${value} mm`, value: value as number }))}
            value={diameter}
            onChange={setDiameter}
          />
          {material === OTHER && (
            <DecimalField
              label="Density"
              value={ownDensity}
              min={0.5}
              max={10}
              unit="g/cm³"
              hint="Look for it on the maker’s data sheet."
              onChange={setOwnDensity}
            />
          )}
        </div>
      </section>

      <section
        aria-label="Result"
        aria-live="polite"
        className="min-w-0 rounded-3xl bg-white/70 border border-[#E8DCCB] p-5 sm:p-7 lg:sticky lg:top-28"
      >
        {mode === 'print' ? (
          use && perMetre ? (
            <>
              <Answer
                big={unit === 'g' ? `${show(use.metres)} m` : `${show(use.grams)} g`}
                small={unit === 'g' ? `of filament, weighing ${show(use.grams)} g` : `of filament, ${show(use.metres)} m long`}
              />
              <Rows
                rows={[
                  use.cost !== null && ['Filament cost', money(use.cost, currency)],
                  use.cost !== null && copies! > 1 && ['Cost of each', money(use.cost / copies!, currency)],
                  [
                    'One full spool is enough for',
                    use.printsPerSpool === 0
                      ? 'less than 1 print'
                      : `${use.printsPerSpool.toLocaleString()} ${use.printsPerSpool === 1 ? 'print' : 'prints'}`,
                  ],
                  use.spools > 1 && ['Spools to buy', use.spools.toLocaleString()],
                  ['One metre weighs', `${show(perMetre, 2)} g`],
                ]}
              />
              {use.cost !== null && (
                <p className="mt-4 text-sm text-[#6F6B63]">
                  This is the filament only. Power, printer wear and your time are not included.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-[#5A564E]">Fill in the numbers to see what the print uses.</p>
          )
        ) : left !== null && perMetre ? (
          left < 0 ? (
            <p className="text-sm text-[#5A564E]">
              The full weight is less than the empty spool. Check the two numbers.
            </p>
          ) : (
            <>
              <Answer big={`${show(left)} g left`} small={`about ${show(left / perMetre)} m`} />
              {next ? (
                <Rows
                  rows={[
                    ['Your next print', next <= left ? 'Should fit' : `Short by ${show(next - left)} g`],
                    next <= left && ['Left after it', `${show(left - next)} g`],
                  ]}
                />
              ) : null}
              <p className="mt-4 text-sm text-[#6F6B63]">
                Keep 10 to 20 g in hand. Scales and spool weights are never exact.
              </p>
            </>
          )
        ) : (
          <p className="text-sm text-[#5A564E]">
            Put the spool on a kitchen scale and type what it weighs.
          </p>
        )}
        <div className="mt-6 pt-6 border-t border-[#E8DCCB]">
          <p className="text-sm text-[#5A564E] mb-3">Have a 3D model but no weight yet?</p>
          <Link
            href="/tools/infill-calculator"
            className="block w-full text-center px-6 py-4 rounded-full bg-[#242321] text-[#F5F0E8] font-semibold hover:bg-[#49392E] transition-colors"
          >
            Work out its weight
          </Link>
          <Link
            href="/instant-quote"
            className="mt-3 block w-full text-center px-6 py-4 rounded-full border border-[#242321] font-semibold hover:bg-[#242321] hover:text-[#F5F0E8] transition-colors"
          >
            See the price to have us print it
          </Link>
        </div>
      </section>
    </div>
  );
}

function Answer({ big, small }: { big: string; small: string }) {
  return (
    <div className="mb-5">
      <p className="text-4xl font-semibold tracking-tight tabular-nums">{big}</p>
      <p className="mt-1 text-sm text-[#5A564E] tabular-nums">{small}</p>
    </div>
  );
}

function Rows({ rows }: { rows: ([string, ReactNode] | false)[] }) {
  return (
    <dl className="text-sm tabular-nums divide-y divide-[#E8DCCB] border-y border-[#E8DCCB]">
      {rows
        .filter((row): row is [string, ReactNode] => row !== false)
        .map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#5A564E]">{label}</dt>
            <dd className="font-medium text-right">{value}</dd>
          </div>
        ))}
    </dl>
  );
}
