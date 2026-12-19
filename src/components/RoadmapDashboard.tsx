import { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Lock,
  Play,
  Store,
} from 'lucide-react';
import {
  getLearningTrackOption,
  getModuleDescriptionForTrack,
} from '../data/learningTracks';
import {
  CurriculumModule,
  LearningTrack,
  MonthId,
  PracticeExercise,
  UserProgress,
} from '../types/excel';

interface RoadmapDashboardProps {
  modules: CurriculumModule[];
  exercises?: Record<string, PracticeExercise>;
  progress: UserProgress;
  isAuthenticated: boolean;
  userDisplayName?: string;
  learningTrack?: LearningTrack | null;
  onOpenTrackModal?: () => void;
  onOpenExercise: (exerciseId: string, moduleId?: string) => void;
}

const MONTH_TABS: { id: MonthId; label: string }[] = [
  { id: 'month-1', label: 'Month 1: Dasar' },
  { id: 'month-2', label: 'Month 2: Mahir' },
  { id: 'month-3', label: 'Month 3: Expert' },
];

type ComputedModuleStatus = 'ready' | 'in_progress' | 'completed' | 'locked';

function TrackIcon({ track }: { track: LearningTrack }) {
  switch (track) {
    case 'office':
      return <Briefcase className="w-4 h-4" aria-hidden="true" />;
    case 'umkm':
      return <Store className="w-4 h-4" aria-hidden="true" />;
    case 'student':
      return <GraduationCap className="w-4 h-4" aria-hidden="true" />;
    case 'beginner':
    default:
      return <Compass className="w-4 h-4" aria-hidden="true" />;
  }
}

