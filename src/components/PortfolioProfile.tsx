import { ChangeEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  BadgeCheck,
  BarChart3,
  Boxes,
  Camera,
  Check,
  CheckCircle2,
  Download,
  FileCheck2,
  Flame,
  GraduationCap,
  Loader2,
  Lock,
  LogIn,
  PiggyBank,
  Target,
  Trash2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { MINI_PROJECT_BADGES } from '../data/curriculum';
import {
  getLearningTrackOption,
  isBadgeRecommendedForTrack,
  sortBadgesForTrack,
} from '../data/learningTracks';
import {
  deleteProfileAvatar,
  uploadProfileAvatar,
} from '../services/supabaseData';
import {
  CurriculumModule,
  LearningTrack,
  MiniProjectBadge,
  UserProgress,
} from '../types/excel';
import { downloadMiniProjectXlsx } from '../utils/excelWorkbookGenerator';
import { UserAvatar } from './UserAvatar';

interface PortfolioProfileProps {
  modules: CurriculumModule[];
  progress: UserProgress;
  userId: string | null;
  userDisplayName: string | null;
  userEmail: string | null;
  avatarUrl: string | null;
  learningTrack?: LearningTrack | null;
  onAvatarUpdated: (newUrl: string | null) => void;
  onGoToRoadmap: () => void;
  onOpenAuth: () => void;
}

export function PortfolioProfile({
  modules,
  progress,
  userId,
  userDisplayName,
  userEmail,
  avatarUrl,
  learningTrack = null,
  onAvatarUpdated,
  onGoToRoadmap,
  onOpenAuth,
}: PortfolioProfileProps) {
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const isAvatarBusy = isUploading || isDeleting;

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalDone = Math.min(32, progress.completedExerciseIds.length);
  const progressPercent = Math.min(100, Math.round((totalDone / 32) * 100));

  const accuracyPct =
    progress.totalAttempts > 0
      ? Number(
          ((progress.correctAttempts / progress.totalAttempts) * 100).toFixed(1)
        ).toString()
      : progress.completedExerciseIds.length > 0
        ? '100'
        : '0';

  const totalModulesCount = modules.length || 12;
  const completedModulesCount = modules.filter(
    (mod) =>
      mod.exerciseIds.length > 0 &&
      mod.exerciseIds.every((id) => progress.completedExerciseIds.includes(id))
  ).length;
  const remainingModulesCount = Math.max(
    0,
    totalModulesCount - completedModulesCount
  );

  const levelBadgeLabel =
    completedModulesCount >= 8
      ? 'Expert (Month 3)'
      : completedModulesCount >= 4
        ? 'Intermediate (Month 2)'
        : 'Beginner (Month 1)';

  const displayName =
    userDisplayName || (userEmail ? userEmail.split('@')[0] : 'Pengguna');

  const handleDownload = async (badge: MiniProjectBadge) => {
    if (downloadingId) return;
    setDownloadingId(badge.id);
    try {
      await Promise.all([
        downloadMiniProjectXlsx(badge.id, badge.filename),
        new Promise((resolve) => window.setTimeout(resolve, 420)),
      ]);
      setDownloadedId(badge.id);
      window.setTimeout(() => {
        setDownloadedId((current) => (current === badge.id ? null : current));
      }, 2400);
    } catch {
      setUploadStatus({
        type: 'error',
        message: 'Gagal menyiapkan file .xlsx. Silakan coba beberapa saat lagi.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleEditAvatarClick = () => {
    setUploadStatus(null);
    if (!userId) {
      setUploadStatus({
        type: 'error',
        message:
          'Silakan masuk ke akun Anda terlebih dahulu untuk mengunggah foto profil.',
      });
      onOpenAuth();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !userId) return;

    setUploadStatus(null);
    setIsUploading(true);
    try {
      const result = await uploadProfileAvatar(userId, file);
      if (!result.success || !result.avatarUrl) {
        setUploadStatus({
          type: 'error',
          message:
            result.errorMessage ??
            'Gagal memperbarui foto profil. Silakan coba lagi.',
        });
        return;
      }

      onAvatarUpdated(result.avatarUrl);
      setUploadStatus({
        type: 'success',
        message: 'Foto profil berhasil diperbarui!',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAvatarClick = async () => {
    setUploadStatus(null);
    if (!userId) {
      setUploadStatus({
        type: 'error',
        message:
          'Silakan masuk ke akun Anda terlebih dahulu untuk menghapus foto profil.',
      });
      onOpenAuth();
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteProfileAvatar(userId, avatarUrl);
      if (!result.success) {
        setUploadStatus({
          type: 'error',
          message:
            result.errorMessage ??
            'Gagal menghapus foto profil. Silakan coba lagi.',
        });
        return;
      }

      onAvatarUpdated(null);
      setUploadStatus({
        type: 'success',
        message: 'Foto profil berhasil dihapus dan dikembalikan ke inisial.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6 sm:gap-8">
      {/* Learner Identity Header */}
      <section className="bg-surface-card border border-border-neutral rounded-lg p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Avatar + Edit Foto Profil Camera Button */}
            <div className="relative shrink-0">
              <UserAvatar
                avatarUrl={avatarUrl}
                displayName={displayName}
                size="lg"
              />

              {isAvatarBusy && (
                <div
                  aria-label={
                    isDeleting ? 'Menghapus foto profil' : 'Mengunggah foto profil'
                  }
                  className="absolute inset-0 rounded-full bg-emerald-deep/65 flex items-center justify-center"
                >
                  <Loader2
                    className="w-5 h-5 text-white animate-spin"
                    aria-hidden="true"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleEditAvatarClick}
                disabled={isAvatarBusy}
                title="Edit Foto Profil"
                aria-label="Edit Foto Profil"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-deep text-on-emerald-deep border-2 border-surface-card hover:bg-emerald-forest disabled:opacity-60 flex items-center justify-center transition-colors cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary"
              >
                {isAvatarBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-[24px] leading-[32px] sm:text-[28px] sm:leading-[36px] font-bold tracking-tight text-on-surface">
                  {displayName}
                </h1>
                <span className="bg-mint-tint text-on-mint-tint px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap">
                  {levelBadgeLabel}
                </span>
              </div>
              <p className="font-body text-sm text-on-surface-muted break-words">
                {userEmail
                  ? `Tersinkronisasi dengan Supabase (${userEmail})`
                  : 'Akun ExcelMastery'}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-0.5">
                <button
                  type="button"
                  onClick={handleEditAvatarClick}
                  disabled={isAvatarBusy}
                  className="font-label text-xs font-semibold text-emerald-forest hover:text-emerald-deep underline cursor-pointer disabled:opacity-60"
                >
                  {isUploading ? 'Mengunggah foto...' : 'Edit Foto Profil'}
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleDeleteAvatarClick}
                    disabled={isAvatarBusy}
                    className="inline-flex items-center gap-1 font-label text-xs font-semibold text-on-surface-muted hover:text-on-danger-soft underline cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isDeleting ? 'Menghapus...' : 'Hapus Foto'}</span>
                  </button>
                )}
              </div>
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
        </div>

        {/* Upload Feedback Notification */}
        {uploadStatus && (
          <div
            role="status"
            className={`p-3.5 rounded-sm border flex items-center justify-between gap-3 text-xs sm:text-sm font-body ${
              uploadStatus.type === 'success'
                ? 'bg-mint-soft border-emerald-primary text-on-mint-soft'
                : 'bg-danger-soft border-danger-border text-on-danger-soft'
            }`}
          >
            <div className="flex items-center gap-2">
              {uploadStatus.type === 'success' ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-primary shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{uploadStatus.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setUploadStatus(null)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded-xs hover:bg-black/5 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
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
            {completedModulesCount} / {totalModulesCount}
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
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-headline text-[22px] leading-[30px] font-bold tracking-tight text-on-surface">
                Mini-Project Badges
              </h2>
              <p className="font-body text-sm text-on-surface-muted">
                Unduh file latihan Excel yang sudah diurutkan sesuai jalur belajarmu untuk portofolio kerja.
              </p>
            </div>
            {(() => {
              const trackOpt = getLearningTrackOption(learningTrack);
              return trackOpt ? (
                <span className="inline-flex items-center self-start sm:self-auto rounded-full bg-mint-soft text-emerald-deep border border-mint-tint px-3 py-1 font-label text-xs font-semibold whitespace-nowrap shrink-0">
                  Prioritas: {trackOpt.shortLabel}
                </span>
              ) : null;
            })()}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {sortBadgesForTrack(MINI_PROJECT_BADGES, learningTrack).map((badge) => {
              const isDownloading = downloadingId === badge.id;
              const isDownloaded = downloadedId === badge.id;
              const isRecommended = isBadgeRecommendedForTrack(badge.id, learningTrack);
              return (
                <article
                  key={badge.id}
                  className={`bg-surface-card rounded-md p-5 sm:p-6 flex flex-col justify-between gap-4 h-full ${
                    isRecommended
                      ? 'border-2 border-emerald-primary'
                      : 'border border-border-neutral'
                  }`}
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="w-10 h-10 rounded-full bg-mint-tint text-emerald-deep flex items-center justify-center shrink-0">
                        {badge.icon === 'award' && (
                          <Award className="w-5 h-5" aria-hidden="true" />
                        )}
                        {badge.icon === 'fact_check' && (
                          <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                        )}
                        {badge.icon === 'wallet' && (
                          <Wallet className="w-5 h-5" aria-hidden="true" />
                        )}
                        {badge.icon === 'boxes' && (
                          <Boxes className="w-5 h-5" aria-hidden="true" />
                        )}
                        {badge.icon === 'graduation_cap' && (
                          <GraduationCap className="w-5 h-5" aria-hidden="true" />
                        )}
                        {badge.icon === 'bar_chart' && (
                          <BarChart3 className="w-5 h-5" aria-hidden="true" />
                        )}
                        {badge.icon === 'piggy_bank' && (
                          <PiggyBank className="w-5 h-5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        {isRecommended && (
                          <span className="inline-flex items-center rounded-full bg-mint-soft text-emerald-deep border border-emerald-primary/30 px-2.5 py-0.5 font-label text-[11px] font-semibold whitespace-nowrap">
                            Direkomendasikan untukmu
                          </span>
                        )}
                        <span className="font-label text-xs font-semibold text-emerald-forest whitespace-nowrap">
                          Unlocked
                        </span>
                      </div>
                    </div>
                    <h3 className="font-headline text-lg font-semibold leading-[26px] text-on-surface">
                      {badge.title}
                    </h3>
                    <p className="font-body text-[13px] leading-[19px] text-on-surface-muted">
                      {badge.description}
                    </p>
                    <p className="font-mono text-[11px] font-medium text-emerald-forest/90 leading-relaxed">
                      {badge.tags.join(' · ')}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isDownloading}
                    onClick={() => handleDownload(badge)}
                    className={`inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] sm:min-h-[40px] border px-4 py-2 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap disabled:opacity-75 disabled:cursor-wait ${
                      isDownloaded
                        ? 'bg-mint-soft text-emerald-deep border-emerald-primary'
                        : 'bg-surface-card text-emerald-forest border-emerald-primary hover:bg-mint-soft'
                    }`}
                  >
                    {isDownloading ? (
                      <>
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Menyiapkan file...</span>
                      </>
                    ) : isDownloaded ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>File Terunduh!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>Download .xlsx (3 Sheets)</span>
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
                <span>
                  {remainingModulesCount === 0
                    ? 'Unlocked • 100%'
                    : `Locked • ${progressPercent}%`}
                </span>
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
                {remainingModulesCount === 0
                  ? 'Semua modul telah diselesaikan!'
                  : `${remainingModulesCount} minggu tersisa untuk klaim`}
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
