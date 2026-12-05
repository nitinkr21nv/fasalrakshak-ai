import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CellSignalLow, List, SignOut, UserCircle, WifiHigh, WifiSlash, X } from '@phosphor-icons/react';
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
    `px-3 py-2 text-sm font-medium transition-colors fr-ease duration-200 rounded-md whitespace-nowrap ${
      isActive
        ? 'bg-[#183B29] text-[#F7F5EC]'
        : 'text-[#202820] hover:bg-[#DDE8C9]/70 hover:text-[#183B29]'
    }`;

  async function handleLogout() {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EC] text-[#202820]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#183B29] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F7F5EC]"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-[#D5DEC6] bg-[#F7F5EC]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <BrandMark className="h-9 w-9 shrink-0" />
            <div>
              <div className="font-['Manrope'] text-base font-bold tracking-tight text-[#183B29]">
                FasalRakshak AI
              </div>
              <div className="hidden text-[11px] font-medium text-[#647D42] sm:block">
                Bihar Crop Health Assistant
              </div>
            </div>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold ${
                isOnline
                  ? 'bg-[#DDE8C9]/70 text-[#183B29]'
                  : 'bg-amber-100 text-amber-950'
              }`}
              title={isOnline ? 'Connected' : 'Offline mode active'}
            >
              {isOnline ? <WifiHigh size={14} /> : <WifiSlash size={14} />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </span>
            <button
              type="button"
              onClick={toggleLowDataMode}
              aria-pressed={lowDataMode}
              title="Toggle low-data mode to guard large model downloads"
              className={`inline-flex min-h-[34px] items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                lowDataMode
                  ? 'border-[#183B29] bg-[#183B29] text-[#F7F5EC]'
                  : 'border-[#D5DEC6] bg-white text-[#202820]'
              }`}
            >
              <CellSignalLow size={14} />
              <span>{lowDataMode ? 'Low-Data On' : 'Low-Data'}</span>
            </button>
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#183B29]/25 bg-white px-3.5 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]/60"
                >
                  <UserCircle size={18} />
                  <span>{profile?.role === 'shopkeeper' ? 'Shop Console' : 'Dashboard'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-[#202820] hover:bg-[#DDE8C9]/60 cursor-pointer"
                >
                  <SignOut size={16} />
                  <span>Log out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex min-h-[40px] items-center rounded-md px-3.5 py-2 text-sm font-semibold text-[#183B29] hover:bg-[#DDE8C9]/60"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex min-h-[40px] items-center rounded-md bg-[#183B29] px-4 py-2 text-sm font-semibold text-[#F7F5EC] hover:bg-[#23523A]"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#D5DEC6] bg-white text-[#183B29] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X size={22} /> : <List size={22} />}
          </button>
        </div>

        {/* Full-height Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#D5DEC6] bg-[#F7F5EC] px-4 py-5 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `min-h-[44px] flex items-center rounded-md px-3.5 py-2.5 text-base font-medium ${
                      isActive
                        ? 'bg-[#183B29] text-[#F7F5EC]'
                        : 'text-[#202820] hover:bg-[#DDE8C9]/70'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="my-2 border-t border-[#D5DEC6]" />
              <div className="flex items-center justify-between px-3.5 py-2 text-xs">
                <span className="font-semibold text-[#183B29]">
                  {isOnline ? 'Network: Online' : 'Network: Offline'}
                </span>
                <button
                  type="button"
                  onClick={toggleLowDataMode}
                  className="rounded border border-[#D5DEC6] bg-white px-2.5 py-1 font-semibold text-[#183B29] cursor-pointer"
                >
                  {lowDataMode ? 'Low-Data: On' : 'Low-Data: Off'}
                </button>
              </div>
              {user ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[44px] flex items-center rounded-md bg-white border border-[#D5DEC6] px-3.5 py-2.5 text-base font-semibold text-[#183B29]"
                  >
                    {profile?.role === 'shopkeeper' ? 'Shopkeeper Console' : 'Farmer Dashboard'}
                  </Link>
                  {profile?.role !== 'shopkeeper' && (
                    <Link
                      to="/recovery"
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[44px] flex items-center rounded-md px-3.5 py-2.5 text-base font-medium text-[#202820]"
                    >
                      Recovery Tracker
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="min-h-[44px] flex items-center rounded-md px-3.5 py-2.5 text-left text-base font-medium text-[#8C2D19] cursor-pointer"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-md border border-[#183B29] bg-white px-3 py-2 text-sm font-semibold text-[#183B29]"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="min-h-[44px] flex items-center justify-center rounded-md bg-[#183B29] px-3 py-2 text-sm font-semibold text-[#F7F5EC]"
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

      <footer className="border-t border-[#D5DEC6] bg-[#183B29] text-[#F7F5EC]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-8 w-8" />
              <span className="font-['Manrope'] text-lg font-bold tracking-tight">
                FasalRakshak AI
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#DDE8C9]">
              Detect Early. Treat Smart. Save Your Harvest. Built for Bihar farmers and local
              agricultural input dealers using on-device ONNX inference and deterministic ICAR and
              BAU Sabour crop care guidance.
            </p>
            <p className="mt-4 text-xs text-[#DDE8C9]/80">
              Screening guidance does not replace inspection by a qualified Krishi Vigyan Kendra
              (KVK) agronomist.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#DDE8C9]">
              Platform
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/diagnose" className="hover:text-[#DDE8C9]">
                  AI Crop Doctor
                </Link>
              </li>
              <li>
                <Link to="/shops" className="hover:text-[#DDE8C9]">
                  Local Agri-Shop Connect
                </Link>
              </li>
              <li>
                <Link to="/crops" className="hover:text-[#DDE8C9]">
                  Supported Crops
                </Link>
              </li>
              <li>
                <Link to="/experts" className="hover:text-[#DDE8C9]">
                  Bihar KVK Clinics
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#DDE8C9]">
              Guidance & Accounts
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/learn" className="hover:text-[#DDE8C9]">
                  Safe Treatment Guide
                </Link>
              </li>
              <li>
                <Link to="/about-ai" className="hover:text-[#DDE8C9]">
                  Honest AI & Calibration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#DDE8C9]">
                  Farmer & Shopkeeper Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-[#DDE8C9]">
                  Register Shop or Farm
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#DDE8C9]/80 sm:px-6">
          FasalRakshak AI · Powered locally by Sarox Plangton 2.0 (Apache 2.0) · Photos remain on
          your device
        </div>
      </footer>
    </div>
  );
}
