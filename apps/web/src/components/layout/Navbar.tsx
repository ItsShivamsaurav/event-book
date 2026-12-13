import { CalendarDays, Menu, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../common/Button';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const linkClass = 'text-sm font-medium text-ink/65 transition hover:text-ink';
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-canvas/95 backdrop-blur">
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8"
        aria-label="Primary navigation"
      >
        <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-ink">
            <CalendarDays size={19} />
          </span>
          EventBook
        </Link>
        <div className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/?view=explore" className={linkClass}>
            Explore Events
          </NavLink>
          {isAuthenticated && ['admin', 'ADMIN'].includes(user?.role ?? '') && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}
          {isAuthenticated && ['user', 'USER'].includes(user?.role ?? '') && (
            <NavLink to="/my-bookings" className={linkClass}>
              My Bookings
            </NavLink>
          )}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {!isAuthenticated ? (
            <>
              <Link to="/login">
                <Button variant="ghost">Log in</Button>
              </Link>
              <Link to="/register">
                <Button>Register</Button>
              </Link>
            </>
          ) : (
            <>
              <span className="flex items-center gap-2 text-sm">
                <UserRound size={17} />
                {user?.name ?? 'Account'}
              </span>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </>
          )}
        </div>
        <button
          className="rounded-md p-2 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-ink/10 px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <Link to="/">Home</Link>
            <Link to="/?view=explore">Explore Events</Link>
            {isAuthenticated && ['admin', 'ADMIN'].includes(user?.role ?? '') && (
              <Link to="/admin">Admin Dashboard</Link>
            )}
            {isAuthenticated && ['user', 'USER'].includes(user?.role ?? '') && (
              <Link to="/my-bookings">My Bookings</Link>
            )}
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
      )}
    </header>
  );
}
