import { CalendarDays } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-ink/55 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-ink">
          <CalendarDays size={18} />
          EventBook
        </div>
        <p>Discover events. Book tickets. Create experiences.</p>
      </div>
    </footer>
  );
}
