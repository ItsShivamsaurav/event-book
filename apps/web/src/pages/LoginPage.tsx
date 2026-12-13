import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ErrorState } from '../components/common/States';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../utils/api-errors';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const { completeLogin } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!email) nextErrors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    setApiError('');
    try {
      const response = await authService.login({ email, password });
      completeLogin(response.data);
      if (!response.data.accessToken && !response.data.token) {
        notify('The server did not return an authentication session.', 'error');
        return;
      }
      notify('You are signed in.', 'success');
      const state = location.state as { from?: { pathname?: string } } | null;
      const role = response.data.user?.role?.toUpperCase();
      navigate(state?.from?.pathname ?? (role === 'ADMIN' ? '/admin' : '/'), { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-7xl items-center justify-center px-5 py-12 lg:px-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-ink/10 bg-white shadow-[0_20px_70px_rgba(6,10,30,.07)] lg:grid-cols-2">
        <div className="hidden min-h-96 flex-col justify-between bg-teal-deep p-8 text-white lg:flex">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">EventBook</p>
          <div>
            <p className="font-display text-4xl leading-tight">Your next experience is waiting.</p>
            <p className="mt-4 text-sm leading-6 text-white/65">
              Sign in to manage your bookings and discover upcoming events.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="p-7 sm:p-10">
          <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-sm text-ink/55">Sign in to your EventBook account.</p>
          <div className="mt-8 space-y-5">
            <Input
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={errors.email}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={errors.password}
              placeholder="Enter your password"
            />
          </div>
          {apiError && (
            <div className="mt-5">
              <ErrorState message={apiError} />
            </div>
          )}
          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Log in'}
          </Button>
          <p className="mt-6 text-center text-sm text-ink/55">
            New to EventBook?{' '}
            <Link to="/register" className="font-semibold text-teal-deep hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
