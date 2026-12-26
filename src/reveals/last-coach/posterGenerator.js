/**
 * Generates a clean, UI-free 900x1200 movie-poster PNG combining Meher,
 * the blue passenger train, golden-hour Platform 3, marigold petals,
 * and the actual selected star (name + photo if available).
 */
export async function generatePosterBlob({ starName, starRole, starPhoto }) {
  const w = 900;
  const h = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Golden-hour sunset sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#2d0c24');
  sky.addColorStop(0.42, '#8b263c');
  sky.addColorStop(0.7, '#f29f4b');
  sky.addColorStop(1, '#261018');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Glowing sun halo
  const halo = ctx.createRadialGradient(450, 420, 40, 450, 420, 380);
  halo.addColorStop(0, 'rgba(255, 232, 150, 0.75)');
  halo.addColorStop(1, 'rgba(255, 232, 150, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Blue passenger train silhouette behind
  ctx.fillStyle = '#183f78';
  ctx.fillRect(40, 560, 820, 210);
  ctx.fillStyle = '#2972b6';
  ctx.fillRect(40, 610, 820, 74);
  ctx.fillStyle = '#f6ecd2';
  ctx.fillRect(40, 602, 820, 8);
  ctx.fillRect(40, 684, 820, 9);
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = '#ffd57a';
    ctx.fillRect(72 + i * 86, 622, 54, 48);
  }

  // Platform 3 yellow-black vintage board
  ctx.fillStyle = '#f6bd28';
  ctx.fillRect(260, 74, 380, 70);
  ctx.strokeStyle = '#181414';
  ctx.lineWidth = 6;
  ctx.strokeRect(266, 80, 368, 58);
  ctx.fillStyle = '#181414';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLATFORM 3 · GANDHAAR', 450, 120);

  // Optional actual star portrait framed cleanly (CORS-safe fallback to glowing star emblem)
  const frameX = 480;
  const frameY = 210;
  const frameW = 310;
  const frameH = 390;
  ctx.save();
  ctx.strokeStyle = '#ffd152';
  ctx.lineWidth = 8;
  ctx.fillStyle = 'rgba(20, 6, 14, 0.85)';
  ctx.fillRect(frameX, frameY, frameW, frameH);
  let drewPhoto = false;
  if (starPhoto) {
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = starPhoto;
      });
      ctx.drawImage(img, frameX, frameY, frameW, frameH);
      drewPhoto = true;
    } catch {
      drewPhoto = false;
    }
  }
  if (!drewPhoto) {
    ctx.fillStyle = '#ffd152';
    ctx.font = 'bold 120px Georgia, serif';
    ctx.fillText('★', frameX + frameW / 2, frameY + 230);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#fff3dc';
    ctx.fillText('GANDHAAR 2027', frameX + frameW / 2, frameY + 305);
  }
  ctx.strokeRect(frameX, frameY, frameW, frameH);
  ctx.restore();

  // Stylized Meher illustration in crimson-gold lehenga + white sneakers + single jhumka
  ctx.save();
  ctx.translate(275, 290);
  // Flowing teal dupatta
  ctx.fillStyle = '#0ea5a1';
  ctx.beginPath();
  ctx.moveTo(-40, 120);
  ctx.quadraticCurveTo(-180, 170, -210, 320);
  ctx.lineTo(-140, 330);
  ctx.quadraticCurveTo(-80, 210, -20, 150);
  ctx.closePath();
  ctx.fill();
  // White sneakers peeking out
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(-56, 372, 46, 24);
  ctx.fillRect(10, 372, 46, 24);
  ctx.fillStyle = '#e3406b';
  ctx.fillRect(-56, 392, 46, 8);
  ctx.fillRect(10, 392, 46, 8);
  // Flared lehenga skirt
  ctx.fillStyle = '#c81d4e';
  ctx.beginPath();
  ctx.moveTo(-44, 175);
  ctx.lineTo(44, 175);
  ctx.lineTo(106, 374);
  ctx.lineTo(-106, 374);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4c443';
  ctx.fillRect(-100, 356, 200, 14);
  // Choli
  ctx.fillStyle = '#c81d4e';
  ctx.fillRect(-38, 102, 76, 74);
  // Head & hair
  ctx.fillStyle = '#1d1115';
  ctx.beginPath();
  ctx.arc(0, 56, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a63';
  ctx.beginPath();
  ctx.arc(0, 60, 44, 0, Math.PI * 2);
  ctx.fill();
  // Eyes & smile
  ctx.fillStyle = '#1d1115';
  ctx.beginPath();
  ctx.arc(-15, 58, 5.5, 0, Math.PI * 2);
  ctx.arc(15, 58, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6c1630';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 68, 14, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Single swinging golden jhumka!
  ctx.fillStyle = '#f4c443';
  ctx.beginPath();
  ctx.moveTo(-46, 68);
  ctx.lineTo(-60, 92);
  ctx.lineTo(-32, 92);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Floating marigold petals
  for (let i = 0; i < 28; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#ff9f1c' : '#ffd152';
    ctx.beginPath();
    ctx.ellipse((i * 137 + 30) % w, (i * 193 + 40) % h, 10, 6, i * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Movie-poster typography footer
  ctx.fillStyle = 'rgba(22, 6, 14, 0.88)';
  ctx.fillRect(0, 820, w, 380);
  ctx.strokeStyle = '#ffd152';
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd559';
  ctx.font = 'bold 82px Georgia, serif';
  ctx.fillText('MEHER MADE IT.', 450, 928);

  ctx.fillStyle = '#fff3dc';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('ATTENDANCE: STILL 62%.', 450, 988);

  ctx.fillStyle = '#ff8bb4';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(String(starName || 'STAR REVEAL').toUpperCase(), 450, 1068);

  ctx.fillStyle = '#e7d7b8';
  ctx.font = '24px sans-serif';
  ctx.fillText(String(starRole || 'Gandhaar 2027 · Last Coach Express'), 450, 1114);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function downloadPoster(meta) {
  const blob = await generatePosterBlob(meta);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'last-coach-to-gandhaar-poster.png';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export async function sharePoster(meta) {
  const blob = await generatePosterBlob(meta);
  if (!blob) return 'failed';
  const file = new File([blob], 'last-coach-to-gandhaar-poster.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({
        title: 'Last Coach to Gandhaar',
        text: `Meher made it! Attendance: still 62%. ${meta.starName || ''}`,
        files: [file],
      });
      return 'shared';
    } catch {
      // fall back to download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'last-coach-to-gandhaar-poster.png';
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  return 'downloaded';
}
