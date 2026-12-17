import { useEffect, useState } from 'react';
import { isSafeHttpUrl } from '../services/supabaseData';

export function getUserInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'EM';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

interface UserAvatarProps {
  avatarUrl: string | null;
  displayName: string;
  size?: 'sm' | 'lg';
}

export function UserAvatar({
  avatarUrl,
  displayName,
  size = 'sm',
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const safeUrl = isSafeHttpUrl(avatarUrl) ? avatarUrl : null;
  const initials = getUserInitials(displayName);

  const dimensionClasses =
    size === 'lg' ? 'w-16 h-16 text-xl' : 'w-9 h-9 text-xs';

  if (safeUrl && !imgFailed) {
    return (
      <img
        src={safeUrl}
        alt={displayName}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${dimensionClasses} rounded-full object-cover border-2 border-emerald-primary shrink-0`}
      />
    );
  }

  return (
    <span
      aria-label={displayName}
      className={`${dimensionClasses} rounded-full bg-mint-tint text-emerald-deep font-headline font-bold flex items-center justify-center border-2 border-emerald-primary shrink-0 select-none`}
    >
      {initials}
    </span>
  );
}
