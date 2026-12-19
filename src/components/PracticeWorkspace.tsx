import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  GraduationCap,
  Lightbulb,
  Play,
  RotateCcw,
  Store,
  Trophy,
} from 'lucide-react';
import {
  MODULE_OVERVIEWS,
  MONTH_LABELS,
  PRACTICE_EXERCISES,
} from '../data/curriculum';
import {
  getExerciseForTrack,
  getRecommendedTrackBadgeLabel,
} from '../data/exerciseTrackVariants';
import {
  getLearningTrackOption,
  getSegmentBadgeStyle,
  LEARNING_TRACKS,
} from '../data/learningTracks';
import {
  CurriculumModule,
  GridCell,
  LearningTrack,
  PracticeExercise,
} from '../types/excel';
import { evaluateExcelFormula } from '../utils/formulaEvaluator';
import {
  analyzeFormulaMistake,
  getProgressiveHints,
  SmartErrorFeedback,
} from '../utils/smartFeedback';
import { CelebrationConfetti } from './CelebrationConfetti';
import { MilestoneCard } from './MilestoneCard';

interface PracticeWorkspaceProps {
  modules: CurriculumModule[];
  activeModuleId: string;
  exercises: Record<string, PracticeExercise>;
  exerciseId: string;
  completedExerciseIds: string[];
  userDisplayName?: string;
  learningTrack?: LearningTrack | null;
  onSelectLearningTrack?: (track: LearningTrack) => void;
  onSelectExercise: (exerciseId: string) => void;
  onNextWeek: (nextModuleId: string, firstExerciseId: string) => void;
  onBackToRoadmap: () => void;
  onExerciseAttempt: (
    exerciseId: string,
    isCorrect: boolean,
    xpReward: number,
    formulaSubmitted: string
  ) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

type FeedbackState = 'idle' | 'success' | 'error';

export function PracticeWorkspace({
  modules,
  activeModuleId,
  exercises,
  exerciseId,
  completedExerciseIds,
  userDisplayName = 'Pengguna',
  learningTrack = null,
  onSelectLearningTrack,
  onSelectExercise,
  onNextWeek,
  onBackToRoadmap,
  onExerciseAttempt,
}: PracticeWorkspaceProps) {
  const activeModule = useMemo(() => {
    const byId = modules.find((m) => m.id === activeModuleId);
    if (byId && byId.exerciseIds.length > 0) return byId;

    const byExercise = modules.find((m) => m.exerciseIds.includes(exerciseId));
    if (byExercise) return byExercise;

    return modules.find((m) => m.exerciseIds.length > 0) ?? modules[0];
  }, [modules, activeModuleId, exerciseId]);

  const activeTrackOption = getLearningTrackOption(learningTrack);

  const weekExercises = useMemo(() => {
    if (!activeModule) {
      return [getExerciseForTrack(PRACTICE_EXERCISES['ex-w1-1'], learningTrack)];
    }
    const list = activeModule.exerciseIds
      .map((id) => exercises[id] ?? PRACTICE_EXERCISES[id])
      .filter((ex): ex is PracticeExercise => Boolean(ex));
    const fallbackList =
      list.length > 0 ? list : [PRACTICE_EXERCISES['ex-w1-1']];
    const adaptedList = fallbackList.map((ex) =>
      getExerciseForTrack(ex, learningTrack)
    );
    if (!learningTrack) return adaptedList;

    return [...adaptedList].sort((a, b) => {
      const aMatch = a.recommendedTracks?.includes(learningTrack) ? 0 : 1;
      const bMatch = b.recommendedTracks?.includes(learningTrack) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [activeModule, exercises, learningTrack]);

  const nextModule = useMemo(() => {
    if (!activeModule) return null;
    const currentModIdx = modules.findIndex((m) => m.id === activeModule.id);
    if (currentModIdx === -1) return null;
    for (let i = currentModIdx + 1; i < modules.length; i++) {
      if (modules[i].exerciseIds.length > 0) {
        return modules[i];
      }
    }
    return null;
  }, [modules, activeModule]);

  const currentIdx = Math.max(
    0,
    weekExercises.findIndex((ex) => ex.id === exerciseId)
  );
  const exercise = weekExercises[currentIdx];
  const prevExercise = currentIdx > 0 ? weekExercises[currentIdx - 1] : null;
  const nextExercise =
    currentIdx < weekExercises.length - 1
      ? weekExercises[currentIdx + 1]
      : null;

  const isWeekCompleted =
    weekExercises.length > 0 &&
    weekExercises.every((ex) => completedExerciseIds.includes(ex.id));

  const monthActiveModules = useMemo(() => {
    if (!activeModule) return [];
    return modules.filter(
      (m) => m.monthId === activeModule.monthId && m.exerciseIds.length > 0
    );
  }, [modules, activeModule]);

  const isMonthCompleted =
    monthActiveModules.length > 0 &&
    monthActiveModules.every((m) =>
      m.exerciseIds.every((id) => completedExerciseIds.includes(id))
    );

  const weekTotalXp = useMemo(
    () => weekExercises.reduce((sum, ex) => sum + ex.xpReward, 0),
    [weekExercises]
  );

  const monthTotalXp = useMemo(() => {
    const ids = new Set<string>();
    for (const m of monthActiveModules) {
      for (const id of m.exerciseIds) ids.add(id);
    }
    let total = 0;
    for (const id of ids) {
      total += (exercises[id] ?? PRACTICE_EXERCISES[id])?.xpReward ?? 0;
    }
    return total;
  }, [monthActiveModules, exercises]);

  const moduleOverview = activeModule
    ? MODULE_OVERVIEWS[activeModule.id] ?? {
        goal: activeModule.description,
        points: weekExercises.map(
          (ex) => `${ex.shortLabel || ex.lessonLabel}: ${ex.title}`
        ),
      }
    : null;

  const breadcrumbMonth = activeModule
    ? MONTH_LABELS[activeModule.monthId]
    : exercise.monthLabel;
  const breadcrumbWeek = activeModule?.weekLabel ?? exercise.weekLabel;
  const breadcrumbLesson = `Latihan ${currentIdx + 1}`;

  const nextModuleMonthShort = nextModule
    ? MONTH_LABELS[nextModule.monthId].split(':')[0]
    : '';
  const isCrossMonth = Boolean(
    activeModule && nextModule && activeModule.monthId !== nextModule.monthId
  );
  const nextWeekButtonLabel = nextModule
    ? isCrossMonth
      ? `Lanjut ke ${nextModuleMonthShort}: ${nextModule.weekLabel}`
      : `Lanjut ke ${nextModule.weekLabel}`
    : '';

  const progressiveHints = useMemo(
    () => getProgressiveHints(exercise),
    [exercise]
  );

  const [overviewOpen, setOverviewOpen] = useState<boolean>(true);
  const [trackMenuOpen, setTrackMenuOpen] = useState<boolean>(false);
  const [grid, setGrid] = useState<Record<string, GridCell>>(() => ({
    ...exercise.grid,
  }));
  const [activeCell, setActiveCell] = useState<string>(exercise.targetCell);
  const [formulaInput, setFormulaInput] = useState<string>(
    exercise.initialFormula
  );
  const [hintStep, setHintStep] = useState<0 | 1 | 2 | 3>(0);
  const [feedback, setFeedback] = useState<FeedbackState>(
    completedExerciseIds.includes(exercise.id) ? 'success' : 'idle'
  );
  const [smartError, setSmartError] = useState<SmartErrorFeedback | null>(null);
  const [evaluatedOutput, setEvaluatedOutput] = useState<string | null>(null);
  const [lastEarnedXp, setLastEarnedXp] = useState<number | null>(null);
  const [celebrationKey, setCelebrationKey] = useState<string | null>(null);

  useEffect(() => {
    setGrid({ ...exercise.grid });
    setActiveCell(exercise.targetCell);
    setFormulaInput(exercise.initialFormula);
    setHintStep(0);
    setSmartError(null);
    setEvaluatedOutput(null);
    setLastEarnedXp(null);

    const alreadyDone = completedExerciseIds.includes(exercise.id);
    setFeedback(alreadyDone ? 'success' : 'idle');
  }, [exercise.id, exercise.grid, exercise.targetCell, exercise.initialFormula]);

  useEffect(() => {
    setOverviewOpen(true);
  }, [activeModule?.id]);

  const handleSelectCell = (ref: string) => {
    setActiveCell(ref);
    const cell = grid[ref];
    setFormulaInput(cell?.raw ?? '');
  };

  const evaluateAndCheck = (
    overrideFormula?: string,
    forceTargetCell = false
  ) => {
    const targetRef = forceTargetCell ? exercise.targetCell : activeCell;
    const input = (overrideFormula ?? formulaInput).trim();
    const updatedGrid = { ...grid };

    if (targetRef !== exercise.targetCell) {
      const res = evaluateExcelFormula(input, updatedGrid);
      updatedGrid[targetRef] = {
        ...updatedGrid[targetRef],
        raw: input,
        display: res.display,
      };
      setGrid(updatedGrid);
      return;
    }

    const res = evaluateExcelFormula(input, updatedGrid);
    const isMatchNumeric =
      exercise.expectedNumericValue !== undefined &&
      !res.isError &&
      res.numericValue !== undefined &&
      Math.abs(res.numericValue - exercise.expectedNumericValue) < 0.01;

    const isMatchText =
      exercise.expectedTextValue !== undefined &&
      !res.isError &&
      (res.textValue ?? res.display).trim().toLowerCase() ===
        exercise.expectedTextValue.trim().toLowerCase();

    const isCorrect =
      input.startsWith('=') && (isMatchNumeric || isMatchText);

    updatedGrid[exercise.targetCell] = {
      ...updatedGrid[exercise.targetCell],
      raw: input,
      display: isCorrect
        ? res.display
        : res.isError
          ? res.display
          : res.display || '#VALUE!',
      align: exercise.formatAsNumber ? 'right' : 'left',
      isFormulaTarget: true,
    };

    const wasAlreadyCompleted = completedExerciseIds.includes(exercise.id);
    setGrid(updatedGrid);
    setActiveCell(exercise.targetCell);
    setEvaluatedOutput(res.display);
    setFeedback(isCorrect ? 'success' : 'error');
    setSmartError(
      isCorrect ? null : analyzeFormulaMistake(input, exercise, res.display)
    );
    setLastEarnedXp(
      isCorrect && !wasAlreadyCompleted ? exercise.xpReward : null
    );

    if (isCorrect && !wasAlreadyCompleted) {
      const nextCompletedSet = new Set([...completedExerciseIds, exercise.id]);
      const justFinishedWeek =
        weekExercises.length > 0 &&
        weekExercises.every((ex) => nextCompletedSet.has(ex.id));
      const justFinishedMonth =
        monthActiveModules.length > 0 &&
        monthActiveModules.every((m) =>
          m.exerciseIds.every((id) => nextCompletedSet.has(id))
        );
      if (justFinishedMonth) {
        setCelebrationKey(`month-${activeModule?.monthId}-${Date.now()}`);
      } else if (justFinishedWeek) {
        setCelebrationKey(`week-${activeModule?.id}-${Date.now()}`);
      }
    }

    onExerciseAttempt(exercise.id, isCorrect, exercise.xpReward, input);
  };

  const handleSimulateWrong = () => {
    const wrongFormula =
      exercise.id === 'ex-w2-4'
        ? '=SUM(D2:D9)'
        : exercise.id === 'ex-trim'
          ? '=UPPER(B2)'
          : '=SUM(A1:A2)';
    setActiveCell(exercise.targetCell);
    setFormulaInput(wrongFormula);
    evaluateAndCheck(wrongFormula, true);
  };

  const handleReset = () => {
    setGrid({ ...exercise.grid });
    setActiveCell(exercise.targetCell);
    setFormulaInput(exercise.initialFormula);
    setEvaluatedOutput(null);
    setSmartError(null);
    setLastEarnedXp(null);
    setFeedback(completedExerciseIds.includes(exercise.id) ? 'success' : 'idle');
  };

  const renderInstruction = () => {
    let parts: (string | { code: string })[] = [exercise.instruction];
    for (const token of exercise.highlightTokens) {
      const nextParts: (string | { code: string })[] = [];
      for (const part of parts) {
        if (typeof part !== 'string') {
          nextParts.push(part);
          continue;
        }
        const idx = part.indexOf(token);
        if (idx === -1) {
          nextParts.push(part);
        } else {
          if (idx > 0) nextParts.push(part.slice(0, idx));
          nextParts.push({ code: token });
          if (idx + token.length < part.length) {
            nextParts.push(part.slice(idx + token.length));
          }
        }
      }
      parts = nextParts;
    }

    return parts.map((part, i) =>
      typeof part === 'string' ? (
        <span key={i}>{part}</span>
      ) : (
        <code
          key={i}
          className="font-mono text-xs bg-mint-soft text-on-mint-soft px-1.5 py-0.5 rounded-xs mx-0.5"
        >
          {part.code}
        </code>
      )
    );
  };

  const targetColLetter = exercise.targetCell.replace(/\d+/, '');

  const milestoneTitle = isMonthCompleted
    ? breadcrumbMonth
    : `${breadcrumbWeek}: ${activeModule?.title ?? ''}`.trim();
  const milestoneXp = isMonthCompleted ? monthTotalXp : weekTotalXp;
  const milestoneSubtitle = isMonthCompleted
    ? `Seluruh modul aktif ${breadcrumbMonth} berhasil diselesaikan 100%.`
    : `Semua ${weekExercises.length} latihan ${breadcrumbWeek} berhasil diselesaikan 100%.`;

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
      <CelebrationConfetti triggerKey={celebrationKey} />
      {/* Collapsible Module Overview / Mini-Intro */}
      {moduleOverview && (
        <section
          aria-label="Ringkasan Modul"
          className="bg-mint-soft border border-mint-tint rounded-md px-4 py-3 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-sm bg-emerald-primary/20 text-emerald-deep flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </span>
              <h2 className="font-headline text-sm sm:text-base font-bold text-emerald-deep truncate">
                Ringkasan Modul: {activeModule?.title ?? breadcrumbWeek}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setOverviewOpen((prev) => !prev)}
              aria-expanded={overviewOpen}
              className="inline-flex items-center gap-1 min-h-[36px] sm:min-h-0 px-3 py-1.5 rounded-sm bg-surface-card border border-mint-tint text-emerald-forest hover:bg-mint-tint font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{overviewOpen ? 'Sembunyikan' : 'Lihat Ringkasan'}</span>
              {overviewOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {overviewOpen && (
            <div className="flex flex-col gap-2 pt-1 border-t border-mint-tint/80">
              <p className="font-body text-xs sm:text-sm text-on-mint-soft leading-relaxed">
                {moduleOverview.goal}
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-1.5 sm:gap-2.5">
                {moduleOverview.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 font-body text-xs text-emerald-deep/90"
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Active Learning Track Focus Pill & Quick Switch */}
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              onSelectLearningTrack
                ? setTrackMenuOpen((open) => !open)
                : onBackToRoadmap()
            }
            aria-expanded={trackMenuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 rounded-full bg-mint-soft hover:bg-mint-tint text-emerald-deep border border-emerald-primary/35 px-3 py-1.5 font-label text-xs font-semibold transition-colors cursor-pointer"
          >
            {activeTrackOption?.id === 'office' && (
              <Briefcase className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
            )}
            {activeTrackOption?.id === 'umkm' && (
              <Store className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
            )}
            {activeTrackOption?.id === 'student' && (
              <GraduationCap className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
            )}
            {(!activeTrackOption || activeTrackOption.id === 'beginner') && (
              <Compass className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
            )}
            <span>
              {activeTrackOption
                ? `Jalur: ${activeTrackOption.label}`
                : 'Pilih Jalur Belajar'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-emerald-forest transition-transform ${trackMenuOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {trackMenuOpen && onSelectLearningTrack && (
            <div
              role="menu"
              aria-label="Ganti Jalur Belajar"
              className="absolute left-0 top-full mt-2 z-30 w-72 sm:w-80 bg-surface-card border border-border-neutral rounded-md shadow-lg p-1.5 flex flex-col gap-0.5"
            >
              <span className="px-2.5 py-1.5 font-label text-[11px] font-semibold text-on-surface-muted uppercase tracking-wide">
                Ganti Jalur Belajar
              </span>
              {LEARNING_TRACKS.map((opt) => {
                const isCurrent = learningTrack === opt.id;
                return (
                  <button
                    key={opt.id}
                    role="menuitemradio"
                    aria-checked={isCurrent}
                    type="button"
                    onClick={() => {
                      onSelectLearningTrack(opt.id);
                      setTrackMenuOpen(false);
                    }}
                    className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-mint-soft text-emerald-deep border border-emerald-primary/30'
                        : 'text-on-surface hover:bg-surface'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      {opt.id === 'office' && (
                        <Briefcase className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
                      )}
                      {opt.id === 'umkm' && (
                        <Store className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
                      )}
                      {opt.id === 'student' && (
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
                      )}
                      {opt.id === 'beginner' && (
                        <Compass className="w-3.5 h-3.5 text-emerald-primary shrink-0" aria-hidden="true" />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isCurrent && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-primary shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
              <div className="my-1 border-t border-border-neutral" />
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  setTrackMenuOpen(false);
                  onBackToRoadmap();
                }}
                className="w-full text-left px-2.5 py-2 rounded-sm font-label text-xs font-semibold text-emerald-forest hover:bg-mint-soft transition-colors cursor-pointer"
              >
                Buka Pilihan di Roadmap
              </button>
            </div>
          )}
        </div>

        <span className="font-body text-xs text-on-surface-muted">
          {activeTrackOption
            ? 'Latihan & contoh soal menyesuaikan jalurmu. Semua rumus tetap terbuka.'
            : 'Pilih jalur agar latihan & contoh soal disesuaikan dengan tujuanmu.'}
        </span>
      </div>

      {/* Active Week Exercises Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-surface-card border border-border-neutral rounded-md px-3 sm:px-4 py-2.5">
        <span className="font-label text-xs font-semibold text-on-surface-muted shrink-0">
          {breadcrumbWeek} · {activeModule?.title ?? 'Latihan Excel'}:
        </span>
        <div
          role="tablist"
          aria-label={`Pilih Latihan ${breadcrumbWeek}`}
          className="flex flex-wrap items-center gap-1.5"
        >
          {weekExercises.map((ex, idx) => {
            const isActive = exercise.id === ex.id;
            const isDone = completedExerciseIds.includes(ex.id);
            const isRecommended = Boolean(
              learningTrack && ex.recommendedTracks?.includes(learningTrack)
            );
            const label = ex.shortLabel || ex.lessonLabel;
            return (
              <button
                key={ex.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                title={isRecommended ? 'Sesuai jalur belajarmu' : undefined}
                onClick={() => onSelectExercise(ex.id)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-primary text-on-emerald-primary'
                    : isDone
                      ? 'bg-mint-soft text-emerald-deep border border-mint-tint hover:bg-mint-tint'
                      : 'bg-surface text-on-surface-muted border border-border-neutral hover:bg-mint-soft hover:text-emerald-deep'
                }`}
              >
                {isDone ? (
                  <CheckCircle2
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : isRecommended && !isActive ? (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-primary shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
                <span>
                  {idx + 1}. {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel (35% -> 4 cols of 12) */}
        <section
          aria-label="Instruksi Latihan"
          className="lg:col-span-4 min-w-0 w-full bg-surface-card border border-border-neutral rounded-md p-4 sm:p-6 flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 font-label text-xs font-semibold text-emerald-forest"
            >
              <span>{breadcrumbMonth}</span>
              <span aria-hidden="true">/</span>
              <span>{breadcrumbWeek}</span>
              <span aria-hidden="true">/</span>
              <span className="text-on-surface-muted">
                {breadcrumbLesson}
              </span>
            </nav>

            <div>
              {(() => {
                const isTrackMatch = Boolean(
                  learningTrack &&
                    exercise.recommendedTracks?.includes(learningTrack)
                );
                if (!isTrackMatch && !exercise.segmentTag) return null;
                return (
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {isTrackMatch && learningTrack ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft text-emerald-deep border border-emerald-primary/35 px-2.5 py-0.5 font-label text-[11px] font-semibold">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-emerald-primary shrink-0"
                          aria-hidden="true"
                        />
                        <span>{getRecommendedTrackBadgeLabel(learningTrack)}</span>
                      </span>
                    ) : (
                      exercise.segmentTag && (
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-label text-[11px] font-semibold ${getSegmentBadgeStyle(exercise.segmentTag)}`}
                        >
                          {exercise.segmentTag}
                        </span>
                      )
                    )}
                  </div>
                );
              })()}
              <h1 className="font-headline text-[20px] leading-[28px] sm:text-[22px] sm:leading-[30px] font-bold tracking-tight text-on-surface mb-1.5">
                {exercise.title}
              </h1>
              <p className="font-body text-sm leading-[21px] text-on-surface-muted text-pretty">
                {renderInstruction()}
              </p>
            </div>

            {/* Expected Output Preview Box tinted in Soft Mint */}
            <div className="bg-mint-soft border border-mint-tint rounded-sm p-4 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-on-mint-soft">
                  Expected Output (Sel {exercise.targetCell})
                </span>
                <CheckCircle2
                  className="w-4 h-4 text-emerald-primary shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="font-mono text-sm font-medium text-emerald-deep tabular-nums break-words">
                {exercise.expectedOutputDisplay}
              </p>
            </div>

            {/* Progressive 3-Step Hint System */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setHintStep((prev) => (prev === 0 ? 1 : 0))}
                aria-expanded={hintStep > 0}
                className="inline-flex items-center justify-between w-full min-h-[44px] px-4 py-2.5 bg-surface border border-border-neutral hover:bg-mint-soft rounded-sm font-label text-xs font-semibold text-on-surface transition-colors duration-120 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb
                    className="w-4 h-4 text-amber-accent"
                    aria-hidden="true"
                  />
                  <span>{hintStep > 0 ? 'Tutup Hint' : 'Lihat Hint'}</span>
                </span>
                {hintStep > 0 ? (
                  <ChevronUp
                    className="w-4 h-4 text-on-surface-muted"
                    aria-hidden="true"
                  />
                ) : (
                  <ChevronDown
                    className="w-4 h-4 text-on-surface-muted"
                    aria-hidden="true"
                  />
                )}
              </button>

              {hintStep >= 1 && (
                <div className="bg-surface border border-border-neutral rounded-sm p-4 flex flex-col gap-3">
                  {/* Hint 1: Nama Fungsi */}
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-xs font-semibold text-emerald-forest">
                      Hint 1 · Nama Fungsi
                    </span>
                    <p className="font-body text-[13px] text-on-surface leading-relaxed">
                      {progressiveHints.functionHint}
                    </p>
                  </div>

                  {/* Hint 2: Pola / Struktur Rumus */}
                  {hintStep >= 2 ? (
                    <div className="flex flex-col gap-1 pt-2.5 border-t border-border-neutral">
                      <span className="font-label text-xs font-semibold text-emerald-forest">
                        Hint 2 · Pola Rumus
                      </span>
                      <p className="font-body text-xs text-on-surface-muted">
                        {progressiveHints.explanation}
                      </p>
                      <code className="font-mono text-xs bg-mint-soft text-on-mint-soft px-2.5 py-1.5 rounded-xs overflow-x-auto">
                        {progressiveHints.patternHint}
                      </code>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setHintStep(2)}
                      className="self-start min-h-[36px] px-3 py-1.5 rounded-sm bg-mint-soft border border-mint-tint text-emerald-deep hover:bg-mint-tint font-label text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Lihat Hint 2: Pola Rumus
                    </button>
                  )}

                  {/* Step 3: Tampilkan Jawaban */}
                  {hintStep >= 3 ? (
                    <div className="flex flex-col gap-1.5 pt-2.5 border-t border-border-neutral">
                      <span className="font-label text-xs font-semibold text-amber-accent">
                        Jawaban Lengkap
                      </span>
                      <code className="font-mono text-xs bg-mint-tint text-emerald-deep px-2.5 py-1.5 rounded-xs overflow-x-auto font-semibold">
                        {progressiveHints.answerFormula}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCell(exercise.targetCell);
                          setFormulaInput(progressiveHints.answerFormula);
                        }}
                        className="self-start min-h-[36px] py-1 font-label text-xs font-semibold text-emerald-forest hover:text-emerald-deep underline cursor-pointer"
                      >
                        Salin ke Formula Bar
                      </button>
                    </div>
                  ) : hintStep === 2 ? (
                    <button
                      type="button"
                      onClick={() => setHintStep(3)}
                      className="self-start min-h-[36px] px-3 py-1.5 rounded-sm bg-amber-soft text-on-amber-soft border border-amber-accent/40 hover:bg-amber-accent/20 font-label text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Tampilkan Jawaban
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          </div>

          {/* Next / Prev Navigation (scoped strictly to current Week) */}
          <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border-neutral">
            <button
              type="button"
              disabled={!prevExercise}
              onClick={() => prevExercise && onSelectExercise(prevExercise.id)}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 border border-border-neutral bg-surface-card hover:bg-mint-soft disabled:opacity-50 disabled:cursor-not-allowed text-on-surface rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <span className="font-label text-xs font-semibold text-on-surface-muted tabular-nums">
              {currentIdx + 1} / {weekExercises.length}
            </span>

            <button
              type="button"
              disabled={!nextExercise}
              onClick={() => nextExercise && onSelectExercise(nextExercise.id)}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 border border-emerald-primary bg-mint-soft hover:bg-mint-tint disabled:opacity-50 disabled:cursor-not-allowed text-on-mint-soft rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </footer>
        </section>

        {/* Right Panel (65% -> 8 cols of 12) */}
        <section
          aria-label="Workspace Spreadsheet Interaktif"
          className="lg:col-span-8 min-w-0 w-full bg-surface-card border border-border-neutral rounded-md overflow-hidden flex flex-col"
        >
          {/* Extra Beginner-Friendly Tip for Week 1 */}
          {activeModule?.id === 'm1-w1' && (
            <div className="px-3 sm:px-4 py-2 bg-mint-soft border-b border-mint-tint flex items-center gap-2 text-xs font-body text-emerald-deep">
              <Lightbulb
                className="w-3.5 h-3.5 text-emerald-primary shrink-0"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold">Tips:</strong> Selalu awali
                rumus dengan tanda{' '}
                <code className="font-mono font-semibold bg-surface-card border border-mint-tint rounded-xs px-1 py-0.5">
                  =
                </code>{' '}
                lalu tekan{' '}
                <strong className="font-semibold">Enter</strong> untuk cek
                jawaban.
              </span>
            </div>
          )}

          {/* Realistic Excel Formula Bar (fx) & Run Button */}
          <div className="p-3 sm:p-4 bg-surface border-b border-border-neutral flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2">
            <div className="flex items-center flex-1 min-w-0 min-h-[44px] bg-surface-card border border-border-neutral rounded-sm overflow-hidden focus-within:border-emerald-primary focus-within:ring-1 focus-within:ring-emerald-primary">
              <span className="px-3 sm:px-4 py-2.5 sm:py-2 bg-surface border-r border-border-neutral font-mono text-xs font-medium text-on-surface tabular-nums shrink-0">
                {activeCell}
              </span>
              <span
                className="px-2.5 py-2.5 sm:py-2 border-r border-border-neutral font-mono text-xs text-emerald-forest italic font-semibold select-none shrink-0"
                aria-hidden="true"
              >
                fx
              </span>
              <input
                type="text"
                value={formulaInput}
                onChange={(e) => setFormulaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    evaluateAndCheck(undefined, activeCell === exercise.targetCell);
                  }
                }}
                placeholder="Ketik rumus Excel, mis. =C2 atau =SUM(...)"
                aria-label="Excel Formula Bar"
                className="flex-1 border-0 bg-transparent px-3 sm:px-4 py-2.5 sm:py-2 font-mono text-sm text-on-surface focus:outline-none focus:ring-0 min-w-0"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => evaluateAndCheck(undefined, true)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 bg-emerald-primary text-on-emerald-primary hover:bg-emerald-forest hover:text-on-emerald-forest px-5 py-2.5 sm:py-2 rounded-sm font-label text-sm font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Run &amp; Cek Jawaban</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset latihan"
                aria-label="Reset latihan"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 p-2.5 sm:p-2 border border-border-neutral bg-surface-card hover:bg-mint-soft text-on-surface-muted hover:text-emerald-deep rounded-sm transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          {activeModule?.id !== 'm1-w1' && (
            <p className="hidden sm:block px-4 py-1.5 bg-surface border-b border-border-neutral font-body text-[11px] text-on-surface-muted">
              Tips: Tekan tombol{' '}
              <kbd className="font-mono text-[11px] font-semibold bg-surface-card border border-border-neutral rounded-xs px-1.5 py-0.5 text-on-surface">
                Enter
              </kbd>{' '}
              pada formula bar untuk langsung mengecek jawaban seperti di Excel.
            </p>
          )}

          {/* Instant Feedback Banner */}
          {feedback === 'success' && (
            <div
              role="status"
              className="mx-3 sm:mx-4 mt-3 sm:mt-4 p-3.5 sm:p-4 rounded-sm bg-mint-soft border border-emerald-primary text-on-mint-soft flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4"
            >
              <div className="flex items-start sm:items-center gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-emerald-primary shrink-0 mt-0.5 sm:mt-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-label text-sm font-semibold text-emerald-deep">
                    {exercise.successTitle}
                    {lastEarnedXp !== null && ' • XP Ditambahkan!'}
                  </p>
                  <p className="font-body text-[13px] text-on-mint-soft">
                    {exercise.successDetail}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSimulateWrong}
                className="self-start sm:self-auto min-h-[36px] sm:min-h-0 py-1 font-label text-xs font-semibold text-emerald-forest underline hover:text-emerald-deep shrink-0 cursor-pointer whitespace-nowrap"
              >
                Simulasi Salah
              </button>
            </div>
          )}

          {feedback === 'error' && (
            <div
              role="status"
              className="mx-3 sm:mx-4 mt-3 sm:mt-4 p-3.5 sm:p-4 rounded-sm bg-danger-soft border border-danger-border text-on-danger-soft flex items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-2.5">
                <AlertCircle
                  className="w-5 h-5 text-on-danger-soft shrink-0 mt-0.5 sm:mt-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-label text-sm font-semibold text-on-danger-soft">
                    {smartError?.title ?? 'Rumus belum sesuai'}
                    {evaluatedOutput ? ` (Hasil: ${evaluatedOutput})` : ''}
                  </p>
                  <p className="font-body text-[13px] text-on-danger-soft">
                    {smartError?.message ?? exercise.errorDetail}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Week / Month Completion Banner & Shareable Milestone Card */}
          {isWeekCompleted && (
            <div
              role="status"
              className="mx-3 sm:mx-4 mt-3 sm:mt-4 p-4 sm:p-5 rounded-md bg-gradient-to-r from-emerald-deep to-emerald-forest text-on-emerald-deep border border-emerald-primary/40 flex flex-col gap-4"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-emerald-primary text-on-emerald-primary flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="font-headline text-base sm:text-lg font-bold leading-snug">
                      {isMonthCompleted
                        ? `Selamat! ${breadcrumbMonth} Selesai 🎉`
                        : `Selamat! ${breadcrumbWeek} Selesai 🎉`}
                    </p>
                    <p className="font-body text-xs sm:text-sm text-mint-tint">
                      {isMonthCompleted
                        ? `Seluruh ${monthActiveModules.length} modul aktif ${breadcrumbMonth} selesai`
                        : `Semua ${weekExercises.length} latihan selesai`}{' '}
                      dengan total{' '}
                      <span className="font-semibold text-white tabular-nums">
                        +{milestoneXp} XP
                      </span>{' '}
                      diperoleh.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onBackToRoadmap}
                    className="inline-flex items-center justify-center min-h-[42px] sm:min-h-0 px-4 py-2 rounded-sm bg-emerald-forest/80 hover:bg-emerald-forest border border-mint-tint/30 text-mint-tint hover:text-white font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Kembali ke Roadmap
                  </button>
                  {nextModule && (
                    <button
                      type="button"
                      onClick={() =>
                        onNextWeek(
                          nextModule.id,
                          nextModule.exerciseIds[0]
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-0 px-4 py-2 rounded-sm bg-emerald-primary text-on-emerald-primary hover:bg-mint-tint font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{nextWeekButtonLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <MilestoneCard
                milestoneTitle={milestoneTitle}
                subtitle={milestoneSubtitle}
                userName={userDisplayName}
                xpEarned={milestoneXp}
                isMonthMilestone={isMonthCompleted}
              />
            </div>
          )}

          {/* Mobile Horizontal Scroll Hint */}
          <p className="md:hidden px-3 pt-3 text-xs font-body text-on-surface-muted">
            Geser tabel ke samping untuk melihat seluruh kolom A–F.
          </p>

          {/* Interactive Mini-Spreadsheet Grid (Columns A-F, Rows 1-12) */}
          <div className="p-3 sm:p-4 w-full max-w-full overflow-x-auto overscroll-x-contain touch-pan-x [-webkit-overflow-scrolling:touch]">
            <table className="w-full border-collapse table-fixed min-w-[640px] text-left">
              <thead>
                <tr className="bg-surface text-on-surface-muted font-label text-xs font-semibold">
                  <th
                    className="w-10 border border-border-neutral text-center py-1.5"
                    aria-label="Row number"
                  />
                  {COLS.map((col) => {
                    const isTargetCol = col === targetColLetter;
                    return (
                      <th
                        key={col}
                        className={`border border-border-neutral text-center py-1.5 ${
                          isTargetCol ? 'bg-mint-soft text-emerald-deep' : ''
                        }`}
                      >
                        {col}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="font-body text-[13px] tabular-nums">
                {ROWS.map((row) => (
                  <tr key={row}>
                    <td className="bg-surface border border-border-neutral text-center text-on-surface-muted font-label text-xs font-semibold py-1.5">
                      {row}
                    </td>
                    {COLS.map((col) => {
                      const ref = `${col}${row}`;
                      const cell = grid[ref];
                      const isSelected = activeCell === ref;
                      const isTarget = ref === exercise.targetCell;
                      const isHeader = cell?.isHeader;
                      const displayValue = cell?.display ?? cell?.raw ?? '';

                      return (
                        <td
                          key={ref}
                          onClick={() => handleSelectCell(ref)}
                          className={`border px-2 py-1.5 cursor-pointer truncate transition-colors ${
                            exercise.id === 'ex-trim' && col === 'B' && row > 1
                              ? 'whitespace-pre font-mono text-xs'
                              : ''
                          } ${
                            isSelected
                              ? 'border-2 border-emerald-primary bg-mint-soft text-emerald-deep font-mono text-xs font-semibold'
                              : isTarget
                                ? 'border-2 border-emerald-primary/60 bg-mint-soft/50 text-emerald-deep font-mono text-xs font-semibold'
                                : isHeader
                                  ? 'border-border-neutral font-semibold bg-surface text-on-surface'
                                  : 'border-border-neutral hover:bg-surface/70'
                          } ${cell?.align === 'right' ? 'text-right' : 'text-left'}`}
                        >
                          {displayValue || '\u00A0'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
