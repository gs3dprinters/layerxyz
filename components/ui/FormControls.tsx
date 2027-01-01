'use client';

import { useId, useState } from 'react';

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
