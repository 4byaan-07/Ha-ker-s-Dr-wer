import { useState } from 'react';
import { Archive, Menu, Search, User, X } from 'lucide-react';
import { AppView } from '../types/library';
import { BrandName } from './BrandName';

interface HeaderProps {
  view: AppView;
  shelfCount: number;
  streakCount?: number;
  onNavigate: (view: AppView) => void;
  accountAvatarUrl?: string;
  accountName?: string;
  onOpenAccount?: () => void;
}

export function HackersDrawerLogo() {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2.5" y="3" width="23" height="22" rx="4" fill="#d01024" />
        <path
          d="M5.5 10.5H22.5M5.5 17.5H22.5"
          stroke="#0e0e10"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect x="11" y="5.8" width="6" height="2.2" rx="1.1" fill="#0e0e10" />
        <rect x="11" y="12.9" width="6" height="2.2" rx="1.1" fill="#0e0e10" />
        <circle cx="14" cy="21.2" r="1.4" fill="#0e0e10" />
      </svg>
      <span className="text-[19px] font-extrabold tracking-tight text-[#faf9f6]">
        <BrandName />
      </span>
    </span>
  );
}

export function Header({
  view,
  shelfCount,
  streakCount = 0,
  onNavigate,
  accountAvatarUrl = '',
  accountName = 'Guest',
  onOpenAccount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: AppView; active: boolean }[] = [
    { label: 'Library', target: { page: 'home' }, active: view.page === 'home' },
    {
      label: 'Browse',
      target: { page: 'browse' },
      active: view.page === 'browse' || view.page === 'new',
    },
    {
      label: 'Reports & CVE',
      target: { page: 'reports' },
      active: view.page === 'reports',
    },
    {
      label: 'Paths',
      target: { page: 'paths' },
      active: view.page === 'paths',
    },
  ];

  const handleNav = (target: AppView) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="relative z-30 w-full border-b border-white/10 px-5 sm:px-[4.45vw]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-3 focus:z-50 focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white focus:rounded"
      >
        Skip to content
      </a>

      <div className="flex h-16 sm:h-[72px] items-center justify-between gap-4 lg:gap-8">
        <a
          href="#home"
          aria-label="Ha¢ker's Dr@wer Home"
          onClick={(e) => {
            e.preventDefault();
            handleNav({ page: 'home' });
          }}
          className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#ff6573] focus-visible:outline-offset-4 rounded"
        >
          <HackersDrawerLogo />
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-[14px] text-[#bdbdc3]"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={`#${item.target.page}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.target);
              }}
              aria-current={item.active ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white hover:underline underline-offset-8 decoration-[#d01024] ${
                item.active ? 'text-white font-bold underline' : 'font-medium'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4 text-[14px] shrink-0">
          <a
            href="#search"
            onClick={(e) => {
              e.preventDefault();
              handleNav({ page: 'search' });
            }}
            aria-label="Search catalog"
            aria-current={view.page === 'search' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              view.page === 'search' ? 'text-white font-bold' : 'text-[#bdbdc3] font-medium'
            }`}
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Search</span>
          </a>


          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={`Account and settings (${accountName})`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 py-1 pl-1 pr-3 text-xs font-bold text-[#faf9f6] transition-colors hover:bg-[#232325]"
          >
            {accountAvatarUrl ? (
              <img
                src={accountAvatarUrl}
                alt=""
                className="h-7 w-7 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#232325]">
                <User className="h-4 w-4 text-[#bdbdc3]" aria-hidden="true" />
              </span>
            )}
            <span className="max-w-[90px] truncate">{accountName}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav({ page: 'shelf' })}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] text-xs font-bold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
              view.page === 'shelf'
                ? 'bg-[#faf9f6] text-[#111113]'
                : 'bg-[#d01024] hover:bg-[#e5192d] text-white'
            }`}
          >
            <Archive className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              My Drawer{shelfCount > 0 ? ` (${shelfCount})` : ''}
              {streakCount > 0 ? ` · ${streakCount}d` : ''}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#faf9f6] hover:bg-[#232325]"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden pb-5 pt-2 border-t border-white/10 flex flex-col gap-1.5"
        >
          {navItems.map((item) => (
            <a
              key={item.label}
              href={`#${item.target.page}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.target);
              }}
              className={`px-3 py-2.5 rounded-md text-[15px] ${
                item.active
                  ? 'bg-[#232325] text-white font-bold'
                  : 'text-[#bdbdc3] hover:text-white hover:bg-[#1a1a1d]'
              }`}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => { setMobileOpen(false); onOpenAccount?.(); }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[15px] text-[#faf9f6] hover:bg-[#1a1a1d] text-left"
          >
            {accountAvatarUrl ? (
              <img src={accountAvatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#232325]">
                <User className="h-4 w-4 text-[#bdbdc3]" aria-hidden="true" />
              </span>
            )}
            <span className="font-bold max-w-[140px] truncate">{accountName}</span>
            <span className="text-sm text-[#8e8e95]">Account &amp; Settings</span>
          </button>
          <div className="flex items-center gap-3 pt-2 mt-1 border-t border-white/10">
            <a
              href="#search"
              onClick={(e) => {
                e.preventDefault();
                handleNav({ page: 'search' });
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-md bg-[#18181b] text-[#faf9f6] text-sm font-medium"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Search</span>
            </a>
            <button
              type="button"
              onClick={() => handleNav({ page: 'shelf' })}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-md bg-[#d01024] text-white text-sm font-bold"
            >
              <Archive className="w-4 h-4" aria-hidden="true" />
              <span>My Drawer{shelfCount > 0 ? ` (${shelfCount})` : ''}</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
