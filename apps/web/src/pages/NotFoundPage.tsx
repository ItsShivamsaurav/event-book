import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Button } from '../components/common/Button';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-7xl items-center justify-center px-5 text-center lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-deep">404</p>
        <h1 className="mt-3 text-5xl font-semibold tracking-tight sm:text-6xl">Page not found</h1>
        <p className="mx-auto mt-5 max-w-md leading-7 text-ink/55">
          The page you are looking for may have moved or no longer exists.
        </p>
        <Link to="/" className="mt-8 inline-flex">
          <Button variant="secondary">
            <ArrowLeft className="mr-2" size={17} />
            Return home
          </Button>
        </Link>
      </div>
    </section>
  );
}
