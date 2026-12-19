import { useEffect, useState } from 'react';

interface CelebrationConfettiProps {
  triggerKey: string | null;
}

const CONFETTI_COLORS = [
  '#10B981',
  '#34D399',
  '#064E3B',
  '#F59E0B',
  '#D1FAE5',
  '#059669',
];

const PIECES = Array.from({ length: 34 }, (_, idx) => {
  const angle = (idx / 34) * 100;
  return {
    id: idx,
    left: `${4 + (angle * 0.92)}%`,
    delay: `${(idx % 7) * 0.09}s`,
    duration: `${1.9 + (idx % 5) * 0.25}s`,
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    rotation: (idx % 2 === 0 ? 1 : -1) * (180 + (idx % 4) * 90),
    drift: `${((idx % 5) - 2) * 32}px`,
    isCircle: idx % 3 === 0,
    width: idx % 3 === 0 ? '8px' : '9px',
    height: idx % 3 === 0 ? '8px' : '5px',
  };
});

export function CelebrationConfetti({ triggerKey }: CelebrationConfettiProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!triggerKey) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 3200);
    return () => window.clearTimeout(timer);
  }, [triggerKey]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {PIECES.map((piece) => (
        <span
          key={piece.id}
          className="absolute top-0 confetti-piece"
          style={{
            left: piece.left,
            width: piece.width,
            height: piece.height,
            backgroundColor: piece.color,
            borderRadius: piece.isCircle ? '9999px' : '2px',
            animationDelay: piece.delay,
            animationDuration: piece.duration,
            ['--confetti-drift' as string]: piece.drift,
            ['--confetti-rot' as string]: `${piece.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}
