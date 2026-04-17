'use client';

import { MobileSidebar } from './Sidebar';

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-6 lg:px-8 py-4 bg-surface/80 backdrop-blur-md border-b border-surface-border">
      <div className="flex items-center gap-3">
        {/* Mobile hamburger lives here */}
        <MobileSidebar />
        {/* Show logo text only on mobile (sidebar hidden) */}
        <span className="lg:hidden text-sm font-bold text-white">Datalysis</span>
      </div>

      <div className="hidden lg:block">
        <h1 className="text-sm font-semibold text-slate-300">
          Commercial Intelligence Platform
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent-green/10 border border-accent-green/20">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse-slow" />
          <span className="text-xs text-accent-green font-medium">Live</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-accent-purple flex items-center justify-center text-xs font-bold text-white">
          EN
        </div>
      </div>
    </header>
  );
}
