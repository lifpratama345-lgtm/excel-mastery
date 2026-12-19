import { useEffect } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  Store,
  X,
} from 'lucide-react';
import { LEARNING_TRACKS } from '../data/learningTracks';
import { LearningTrack } from '../types/excel';

interface LearningTrackModalProps {
  isOpen: boolean;
  currentTrack: LearningTrack | null;
  canDismiss: boolean;
  onSelect: (track: LearningTrack) => void;
  onClose: () => void;
}

function TrackCardIcon({ track }: { track: LearningTrack }) {
  switch (track) {
    case 'office':
      return <Briefcase className="w-5 h-5" aria-hidden="true" />;
    case 'umkm':
      return <Store className="w-5 h-5" aria-hidden="true" />;
    case 'student':
      return <GraduationCap className="w-5 h-5" aria-hidden="true" />;
    case 'beginner':
    default:
      return <Compass className="w-5 h-5" aria-hidden="true" />;
  }
}

export function LearningTrackModal({
  isOpen,
  currentTrack,
  canDismiss,
  onSelect,
  onClose,
}: LearningTrackModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && canDismiss) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, canDismiss, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="learning-track-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-deep/60 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && canDismiss) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-2xl bg-surface-card border border-border-neutral rounded-xl shadow-2xl p-6 sm:p-8 flex flex-col gap-6 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="self-start inline-flex items-center rounded-full bg-mint-soft text-emerald-deep border border-mint-tint px-2.5 py-0.5 font-label text-xs font-semibold">
              Jalur Belajar
            </span>
            <h2
              id="learning-track-modal-title"
              className="font-headline text-[22px] leading-[30px] sm:text-[26px] sm:leading-[34px] font-extrabold tracking-tight text-on-surface"
            >
              Tujuan utamamu belajar Excel?
            </h2>
            <p className="font-body text-sm text-on-surface-muted leading-relaxed">
              Pilih satu agar deskripsi modul, urutan latihan, dan mini-project
              langsung menyesuaikan kebutuhanmu. Semua 12 minggu tetap terbuka.
            </p>
          </div>

          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pilihan jalur belajar"
              className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-border-neutral text-on-surface-muted hover:bg-mint-soft hover:text-emerald-deep transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {LEARNING_TRACKS.map((option) => {
            const isSelected = currentTrack === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(option.id)}
                className={`group text-left rounded-lg p-4 sm:p-5 min-h-[44px] flex flex-col gap-3 transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-primary ${
                  isSelected
                    ? 'bg-mint-soft border-2 border-emerald-primary text-emerald-deep'
                    : 'bg-surface border-border-neutral hover:border-emerald-primary/70 hover:bg-mint-soft/50 text-on-surface'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-emerald-primary text-on-emerald-primary'
                        : 'bg-mint-soft text-emerald-forest group-hover:bg-emerald-primary group-hover:text-on-emerald-primary'
                    }`}
                  >
                    <TrackCardIcon track={option.id} />
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 font-label text-xs font-semibold text-emerald-forest">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Aktif</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-headline text-base font-bold leading-snug">
                    {option.label}
                  </span>
                  <span className="font-body text-xs text-on-surface-muted leading-relaxed">
                    {option.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border-neutral">
          <span className="font-body text-xs text-on-surface-muted">
            Kamu bisa mengganti jalur kapan saja dari header Roadmap atau
            Practice.
          </span>
          <button
            type="button"
            onClick={() => onSelect('beginner')}
            className="self-start sm:self-auto font-label text-xs font-semibold text-emerald-forest hover:text-emerald-deep underline underline-offset-2 cursor-pointer whitespace-nowrap"
          >
            Lewati dulu (Belajar dari Nol)
          </button>
        </div>
      </div>
    </div>
  );
}