export function RoadmapDashboard({
  modules,
  exercises,
  progress,
  isAuthenticated,
  userDisplayName,
  learningTrack = null,
  onOpenTrackModal,
  onOpenExercise,
}: RoadmapDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<MonthId>('month-1');

  const activeTrackOption = getLearningTrackOption(learningTrack);

  const completedIds = isAuthenticated ? progress.completedExerciseIds : [];
  const totalExercisesDone = Math.min(32, completedIds.length);
  const progressPercent = Math.min(
    100,
    Math.round((totalExercisesDone / 32) * 100)
  );
  const todayXp = isAuthenticated ? progress.todayXp : 0;

  const firstName = (userDisplayName ?? '')
    .trim()
    .split(/\s+/)[0] || 'Teman';

  const greetingText =
    progressPercent === 0
      ? `Halo ${firstName}! Mulai dari Week 1 dulu yuk, cuma butuh 10 menit.`
      : `Halo ${firstName}! Lanjutkan progres belajarmu hari ini.`;

  const getModuleComputed = (
    mod: CurriculumModule,
    modIndex: number
  ): { completedLessons: number; status: ComputedModuleStatus } => {
    if (!isAuthenticated) {
      return {
        completedLessons: 0,
        status: modIndex === 0 ? 'ready' : 'locked',
      };
    }

    const doneInModule = mod.exerciseIds.filter((id) =>
      completedIds.includes(id)
    ).length;

    if (mod.exerciseIds.length > 0 && doneInModule >= mod.exerciseIds.length) {
      return {
        completedLessons: mod.totalLessons,
        status: 'completed',
      };
    }

    if (doneInModule > 0) {
      return {
        completedLessons: Math.min(mod.totalLessons, doneInModule),
        status: 'in_progress',
      };
    }

    const prevMod = modIndex > 0 ? modules[modIndex - 1] : null;
    const prevDone =
      prevMod &&
      prevMod.exerciseIds.length > 0 &&
      prevMod.exerciseIds.every((id) => completedIds.includes(id));

    if (modIndex === 0 || prevDone) {
      return {
        completedLessons: 0,
        status: 'ready',
      };
    }

    return {
      completedLessons: 0,
      status: 'locked',
    };
  };

  const completedModulesCount = isAuthenticated
    ? modules.filter(
        (m) =>
          m.exerciseIds.length > 0 &&
          m.exerciseIds.every((id) => completedIds.includes(id))
      ).length
    : 0;
  const activeWeekNumber = Math.min(12, completedModulesCount + 1);

  const visibleModules = modules.filter((m) => m.monthId === selectedMonth);

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8 min-w-0">
      {/* Hero Progress Card with Emerald Gradient */}
      <section
        aria-labelledby="hero-level-title"
        className="rounded-lg bg-gradient-to-r from-emerald-deep to-emerald-forest text-on-emerald-deep p-6 sm:p-8 border border-emerald-forest"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 flex flex-col gap-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-label text-xs font-semibold text-mint-tint tabular-nums">
              <span>Kurikulum 12 Minggu</span>
              <span aria-hidden="true">·</span>
              <span>Minggu {activeWeekNumber} dari 12</span>
              {isAuthenticated && onOpenTrackModal && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onOpenTrackModal}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-primary/20 hover:bg-emerald-primary/35 border border-emerald-primary/50 px-2.5 py-0.5 text-[11px] font-semibold text-on-emerald-deep transition-colors cursor-pointer"
                  >
                    <TrackIcon track={activeTrackOption?.id ?? 'beginner'} />
                    <span>
                      {activeTrackOption
                        ? `Jalur: ${activeTrackOption.label}`
                        : 'Pilih Jalur Belajar'}
                    </span>
                    <span className="text-mint-tint">·</span>
                    <span className="text-mint-tint underline">Ubah</span>
                  </button>
                </>
              )}
            </div>
            <h1
              id="hero-level-title"
              className="font-headline text-[28px] leading-[36px] sm:text-[34px] sm:leading-[42px] font-extrabold tracking-tight text-on-emerald-deep text-balance"
            >
              {isAuthenticated ? greetingText : 'Level: Beginner (Month 1)'}
            </h1>
            <p className="font-body text-sm sm:text-base leading-6 text-mint-tint max-w-prose text-pretty">
              {progressPercent === 0
                ? 'Ikuti studi kasus bisnis nyata langkah demi langkah langsung di browser.'
                : 'Selesaikan latihan minggu ini untuk membuka modul berikutnya di kurikulum 3 bulan.'}
            </p>
          </div>

          <div className="lg:col-span-4 bg-emerald-deep/60 border border-emerald-primary/30 rounded-md p-4 flex flex-col gap-2 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-mint-tint">
                Progres 3 Bulan
              </span>
              <span className="font-headline text-lg font-bold text-on-emerald-deep tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <div
              className="w-full h-3 bg-emerald-deep rounded-full overflow-hidden border border-emerald-primary/30"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progres belajar Excel"
            >
              <div
                className="h-full bg-emerald-primary rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-mint-tint font-body text-[13px] tabular-nums">
              <span>{totalExercisesDone} / 32 Latihan</span>
              <span>+{todayXp} XP hari ini</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Tab Selector & Weekly Module Cards */}
      <section
        aria-label="Peta Belajar 3 Bulan"
        className="flex flex-col gap-6 min-w-0"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
          <div className="min-w-0">
            <h2 className="font-headline text-[22px] leading-[30px] font-bold tracking-tight text-on-surface">
              Peta Belajar 3 Bulan
            </h2>
            <p className="font-body text-sm text-on-surface-muted">
              Pilih bulan untuk melihat modul mingguan dan status latihan Anda.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Pilih Bulan Kurikulum"
            className="flex flex-wrap sm:inline-flex items-center gap-1 bg-surface-card border border-border-neutral p-1 rounded-md w-full lg:w-auto max-w-full shrink-0"
          >
            {MONTH_TABS.map((tab) => {
              const isSelected = selectedMonth === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedMonth(tab.id)}
                  className={`flex-1 sm:flex-none min-h-[40px] sm:min-h-0 px-3 py-2 rounded-sm font-label text-xs sm:text-sm font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary ${
                    isSelected
                      ? 'bg-emerald-primary text-on-emerald-primary'
                      : 'text-on-surface-muted hover:bg-mint-soft hover:text-on-mint-soft'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
        >
          {visibleModules.map((mod) => {
            const globalIdx = modules.findIndex((m) => m.id === mod.id);
            const { completedLessons, status } = getModuleComputed(
              mod,
              globalIdx === -1 ? 0 : globalIdx
            );
            const isCompleted = status === 'completed';
            const isInProgress = status === 'in_progress';
            const isReady = status === 'ready';
            const isLocked = status === 'locked';
            const dynamicDescription = getModuleDescriptionForTrack(
              mod.id,
              mod.description,
              learningTrack
            );
            const recommendedExerciseIds =
              learningTrack && exercises
                ? mod.exerciseIds.filter((id) =>
                    exercises[id]?.recommendedTracks?.includes(learningTrack)
                  )
                : [];
            const firstPrioritizedId =
              recommendedExerciseIds[0] ?? mod.exerciseIds[0] ?? 'ex-w1-1';
            const nextIncompletePrioritizedId =
              recommendedExerciseIds.find((id) => !completedIds.includes(id)) ??
              mod.exerciseIds.find((id) => !completedIds.includes(id)) ??
              firstPrioritizedId;

            return (
              <article
                key={mod.id}
                className={`min-w-0 bg-surface-card text-on-surface-card rounded-md p-5 flex flex-col justify-between gap-4 h-full transition-colors ${
                  isInProgress || isReady
                    ? 'border-2 border-emerald-primary'
                    : 'border border-border-neutral'
                } ${isLocked ? 'opacity-90' : ''}`}
              >
                <div className="flex flex-col gap-2 min-w-0">
                  <header className="flex items-center justify-between gap-2 flex-wrap">
                    <span
                      className={`font-label text-xs font-semibold ${
                        isLocked ? 'text-on-surface-muted' : 'text-emerald-forest'
                      }`}
                    >
                      {mod.weekLabel}
                    </span>

                    {isCompleted && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1 bg-emerald-primary text-on-emerald-primary px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Completed</span>
                      </span>
                    )}

                    {isInProgress && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1 bg-amber-soft text-on-amber-soft px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>In Progress</span>
                      </span>
                    )}

                    {isReady && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1 bg-mint-soft text-on-mint-soft border border-mint-tint px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>Siap Dimulai</span>
                      </span>
                    )}

                    {isLocked && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1 bg-locked-surface text-on-locked-surface px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Locked</span>
                      </span>
                    )}
                  </header>

                  <h3 className="font-headline text-lg font-semibold leading-[26px] text-on-surface-card">
                    {mod.title}
                  </h3>
                  <p className="font-body text-sm leading-[21px] text-on-surface-muted">
                    {dynamicDescription}
                  </p>
                  {recommendedExerciseIds.length > 0 && activeTrackOption && (
                    <p className="inline-flex items-center gap-1.5 font-label text-[11px] font-semibold text-emerald-forest mt-0.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-emerald-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {recommendedExerciseIds.length} latihan cocok untuk {activeTrackOption.shortLabel}
                      </span>
                    </p>
                  )}
                </div>

                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-border-neutral">
                  <span className="font-body text-[13px] text-on-surface-muted tabular-nums whitespace-nowrap">
                    {completedLessons}/{mod.totalLessons} Lessons
                  </span>

                  {isCompleted && (
                    <button
                      type="button"
                      onClick={() => onOpenExercise(firstPrioritizedId, mod.id)}
                      className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 bg-mint-soft text-on-mint-soft hover:bg-mint-tint px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Review
                    </button>
                  )}

                  {isInProgress && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenExercise(nextIncompletePrioritizedId, mod.id)
                      }
                      className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Lanjutkan
                    </button>
                  )}

                  {isReady && (
                    <button
                      type="button"
                      onClick={() => onOpenExercise(firstPrioritizedId, mod.id)}
                      className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Mulai Belajar
                    </button>
                  )}

                  {isLocked && (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center min-h-[40px] sm:min-h-0 bg-locked-surface text-on-locked-surface px-3.5 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
                    >
                      Locked
                    </button>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

