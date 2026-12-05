import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CellSignalLow,
  List,
  SignOut,
  UserCircle,
  WifiHigh,
  WifiSlash,
  X,
} from '@phosphor-icons/react';
import { BrandMark } from '../ui/BrandMark';
import { useAuth } from '../../features/auth/AuthContext';
import { useNetworkAndData } from '../../hooks/useNetworkAndData';

const PUBLIC_NAV = [
  { to: '/diagnose', label: 'Crop Doctor' },
  { to: '/shops', label: 'Agri-Shop Connect' },
  { to: '/crops', label: 'Crops' },
  { to: '/experts', label: 'KVK Clinics' },
  { to: '/learn', label: 'Safe Care' },
  { to: '/about-ai', label: 'About AI' },
];

export function Shell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const { isOnline, lowDataMode, toggleLowDataMode } = useNetworkAndData();
  const navigate = useNavigate();

  const dashboardPath = profile?.role === 'shopkeeper' ? '/shopkeeper' : '/dashboard';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 text-sm font-medium transition-colors fr-ease duration-200 rounded-full whitespace-nowrap ${
      isActive
        ? 'bg-white/15 text-[#D4F45B]'
        : 'text-[#F5F5ED]/85 hover:bg-white/10 hover:text-white'
    }`;

  async function handleLogout() {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5ED] text-[#101810]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#D4F45B] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#101810]"
      >
        Skip to content
      </a>

      {/* Floating Dark Capsule Navigation Bar */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#101810]/90 px-3.5 py-2.5 text-[#F5F5ED] shadow-lg backdrop-blur-md sm:px-5">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark className="h-8 w-8 shrink-0" />
            <div className="leading-tight">
              <div className="font-['Manrope'] text-sm font-bold tracking-tight text-white sm:text-base">
                FasalRakshak AI
              </div>
              <div className="hidden text-[10px] font-medium text-[#D4F45B]/90 sm:block">
                AgriTech Bihar
              </div>
            </div>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {PUBLIC_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isOnline
                  ? 'bg-[#183B29] text-[#D4F45B]'
                  : 'bg-amber-400/20 text-amber-200'
              }`}
              title={isOnline ? 'Connected' : 'Offline mode active'}
            >
              {isOnline ? <WifiHigh size={13} /> : <WifiSlash size={13} />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </span>

            <button
              type="button"
              onClick={toggleLowDataMode}
              aria-pressed={lowDataMode}
              title="Toggle low-data mode to confirm 19.5 MB model download"
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                lowDataMode
                  ? 'border-[#D4F45B] bg-[#D4F45B]/15 text-[#D4F45B]'
                  : 'border-white/15 bg-white/5 text-[#F5F5ED]/80 hover:bg-white/10'
              }`}
            >
              <CellSignalLow size={13} />
              <span>{lowDataMode ? 'Low-Data On' : 'Low-Data'}</span>
            </button>

            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#D4F45B] px-4 py-1.5 text-xs font-semibold text-[#101810] hover:bg-[#c8eb43]"
                >
                  <UserCircle size={16} />
                  <span>{profile?.role === 'shopkeeper' ? 'Shop Console' : 'Dashboard'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F5F5ED] hover:bg-white/10 cursor-pointer"
                >
                  <SignOut size={14} />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[38px] items-center rounded-full px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex min-h-[38px] items-center rounded-full bg-[#D4F45B] px-4 py-1.5 text-xs font-semibold text-[#101810] hover:bg-[#c8eb43]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X size={20} /> : <List size={20} />}
          </button>
        </div>

        {/* Full-Height Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="mt-2 rounded-2xl border border-white/15 bg-[#101810]/98 p-4 text-[#F5F5ED] shadow-2xl backdrop-blur-lg lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[44px] flex items-center rounded-xl px-3.5 py-2.5 text-base font-medium ${
                      isActive ? 'bg-white/15 text-[#D4F45B]' : 'text-[#F5F5ED] hover:bg-white/10'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="my-2 border-t border-white/10" />
              <div className="flex items-center justify-between px-3 py-2 text-xs">
                <span className="font-semibold text-[#D4F45B]">
                  {isOnline ? 'Network: Online' : 'Network: Offline'}
                </span>
                <button
                  type="button"
                  onClick={toggleLowDataMode}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-semibold text-white cursor-pointer"
                >
                  {lowDataMode ? 'Low-Data: On' : 'Low-Data: Off'}
                </button>
              </div>
              {user ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-full bg-[#D4F45B] px-4 py-2.5 text-sm font-semibold text-[#101810]"
                  >
                    {profile?.role === 'shopkeeper' ? 'Shopkeeper Console' : 'Farmer Dashboard'}
                  </Link>
                  {profile?.role !== 'shopkeeper' && (
                    <Link
                      to="/recovery"
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[44px] flex items-center rounded-xl px-3.5 py-2 text-sm font-medium text-[#F5F5ED]"
                    >
                      Recovery Tracker
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="min-h-[44px] flex items-center rounded-xl px-3.5 py-2 text-left text-sm font-medium text-red-300 cursor-pointer"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-full border border-white/25 px-3 py-2 text-sm font-semibold text-white"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-full bg-[#D4F45B] px-3 py-2 text-sm font-semibold text-[#101810]"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-white/10 bg-[#101810] text-[#F5F5ED]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-8 w-8" />
              <span className="font-['Manrope'] text-lg font-bold tracking-tight text-white">
                FasalRakshak AI
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#F5F5ED]/75">
              Protect Your Crops. Empower Your Harvest. Built for Bihar farmers and local
              agricultural input dealers using private browser ONNX screening and ICAR and BAU
              Sabour crop care guidance.
            </p>
            <p className="mt-4 text-xs text-[#F5F5ED]/55">
              Screening results support decision making and do not replace inspection by a district
              Krishi Vigyan Kendra (KVK) agronomist.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#D4F45B]">
              Platform
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#F5F5ED]/80">
              <li>
                <Link to="/diagnose" className="hover:text-[#D4F45B]">
                  AI Crop Doctor
                </Link>
              </li>
              <li>
                <Link to="/shops" className="hover:text-[#D4F45B]">
                  Local Agri-Shop Connect
                </Link>
              </li>
              <li>
                <Link to="/crops" className="hover:text-[#D4F45B]">
                  Supported Crops
                </Link>
              </li>
              <li>
                <Link to="/experts" className="hover:text-[#D4F45B]">
                  Bihar KVK Clinics
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#D4F45B]">
              Guidance & Accounts
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#F5F5ED]/80">
              <li>
                <Link to="/learn" className="hover:text-[#D4F45B]">
                  Safe Care & IPM
                </Link>
              </li>
              <li>
                <Link to="/about-ai" className="hover:text-[#D4F45B]">
                  Honest AI & Calibration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#D4F45B]">
                  Farmer & Shopkeeper Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#D4F45B]">
                  Register Farm or Shop
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#F5F5ED]/60 sm:px-6">
          FasalRakshak AI · Sarox Plangton 2.0 (Apache 2.0) · On-Device Privacy · English
        </div>
      </footer>
    </div>
  );
}
