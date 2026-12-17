import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Lightbulb,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  CORE_FIVE_EXERCISE_IDS,
  PRACTICE_EXERCISES,
} from '../data/curriculum';
import { GridCell, PracticeExercise } from '../types/excel';
import { evaluateExcelFormula } from '../utils/formulaEvaluator';

interface PracticeWorkspaceProps {
  exercises: Record<string, PracticeExercise>;
  exerciseId: string;
  completedExerciseIds: string[];
  onSelectExercise: (exerciseId: string) => void;
  onExerciseAttempt: (
    exerciseId: string,
    isCorrect: boolean,
    xpReward: number,
    formulaSubmitted: string
  ) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const CORE_LABELS: Record<string, string> = {
  'ex-w2-1': '1. SUM',
  'ex-if': '2. IF',
  'ex-trim': '3. TRIM',
  'ex-w2-4': '4. SUMIF',
  'ex-xlookup': '5. XLOOKUP',
};

type FeedbackState = 'idle' | 'success' | 'error';

export function PracticeWorkspace({
  exercises,
  exerciseId,
  completedExerciseIds,
  onSelectExercise,
  onExerciseAttempt,
}: PracticeWorkspaceProps) {
  const exercise =
    exercises[exerciseId] ??
    exercises['ex-w2-4'] ??
    PRACTICE_EXERCISES['ex-w2-4'];

  const [grid, setGrid] = useState<Record<string, GridCell>>(() => ({
    ...exercise.grid,
  }));
  const [activeCell, setActiveCell] = useState<string>(exercise.targetCell);
  const [formulaInput, setFormulaInput] = useState<string>(
    exercise.initialFormula
  );
  const [hintOpen, setHintOpen] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<FeedbackState>(
    exercise.defaultSolved ? 'success' : 'idle'
  );
  const [evaluatedOutput, setEvaluatedOutput] = useState<string | null>(null);
  const [lastEarnedXp, setLastEarnedXp] = useState<number | null>(null);

  useEffect(() => {
    const nextEx =
      exercises[exerciseId] ??
      exercises['ex-w2-4'] ??
      PRACTICE_EXERCISES['ex-w2-4'];
    setGrid({ ...nextEx.grid });
    setActiveCell(nextEx.targetCell);
    setFormulaInput(nextEx.initialFormula);
    setHintOpen(false);
    setEvaluatedOutput(null);
    setLastEarnedXp(null);

    const alreadyDone = completedExerciseIds.includes(nextEx.id);
    if (nextEx.defaultSolved || (alreadyDone && nextEx.initialFormula)) {
      setFeedback('success');
    } else {
      setFeedback('idle');
    }
  }, [exerciseId, exercises]);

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
    setLastEarnedXp(
      isCorrect && !wasAlreadyCompleted ? exercise.xpReward : null
    );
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
    setLastEarnedXp(null);
    setFeedback(exercise.defaultSolved ? 'success' : 'idle');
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

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">
      {/* Quick 5 Built-In Exercises Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-surface-card border border-border-neutral rounded-md px-3 sm:px-4 py-2.5">
        <span className="font-label text-xs font-semibold text-on-surface-muted shrink-0">
          Latihan Inti Interaktif:
        </span>
        <div
          role="tablist"
          aria-label="Pilih Latihan Rumus Excel"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CORE_FIVE_EXERCISE_IDS.map((id) => {
            const isActive = exercise.id === id;
            const isDone = completedExerciseIds.includes(id);
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectExercise(id)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-primary text-on-emerald-primary'
                    : isDone
                      ? 'bg-mint-soft text-emerald-deep border border-mint-tint hover:bg-mint-tint'
                      : 'bg-surface text-on-surface-muted border border-border-neutral hover:bg-mint-soft hover:text-emerald-deep'
                }`}
              >
                {isDone && (
                  <CheckCircle2
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{CORE_LABELS[id]}</span>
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
              <span>{exercise.monthLabel}</span>
              <span aria-hidden="true">/</span>
              <span>{exercise.weekLabel}</span>
              <span aria-hidden="true">/</span>
              <span className="text-on-surface-muted">
                {exercise.lessonLabel}
              </span>
            </nav>

            <div>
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

            {/* Collapsible Hint Button */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setHintOpen((prev) => !prev)}
                aria-expanded={hintOpen}
                className="inline-flex items-center justify-between w-full min-h-[44px] px-4 py-2.5 bg-surface border border-border-neutral hover:bg-mint-soft rounded-sm font-label text-xs font-semibold text-on-surface transition-colors duration-120 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb
                    className="w-4 h-4 text-amber-accent"
                    aria-hidden="true"
                  />
                  <span>Lihat Hint</span>
                </span>
                {hintOpen ? (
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

              {hintOpen && (
                <div className="bg-surface border border-border-neutral rounded-sm p-4 flex flex-col gap-2">
                  <p className="font-body text-[13px] text-on-surface-muted">
                    {exercise.hintExplanation}
                  </p>
                  <code className="font-mono text-xs bg-mint-soft text-on-mint-soft px-2 py-1.5 rounded-xs overflow-x-auto">
                    {exercise.hintFormula}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCell(exercise.targetCell);
                      setFormulaInput(exercise.hintFormula);
                    }}
                    className="self-start min-h-[36px] py-1 font-label text-xs font-semibold text-emerald-forest hover:text-emerald-deep underline cursor-pointer"
                  >
                    Salin ke Formula Bar
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Next / Prev Navigation */}
          <footer className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border-neutral">
            <button
              type="button"
              disabled={!exercise.prevExerciseId}
              onClick={() =>
                exercise.prevExerciseId &&
                onSelectExercise(exercise.prevExerciseId)
              }
              className="inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 border border-border-neutral bg-surface-card hover:bg-mint-soft disabled:opacity-50 disabled:cursor-not-allowed text-on-surface rounded-sm font-label text-xs font-semibold transition-colors duration-120 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <span className="font-label text-xs font-semibold text-on-surface-muted tabular-nums">
              {exercise.lessonIndex} / {exercise.totalInSet}
            </span>

            <button
              type="button"
              disabled={!exercise.nextExerciseId}
              onClick={() =>
                exercise.nextExerciseId &&
                onSelectExercise(exercise.nextExerciseId)
              }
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
                placeholder="Ketik rumus Excel, mis. =SUMIF(...)"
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
                    Rumus belum sesuai
                    {evaluatedOutput ? ` (Hasil: ${evaluatedOutput})` : ''}
                  </p>
                  <p className="font-body text-[13px] text-on-danger-soft">
                    {exercise.errorDetail}
                  </p>
                </div>
              </div>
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
