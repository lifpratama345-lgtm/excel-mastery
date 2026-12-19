import { useState } from 'react';
import { Award, Check, Download } from 'lucide-react';
import { downloadMilestoneBadgePng } from '../utils/badgeCanvas';
import { getUserInitials } from './UserAvatar';

interface MilestoneCardProps {
  milestoneTitle: string;
  subtitle: string;
  userName: string;
  xpEarned: number;
  isMonthMilestone?: boolean;
}

export function MilestoneCard({
  milestoneTitle,
  subtitle,
  userName,
  xpEarned,
  isMonthMilestone = false,
}: MilestoneCardProps) {
  const [downloaded, setDownloaded] = useState(false);
  const initials = getUserInitials(userName);

  const handleDownload = () => {
    downloadMilestoneBadgePng({
      milestoneTitle,
      userName,
      userInitials: initials,
      xpEarned,
      subtitle,
    });
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2400);
  };

  return (
    <div className="bg-surface-card text-on-surface border border-mint-tint rounded-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-11 h-11 rounded-full bg-emerald-deep text-on-emerald-deep flex items-center justify-center font-headline text-sm font-bold shrink-0 ring-2 ring-emerald-primary/40">
          {initials}
        </div>
        <div className="min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-1.5 font-label text-xs font-semibold text-emerald-forest">
            <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isMonthMilestone ? 'Milestone Month Tercapai' : 'Badge Pencapaian'}
            </span>
            <span aria-hidden="true" className="text-border-neutral">
              ·
            </span>
            <span className="text-on-surface-muted font-medium">
              @alifrahmadian.id
            </span>
          </div>
          <p className="font-headline text-sm sm:text-[15px] font-bold text-on-surface leading-snug">
            &ldquo;Selamat! Saya baru saja menamatkan {milestoneTitle} di
            ExcelMastery!&rdquo;
          </p>
          <p className="font-body text-xs text-on-surface-muted tabular-nums">
            {userName} · +{new Intl.NumberFormat('id-ID').format(xpEarned)} XP
            diraih
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownload}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-0 px-4 py-2 rounded-sm font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          downloaded
            ? 'bg-mint-soft text-emerald-deep border border-emerald-primary'
            : 'bg-emerald-deep text-on-emerald-deep hover:bg-emerald-forest'
        }`}
      >
        {downloaded ? (
          <>
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Badge Diunduh!</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download Badge</span>
          </>
        )}
      </button>
    </div>
  );
}
