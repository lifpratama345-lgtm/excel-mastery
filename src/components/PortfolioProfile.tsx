import { useState } from 'react';
import {
  Award,
  BadgeCheck,
  Check,
  CheckCircle2,
  Download,
  FileCheck2,
  Flame,
  Lock,
  LogIn,
  Target,
  Zap,
} from 'lucide-react';
import { MINI_PROJECT_BADGES } from '../data/curriculum';
import { MiniProjectBadge, UserProgress } from '../types/excel';
import { generateSpreadsheetDownload } from '../utils/formulaEvaluator';
import avatarNadia from '/src/assets/images/avatar_nadia_1797497500653.jpg';

interface PortfolioProfileProps {
  progress: UserProgress;
  userDisplayName: string | null;
  userEmail: string | null;
  onGoToRoadmap: () => void;
  onOpenAuth: () => void;
}

export function PortfolioProfile({
  progress,
  userDisplayName,
  userEmail,
  onGoToRoadmap,
  onOpenAuth,
}: PortfolioProfileProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const extraDone = progress.completedExerciseIds.filter(
    (id) => id !== 'ex-w1-1'
  ).length;
  const totalDone = Math.min(32, 10 + extraDone);
  const progressPercent = Math.min(100, Math.round((totalDone / 32) * 100));

  const accuracyPct =
    progress.totalAttempts > 0
      ? ((progress.correctAttempts / progress.totalAttempts) * 100).toFixed(1)
      : '94.2';

  const displayName = userDisplayName || 'Nadia Putri';

  const handleDownload = (badge: MiniProjectBadge) => {
    generateSpreadsheetDownload(
      badge.filename,
      badge.sheetTitle,
      badge.columns,
      badge.rows
    );
    setDownloadedId(badge.id);
    window.setTimeout(() => {
      setDownloadedId((current) => (current === badge.id ? null : current));
    }, 2200);
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      {/* Learner Identity Header */}
      <section className="bg-surface-card border border-border-neutral rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {imgFailed ? (
            <span className="w-16 h-16 rounded-full bg-emerald-primary text-on-emerald-primary font-headline text-xl font-bold flex items-center justify-center border-2 border-emerald-primary shrink-0">
              {displayName.slice(0, 2).toUpperCase()}
            </span>
          ) : (
            <img
              src={avatarNadia}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-16 h-16 rounded-full object-cover border-2 border-emerald-primary shrink-0"
            />
          )}
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-[28px] leading-[36px] font-bold tracking-tight text-on-surface">
                {displayName}
              </h1>
              <span className="bg-mint-tint text-on-mint-tint px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap">
                Beginner (Month 1)
              </span>
            </div>
            <p className="font-body text-sm text-on-surface-muted">
              {userEmail
                ? `Tersinkronisasi dengan Supabase (${userEmail})`
                : 'Finance & Operations Track • Bergabung Oktober 2026'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto shrink-0">
          {!userEmail && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 border border-emerald-primary bg-mint-soft text-emerald-deep hover:bg-mint-tint px-4 py-2.5 rounded-sm font-label text-sm font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Sinkronkan Akun</span>
            </button>
          )}
          <button
            type="button"
            onClick={onGoToRoadmap}
            className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] sm:min-h-0 bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest px-6 py-2.5 rounded-sm font-label text-sm font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
          >
            Lanjutkan Roadmap
          </button>
        </div>
      </section>

      {/* User Stats Overview (4 KPI Cards) */}
      <section
        aria-label="Statistik Belajar"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
      >
        <article className="bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col gap-2 h-full">
          <header className="flex items-center justify-between">
            <span className="font-label text-xs font-semibold text-on-surface-muted">
              Total XP
            </span>
            <span className="w-9 h-9 rounded-sm bg-mint-soft text-emerald-primary flex items-center justify-center">
              <Zap className="w-5 h-5 fill-current" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-[28px] leading-[36px] font-bold text-emerald-deep tabular-nums">
            {progress.xp.toLocaleString('en-US')} XP
          </p>
        </article>

        <article className="bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col gap-2 h-full">
          <header className="flex items-center justify-between">
            <span className="font-label text-xs font-semibold text-on-surface-muted">
              Daily Streak
            </span>
            <span className="w-9 h-9 rounded-sm bg-mint-soft text-emerald-primary flex items-center justify-center">
              <Flame className="w-5 h-5 fill-current" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-[28px] leading-[36px] font-bold text-emerald-deep tabular-nums">
            {progress.streakDays} Hari
          </p>
        </article>

        <article className="bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col gap-2 h-full">
          <header className="flex items-center justify-between">
            <span className="font-label text-xs font-semibold text-on-surface-muted">
              Modules Completed
            </span>
            <span className="w-9 h-9 rounded-sm bg-mint-soft text-emerald-primary flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-[28px] leading-[36px] font-bold text-emerald-deep tabular-nums">
            5 / 12
          </p>
        </article>

        <article className="bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col gap-2 h-full">
          <header className="flex items-center justify-between">
            <span className="font-label text-xs font-semibold text-on-surface-muted">
              Accuracy %
            </span>
            <span className="w-9 h-9 rounded-sm bg-mint-soft text-emerald-primary flex items-center justify-center">
              <Target className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-[28px] leading-[36px] font-bold text-emerald-deep tabular-nums">
            {accuracyPct}%
          </p>
        </article>
      </section>

      {/* Unlocked Mini-Project Badges + 3-Month Completion Certificate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Mini-Project Badges Grid */}
        <section
          aria-label="Portofolio Mini-Project"
          className="lg:col-span-7 flex flex-col gap-4"
        >
          <div>
            <h2 className="font-headline text-[22px] leading-[30px] font-bold tracking-tight text-on-surface">
              Mini-Project Badges
            </h2>
            <p className="font-body text-sm text-on-surface-muted">
              Unduh file latihan Excel yang sudah Anda selesaikan untuk
              portofolio kerja.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {MINI_PROJECT_BADGES.map((badge) => {
              const isDownloaded = downloadedId === badge.id;
              return (
                <article
                  key={badge.id}
                  className="bg-surface-card border border-border-neutral rounded-md p-6 flex flex-col justify-between gap-4 h-full"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-10 h-10 rounded-full bg-mint-tint text-emerald-deep flex items-center justify-center">
                        {badge.icon === 'award' ? (
                          <Award className="w-5 h-5" aria-hidden="true" />
                        ) : (
                          <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                        )}
                      </span>
                      <span className="bg-emerald-primary text-on-emerald-primary px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap">
                        Unlocked
                      </span>
                    </div>
                    <h3 className="font-headline text-lg font-semibold leading-[26px] text-on-surface">
                      {badge.title}
                    </h3>
                    <p className="font-body text-[13px] leading-[19px] text-on-surface-muted">
                      {badge.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownload(badge)}
                    className="inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] sm:min-h-0 bg-surface-card text-emerald-forest border border-emerald-primary hover:bg-mint-soft px-4 py-2.5 sm:py-2 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
                  >
                    {isDownloaded ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>File Terunduh!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>Download .xlsx Practice File</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* 3-Month Completion Certificate Preview Card */}
        <section
          aria-label="Sertifikat Kelulusan"
          className="lg:col-span-5 flex flex-col gap-4"
        >
          <div>
            <h2 className="font-headline text-[22px] leading-[30px] font-bold tracking-tight text-on-surface">
              3-Month Completion Certificate
            </h2>
            <p className="font-body text-sm text-on-surface-muted">
              Terbuka otomatis setelah menyelesaikan 12 minggu kurikulum.
            </p>
          </div>

          <article className="bg-emerald-deep text-on-emerald-deep border-2 border-gold-accent rounded-lg p-6 flex flex-col gap-6">
            <header className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 bg-gold-accent text-on-gold-accent px-2.5 py-1 rounded-full font-label text-xs font-semibold tabular-nums whitespace-nowrap">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Locked • {progressPercent}%</span>
              </span>
              <span className="font-mono text-xs text-gold-soft">
                ID: EM-2026-0842
              </span>
            </header>

            <div className="border border-gold-accent/50 bg-emerald-forest/60 rounded-md p-6 flex flex-col items-center text-center gap-2">
              <span className="w-12 h-12 rounded-full bg-gold-accent text-on-gold-accent flex items-center justify-center">
                <BadgeCheck className="w-6 h-6" aria-hidden="true" />
              </span>
              <span className="font-label text-xs font-semibold text-gold-soft uppercase tracking-wider">
                Certificate of Mastery
              </span>
              <h3 className="font-headline text-[22px] leading-[30px] font-bold text-on-emerald-deep">
                {displayName}
              </h3>
              <p className="font-body text-[13px] leading-[19px] text-mint-tint max-w-xs">
                Telah menyelesaikan program intensif Microsoft Excel Beginner to
                Expert (12 Minggu).
              </p>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-body text-[13px] text-mint-tint tabular-nums">
                7 minggu tersisa untuk klaim
              </span>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-0 bg-emerald-forest text-mint-tint px-4 py-2 rounded-sm font-label text-xs font-semibold opacity-75 cursor-not-allowed whitespace-nowrap"
              >
                Klaim Sertifikat
              </button>
            </footer>
          </article>
        </section>
      </div>
    </div>
  );
}
