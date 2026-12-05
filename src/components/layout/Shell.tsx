import { NavLink, Outlet } from 'react-router-dom';
import { Leaf, MapPin, BookOpen } from '@phosphor-icons/react';

export function Shell() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#15803D] text-white'
        : 'text-[#14532D] hover:bg-[#DCFCE7]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F0FDF4] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-[#BBF7D0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#15803D] text-white">
              <Leaf size={20} weight="fill" />
            </span>
            <div>
              <div className="text-base font-bold tracking-tight text-[#14532D]">
                FasalRakshak AI
              </div>
              <div className="text-xs font-medium text-[#475569]">
                Detect Early. Treat Smart. Save Your Harvest.
              </div>
            </div>
          </NavLink>

          <nav aria-label="Primary" className="flex items-center gap-1.5">
            <NavLink to="/" end className={linkClass}>
              <Leaf size={16} />
              <span>Crop Doctor</span>
            </NavLink>
            <NavLink to="/shops" className={linkClass}>
              <MapPin size={16} />
              <span>Bihar KVK & Shops</span>
            </NavLink>
            <NavLink to="/guide" className={linkClass}>
              <BookOpen size={16} />
              <span>Supported Crops</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#BBF7D0] bg-white px-4 py-5 text-xs text-[#475569]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            FasalRakshak AI runs Sarox Plangton 2.0 (Apache 2.0) privately inside your browser.
            Screening results are decision support, not a substitute for an agronomist.
          </p>
          <p className="font-mono-data text-[#14532D]">
            Offline-capable · Zero photo uploads · English-only
          </p>
        </div>
      </footer>
    </div>
  );
}
