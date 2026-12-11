import { AlertCircle, LoaderCircle, SearchX } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink/60">
      <LoaderCircle className="animate-spin" size={20} />
      {label}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-ink/15 bg-white px-6 py-14 text-center">
      <SearchX className="mx-auto mb-4 text-ink/35" size={28} />
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-ink/55">{description}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <AlertCircle className="mt-0.5 shrink-0" size={18} />
      <span>{message}</span>
    </div>
  );
}
