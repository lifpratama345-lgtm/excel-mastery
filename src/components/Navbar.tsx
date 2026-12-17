import { useState } from 'react';
import { Flame, LayoutGrid, LogIn, LogOut, Zap } from 'lucide-react';
import { AppScreen } from '../types/excel';
import avatarNadia from '/src/assets/images/avatar_nadia_1797497500653.jpg';

interface NavbarProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  xp: number;
  streakDays: number;
  userEmail: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: AppScreen; label: string }[] = [
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'practice', label: 'Practice' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'profile', label: 'Profile' },
];

export function Navbar({
  activeScreen,
  onNavigate,
  xp,
  streakDays,
  userEmail,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <header className="bg-emerald-deep text-on-emerald-deep sticky top-0 z-30 border-b border-emerald-forest">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary rounded-sm cursor-pointer shrink-0"
          >
            <span className="w-9 h-9 rounded-sm bg-emerald-primary text-on-emerald-primary flex items-center justify-center shrink-0">
              <LayoutGrid className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="hidden sm:inline font-headline text-lg font-semibold tracking-tight text-on-emerald-deep whitespace-nowrap">
              ExcelMastery
            </span>
          </button>

          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2 rounded-sm font-label text-sm font-semibold transition-colors duration-120 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary ${
                    isActive
                      ? 'bg-emerald-forest text-on-emerald-deep'
                      : 'text-mint-tint hover:bg-emerald-forest hover:text-on-emerald-deep'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span
            role="status"
            className="inline-flex items-center gap-1 bg-emerald-forest text-on-emerald-forest px-2.5 py-1.5 rounded-full font-label text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap"
          >
            <Zap
              className="w-3.5 h-3.5 text-emerald-primary fill-emerald-primary"
              aria-hidden="true"
            />
            <span>{xp.toLocaleString('en-US')} XP</span>
          </span>

          <span
            role="status"
            className="hidden sm:inline-flex items-center gap-1 bg-emerald-forest text-on-emerald-forest px-2.5 py-1.5 rounded-full font-label text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap"
          >
            <Flame
              className="w-3.5 h-3.5 text-amber-accent fill-amber-accent"
              aria-hidden="true"
            />
            <span>{streakDays} Hari</span>
          </span>

          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Keluar (${userEmail})`}
              className="inline-flex items-center justify-center gap-1.5 bg-emerald-forest hover:bg-emerald-primary hover:text-on-emerald-primary text-mint-tint px-3 py-2 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center justify-center gap-1.5 bg-emerald-primary text-on-emerald-primary hover:bg-mint-tint px-3 py-2 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Masuk</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Profil Pengguna"
            className="flex items-center justify-center rounded-full shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary min-w-[40px] min-h-[40px]"
          >
            {imgFailed ? (
              <span className="w-9 h-9 rounded-full bg-emerald-primary text-on-emerald-primary font-headline text-xs font-bold flex items-center justify-center border-2 border-emerald-primary">
                NP
              </span>
            ) : (
              <img
                src={avatarNadia}
                alt="Nadia Putri"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-9 h-9 rounded-full object-cover border-2 border-emerald-primary"
              />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-emerald-forest bg-emerald-deep px-3 py-1.5 grid grid-cols-4 gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[40px] px-2 py-2 rounded-sm font-label text-xs font-semibold transition-colors whitespace-nowrap text-center cursor-pointer ${
                isActive
                  ? 'bg-emerald-forest text-on-emerald-deep'
                  : 'text-mint-tint hover:bg-emerald-forest/70'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
