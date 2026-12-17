import { ArrowUpRight, BookOpen } from 'lucide-react';

interface PromoFooterProps {
  variant?: 'footer' | 'banner';
}

export function PromoFooter({ variant = 'footer' }: PromoFooterProps) {
  if (variant === 'banner') {
    return (
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 pb-8 pt-2">
        <div className="bg-mint-soft border border-mint-tint rounded-lg p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <span className="w-9 h-9 rounded-sm bg-emerald-primary/15 text-emerald-deep flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </span>
              <p className="font-body text-sm font-medium text-emerald-deep">
                Butuh template Excel siap pakai atau tips bisnis digital?
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <a
                href="https://instagram.com/alifrahmadian.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-sm bg-surface-card border border-emerald-primary text-emerald-forest hover:bg-emerald-primary hover:text-on-emerald-primary font-label text-xs font-semibold transition-colors duration-120 whitespace-nowrap"
              >
                <span>Follow @alifrahmadian.id</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              <a
                href="https://lynk.id/alifrahmadian"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-sm bg-emerald-deep text-on-emerald-deep hover:bg-emerald-forest font-label text-xs font-semibold transition-colors duration-120 whitespace-nowrap"
              >
                <span>Template di Lynk.id</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="pt-3 border-t border-mint-tint flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="font-body text-xs text-on-mint-soft/80">
              &copy; 2026 Alif Rahmadian | Excel &amp; Bisnis Digital
            </p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-border-neutral bg-surface-card/70 mt-auto">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <p className="font-body text-xs sm:text-sm text-on-surface-muted">
            Butuh template Excel siap pakai atau tips bisnis digital?
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <a
              href="https://instagram.com/alifrahmadian.id"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-sm bg-surface-card border border-border-neutral text-emerald-forest hover:border-emerald-primary hover:bg-mint-soft font-label text-xs font-semibold transition-colors duration-120 whitespace-nowrap"
            >
              <span>Follow @alifrahmadian.id</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <a
              href="https://lynk.id/alifrahmadian"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-3.5 py-2 sm:py-1.5 rounded-sm bg-mint-soft border border-mint-tint text-emerald-deep hover:bg-mint-tint font-label text-xs font-semibold transition-colors duration-120 whitespace-nowrap"
            >
              <span>Template di Lynk.id</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="font-body text-xs text-on-surface-muted">
          &copy; 2026 Alif Rahmadian | Excel &amp; Bisnis Digital
        </p>
      </div>
    </footer>
  );
}
