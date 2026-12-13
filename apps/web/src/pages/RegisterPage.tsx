import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { ErrorState } from '../components/common/States';
import { useToast } from '../contexts/ToastContext';
import { authService } from '../services/auth.service';
import { getApiErrorMessage } from '../utils/api-errors';

export function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'USER' as 'USER' | 'ADMIN',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email) nextErrors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (form.confirmPassword !== form.password)
      nextErrors.confirmPassword = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    setApiError('');
    try {
      await authService.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });
      notify('Registration completed. You can now log in.', 'success');
      navigate('/login', { replace: true });
    } catch (error) {
      setApiError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  const update = (field: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  return (
    <section className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-7xl items-center justify-center px-5 py-12 lg:px-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-ink/10 bg-white shadow-[0_20px_70px_rgba(6,10,30,.07)] lg:grid-cols-2">
        <div className="hidden min-h-[560px] flex-col justify-between bg-primary p-8 text-ink lg:flex">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-deep">
            Create your account
          </p>
          <div>
            <p className="font-display text-4xl leading-tight">
              Make every event easier to find and join.
            </p>
            <p className="mt-4 text-sm leading-6 text-ink/65">
              Register once and keep your bookings organized in one place.
            </p>
          </div>
        </div>
        <form onSubmit={submit} className="p-7 sm:p-10">
          <h1 className="text-3xl font-semibold tracking-tight">Create account</h1>
          <p className="mt-2 text-sm text-ink/55">Start booking memorable experiences.</p>
          <div className="mt-7 space-y-4">
            <Input
              label="Full name"
              name="name"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              error={errors.name}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              error={errors.email}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              error={errors.password}
            />
            <Input
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={(event) => update('confirmPassword', event.target.value)}
              error={errors.confirmPassword}
            />
            <label className="block text-sm font-semibold text-ink">
              <span>Account role</span>
              <select
                value={form.role}
                onChange={(event) => update('role', event.target.value)}
                className="mt-2 h-12 w-full rounded-md border border-ink/15 bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              >
                <option value="USER">User</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
          </div>
          {apiError && (
            <div className="mt-5">
              <ErrorState message={apiError} />
            </div>
          )}
          <Button type="submit" className="mt-6 w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </Button>
          <p className="mt-6 text-center text-sm text-ink/55">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-teal-deep hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
