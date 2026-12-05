import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BIHAR_DISTRICTS } from '../../data/biharDistricts';
import { supabase } from '../../services/database/supabaseClient';
import { useAuth } from './AuthContext';
import { usePageMeta } from '../../hooks/usePageMeta';
import type { UserRole } from '../../types/database';

export function SignupPage() {
  usePageMeta('Create Account', 'Register as a Bihar farmer or local agricultural shopkeeper.');
  const [params] = useSearchParams();
  const initialRole: UserRole = params.get('role') === 'shopkeeper' ? 'shopkeeper' : 'farmer';

  const navigate = useNavigate();
  const { refreshProfile } = useAuth();

  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [district, setDistrict] = useState('Patna');
  const [block, setBlock] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    if (!supabase) {
      setError('Authentication service is not configured.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            role,
            full_name: fullName.trim(),
            district,
            block: block.trim() || null,
            phone: phone.trim() || null,
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (signUpError) {
        if (signUpError.message.toLowerCase().includes('rate limit')) {
          setError(
            'Email verification rate limit reached on the auth server. Please wait a few minutes before creating another account, or log in with an existing confirmed account.',
          );
        } else {
          setError(signUpError.message);
        }
        return;
      }

      if (data.session) {
        await refreshProfile();
        navigate(role === 'shopkeeper' ? '/shopkeeper' : '/dashboard', { replace: true });
      } else {
        setConfirmationSent(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-[#D5DEC6] bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#647D42]">
          Join FasalRakshak AI
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#183B29]">Create your account</h1>
        <p className="mt-1.5 text-sm text-[#202820]/75">
          Guest crop screening works without an account. Register to save reports, track recovery,
          or manage a local agri-shop.
        </p>

        {confirmationSent ? (
          <div className="mt-6 rounded-lg border border-[#D5DEC6] bg-[#DDE8C9]/50 p-5 text-sm text-[#183B29]">
            <h2 className="font-bold">Confirm your email address</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#202820]">
              We sent a verification link to <strong>{email}</strong>. Open the link in your email
              and then log in to access your {role === 'shopkeeper' ? 'Shopkeeper Console' : 'Farmer Dashboard'}.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex min-h-[40px] items-center rounded-md bg-[#183B29] px-4 py-2 text-xs font-semibold text-[#F7F5EC]"
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSignup} className="mt-5 space-y-4">
            {/* Role Toggle */}
            <div>
              <span className="block text-xs font-semibold text-[#183B29]">Account Type</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole('farmer')}
                  className={`min-h-[44px] rounded-md border px-3 py-2 text-sm font-semibold cursor-pointer ${
                    role === 'farmer'
                      ? 'border-[#183B29] bg-[#183B29] text-[#F7F5EC]'
                      : 'border-[#D5DEC6] bg-[#F7F5EC] text-[#183B29]'
                  }`}
                >
                  Bihar Farmer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('shopkeeper')}
                  className={`min-h-[44px] rounded-md border px-3 py-2 text-sm font-semibold cursor-pointer ${
                    role === 'shopkeeper'
                      ? 'border-[#183B29] bg-[#183B29] text-[#F7F5EC]'
                      : 'border-[#D5DEC6] bg-[#F7F5EC] text-[#183B29]'
                  }`}
                >
                  Agri-Shopkeeper
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="signup-name" className="block text-xs font-semibold text-[#183B29]">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rajesh Kumar Singh"
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="signup-district" className="block text-xs font-semibold text-[#183B29]">
                  Bihar District
                </label>
                <select
                  id="signup-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820]"
                >
                  {BIHAR_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="signup-block" className="block text-xs font-semibold text-[#183B29]">
                  Block / Town (Optional)
                </label>
                <input
                  id="signup-block"
                  type="text"
                  value={block}
                  onChange={(e) => setBlock(e.target.value)}
                  placeholder="e.g. Sabour / Danapur"
                  className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-phone" className="block text-xs font-semibold text-[#183B29]">
                Phone Number (Optional)
              </label>
              <input
                id="signup-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820]"
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-semibold text-[#183B29]">
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820]"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-semibold text-[#183B29]">
                Password (min 6 characters)
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#D5DEC6] bg-[#F7F5EC] px-3 py-2.5 text-sm text-[#202820]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] w-full rounded-md bg-[#183B29] px-4 py-2.5 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A] disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? 'Creating Account...'
                : role === 'shopkeeper'
                  ? 'Create Shopkeeper Account'
                  : 'Create Farmer Account'}
            </button>
          </form>
        )}

        <div className="mt-5 border-t border-[#D5DEC6] pt-4 text-center text-xs">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#183B29] hover:underline">
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
}
