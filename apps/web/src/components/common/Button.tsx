import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'border-ink bg-ink text-white hover:bg-primary hover:text-ink hover:border-primary',
    secondary: 'border-ink/15 bg-white text-ink hover:border-ink/40',
    ghost: 'border-transparent bg-transparent text-ink hover:bg-ink/5',
    danger: 'border-red-700 bg-red-700 text-white hover:bg-red-800',
  };
  return (
    <button
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center rounded-md border px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
