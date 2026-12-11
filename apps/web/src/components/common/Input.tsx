import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const inputId = id ?? props.name;
  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={inputId}
        className={`min-h-11 w-full rounded-md border bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-ink/35 focus:border-primary focus:ring-2 focus:ring-primary/25 ${error ? 'border-red-500' : 'border-ink/15'} ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
