'use client';

import { useId, useState } from 'react';
import { parseDecimal } from '@/lib/filament';

export function ChoiceRow<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  hint,
}: {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint?: string;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold mb-2">{legend}</legend>
      <div className="flex gap-2">
        {options.map((option) => (
          <label key={option.value} className="flex-1 min-w-0 cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="block text-center text-sm py-2.5 rounded-xl border border-[#D4C5B0] bg-white hover:border-[#242321] transition-colors peer-checked:bg-[#242321] peer-checked:border-[#242321] peer-checked:text-[#F5F0E8] peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-[#242321]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {hint && <p className="mt-2 text-sm text-[#6F6B63]">{hint}</p>}
    </fieldset>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  // Kept as text so the box can be cleared while typing a new number
  const [text, setText] = useState(String(value));
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-2">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={text}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, '').slice(0, 6);
          const next = Number(digits);
          if (digits === '' || next < min) {
            setText(digits);
            return;
          }
          const allowed = Math.min(next, max);
          setText(String(allowed));
          onChange(allowed);
        }}
        onBlur={() => setText(String(value))}
        className="w-full px-4 py-2.5 bg-white rounded-xl border border-[#D4C5B0] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#242321]"
      />
    </div>
  );
}

/** A number that can have decimals, and can be left empty. Empty or unusable text gives null. */
export function DecimalField({
  label,
  value,
  min = 0,
  max,
  unit,
  hint,
  onChange,
}: {
  label: string;
  value: number | null;
  min?: number;
  max: number;
  /** Shown inside the box, such as "g" */
  unit?: string;
  hint?: string;
  onChange: (value: number | null) => void;
}) {
  const id = useId();
  const [text, setText] = useState(value === null ? '' : String(value));
  const [isBad, setIsBad] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={min < 0 ? 'text' : 'decimal'}
          value={text}
          aria-invalid={isBad}
          aria-describedby={isBad || hint ? `${id}-hint` : undefined}
          onChange={(event) => {
            const next = event.target.value.replace(min < 0 ? /[^\d.,-]/g : /[^\d.,]/g, '').slice(0, 12);
            setText(next);
            const number = parseDecimal(next);
            const isGood = number !== null && number >= min && number <= max;
            setIsBad(next !== '' && next !== '-' && !isGood);
            onChange(isGood ? number : null);
          }}
          className={`w-full pl-4 ${unit ? 'pr-12' : 'pr-4'} py-2.5 bg-white rounded-xl border text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#242321] ${
            isBad ? 'border-red-600' : 'border-[#D4C5B0]'
          }`}
        />
        {unit && (
          <span aria-hidden="true" className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#6F6B63]">
            {unit}
          </span>
        )}
      </div>
      {(isBad || hint) && (
        <p id={`${id}-hint`} className={`mt-1.5 text-sm ${isBad ? 'text-red-700' : 'text-[#6F6B63]'}`}>
          {isBad ? `Use a number from ${min.toLocaleString()} to ${max.toLocaleString()}.` : hint}
        </p>
      )}
    </div>
  );
}
