export interface MilestoneBadgePayload {
  milestoneTitle: string;
  userName: string;
  userInitials: string;
  xpEarned: number;
  subtitle: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadMilestoneBadgePng(payload: MilestoneBadgePayload): void {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep Emerald Story Gradient Background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#022C22');
  bg.addColorStop(0.5, '#064E3B');
  bg.addColorStop(1, '#065F46');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle Excel-inspired grid lines
  ctx.strokeStyle = 'rgba(209, 250, 229, 0.07)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Soft decorative glow circles
  const glowTop = ctx.createRadialGradient(540, 320, 40, 540, 320, 480);
  glowTop.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
  glowTop.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, width, 900);

  // Brand top label
  ctx.fillStyle = '#A7F3D0';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXCELMASTERY ID', width / 2, 180);

  ctx.fillStyle = 'rgba(209, 250, 229, 0.78)';
  ctx.font = '500 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Sertifikat Pencapaian Belajar', width / 2, 228);

  // Main White Card
  const cardX = 84;
  const cardY = 320;
  const cardW = width - cardX * 2;
  const cardH = 1220;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Top emerald accent bar inside card
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, 24, 12);
  ctx.fillStyle = '#10B981';
  ctx.fill();
  ctx.restore();

  // Medal Circle
  const cx = width / 2;
  const medalY = cardY + 170;
  ctx.beginPath();
  ctx.arc(cx, medalY, 92, 0, Math.PI * 2);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#10B981';
  ctx.stroke();

  // Checkmark / Trophy symbol inside medal
  ctx.strokeStyle = '#064E3B';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 34, medalY + 2);
  ctx.lineTo(cx - 8, medalY + 28);
  ctx.lineTo(cx + 38, medalY - 24);
  ctx.stroke();

  // Milestone kicker
  ctx.fillStyle = '#065F46';
  ctx.font = '700 28px "DM Sans", system-ui, sans-serif';
  ctx.fillText('PENCAPAIAN RESMI', cx, medalY + 150);

  // Main Celebration Headline
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
  const mainHeadline = `Selamat! Saya baru saja menamatkan ${payload.milestoneTitle} di ExcelMastery!`;
  const lines = wrapText(ctx, mainHeadline, cardW - 140);
  let textY = medalY + 235;
  for (const line of lines) {
    ctx.fillText(line, cx, textY);
    textY += 68;
  }

  // Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = '500 30px "DM Sans", system-ui, sans-serif';
  const subLines = wrapText(ctx, payload.subtitle, cardW - 160);
  textY += 16;
  for (const line of subLines) {
    ctx.fillText(line, cx, textY);
    textY += 44;
  }

  // Divider
  const dividerY = cardY + 760;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 90, dividerY);
  ctx.lineTo(cardX + cardW - 90, dividerY);
  ctx.stroke();

  // User Initials Avatar + Name
  const avatarY = dividerY + 100;
  ctx.beginPath();
  ctx.arc(cx, avatarY, 54, 0, Math.PI * 2);
  ctx.fillStyle = '#064E3B';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(payload.userInitials, cx, avatarY + 2);
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(payload.userName, cx, avatarY + 105);

  // XP Earned Highlight Box
  const xpBoxW = 460;
  const xpBoxH = 92;
  const xpBoxX = cx - xpBoxW / 2;
  const xpBoxY = avatarY + 145;
  drawRoundedRect(ctx, xpBoxX, xpBoxY, xpBoxW, xpBoxH, 46);
  ctx.fillStyle = '#ECFDF5';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#10B981';
  ctx.stroke();

  ctx.fillStyle = '#064E3B';
  ctx.font = '800 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `+${new Intl.NumberFormat('id-ID').format(payload.xpEarned)} XP Diraih`,
    cx,
    xpBoxY + xpBoxH / 2 + 2
  );
  ctx.textBaseline = 'alphabetic';

  // Formatted Indonesian Date
  const dateStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  ctx.fillStyle = '#64748B';
  ctx.font = '500 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText(dateStr, cx, cardY + cardH - 64);

  // Subtle Watermark Footer
  ctx.fillStyle = '#D1FAE5';
  ctx.font = '700 32px "DM Sans", system-ui, sans-serif';
  ctx.fillText('@alifrahmadian.id', cx, 1690);

  ctx.fillStyle = 'rgba(209, 250, 229, 0.72)';
  ctx.font = '500 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Belajar Excel Interaktif • Gratis dari Nol sampai Mahir', cx, 1742);

  // Trigger Download
  const slug = payload.milestoneTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const link = document.createElement('a');
  link.download = `badge-excelmastery-${slug || 'milestone'}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
