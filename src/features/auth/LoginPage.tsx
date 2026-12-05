import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../services/database/supabaseClient';
import { useAuth } from './AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import { PageBanner } from '../../components/ui/Primitives';

export function LoginPage() {
  usePageMeta('Log in', 'Log in to your FasalRakshak AI farmer or shopkeeper account.');
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fromPath = (location.state as { from?: string } | null)?.from;

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setError('Authentication service is not configured.');
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      if (!data.user) {
        setError('Could not establish session.');
        return;
      }
      const loadedProfile = await refreshProfile();
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else if (loadedProfile?.role === 'shopkeeper') {
        navigate('/shopkeeper', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    if (!email.trim()) {
      setError('Enter your registered email address first.');
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/login`,
      });
      if (resetError) {
        setError(resetError.message);
      } else {
        setNotice('Password reset instructions sent. Check your inbox.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageBanner
        eyebrow="FasalRakshak Account"
        title={resetMode ? 'Reset Your Password' : 'Log In to Your Account'}
        description={
          resetMode
            ? 'Enter your email address to receive a password reset link.'
            : 'Access saved crop reports, recovery logs, or your shopkeeper console.'
        }
      />
      <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#D9DFCE] bg-white p-6 sm:p-8">

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 rounded-lg border border-[#D5DEC6] bg-[#DDE8C9]/60 p-3 text-xs font-medium text-[#183B29]">
            {notice}
          </div>
        )}

        <form onSubmit={resetMode ? handleResetPassword : handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#183B29]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820] focus:border-[#183B29] focus:outline-none"
            />
          </div>

          {!resetMode && (
            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#183B29]">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820] focus:border-[#183B29] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] w-full rounded-full bg-[#183B29] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#101810] disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Please wait...' : resetMode ? 'Send Reset Link' : 'Log in'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-[#D9DFCE] pt-4 text-xs">
          <button
            type="button"
            onClick={() => {
              setResetMode((prev) => !prev);
              setError(null);
              setNotice(null);
            }}
            className="font-semibold text-[#183B29] hover:underline cursor-pointer"
          >
            {resetMode ? 'Back to login' : 'Forgot password?'}
          </button>
          <Link to="/signup" className="font-semibold text-[#183B29] hover:underline">
            Create an account →
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
