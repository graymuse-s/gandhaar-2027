/**
 * Vibrant Bollywood travel movie-poster PNG generator (900x1200).
 * Includes Meher in embroidered lehenga + white sneakers + single jhumka,
 * bright blue Indian Railways train, Platform 3 sign, marigold petals,
 * and the actual selected star (name + photo if available).
 */
export async function generatePosterBlob({ starName, starRole, starPhoto }) {
  const w = 900;
  const h = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Bright blue-to-golden Bollywood travel poster sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1e69b5');
  sky.addColorStop(0.36, '#62b2e4');
  sky.addColorStop(0.62, '#ffd891');
  sky.addColorStop(1, '#1d2d50');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Glowing golden sun behind the train
  const halo = ctx.createRadialGradient(450, 460, 40, 450, 460, 320);
  halo.addColorStop(0, 'rgba(255, 244, 180, 0.85)');
  halo.addColorStop(1, 'rgba(255, 244, 180, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Vibrant blue Indian Railways passenger train
  ctx.fillStyle = '#144d96';
  ctx.fillRect(36, 560, 828, 220);
  ctx.fillStyle = '#2d8be0';
  ctx.fillRect(36, 610, 828, 82);
  ctx.fillStyle = '#faf5e8';
  ctx.fillRect(36, 600, 828, 10);
  ctx.fillRect(36, 692, 828, 10);
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = '#ffe59c';
    ctx.fillRect(68 + i * 86, 622, 56, 54);
  }

  // Yellow & maroon Platform 3 vintage sign
  ctx.fillStyle = '#ffcb2e';
  ctx.fillRect(245, 70, 410, 74);
  ctx.strokeStyle = '#7e1726';
  ctx.lineWidth = 8;
  ctx.strokeRect(251, 76, 398, 62);
  ctx.fillStyle = '#1b1416';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLATFORM 3 · GANDHAAR', 450, 118);

  // Actual star portrait frame (CORS-safe fallback to glowing star emblem)
  const frameX = 480;
  const frameY = 210;
  const frameW = 310;
  const frameH = 385;
  ctx.save();
  ctx.strokeStyle = '#ffd147';
  ctx.lineWidth = 9;
  ctx.fillStyle = 'rgba(18, 40, 74, 0.9)';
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
    ctx.fillStyle = '#ffe05a';
    ctx.font = 'bold 124px Georgia, serif';
    ctx.fillText('★', frameX + frameW / 2, frameY + 230);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#fff8ea';
    ctx.fillText('GANDHAAR 2027', frameX + frameW / 2, frameY + 305);
  }
  ctx.strokeRect(frameX, frameY, frameW, frameH);
  ctx.restore();

  // Meher in crimson-gold embroidered lehenga + teal dupatta + white sneakers + single jhumka
  ctx.save();
  ctx.translate(275, 290);
  ctx.fillStyle = '#0ea5a1';
  ctx.beginPath();
  ctx.moveTo(-40, 120);
  ctx.quadraticCurveTo(-185, 165, -212, 325);
  ctx.lineTo(-140, 336);
  ctx.quadraticCurveTo(-78, 210, -20, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(-56, 372, 46, 24);
  ctx.fillRect(10, 372, 46, 24);
  ctx.fillStyle = '#e3406b';
  ctx.fillRect(-56, 392, 46, 8);
  ctx.fillRect(10, 392, 46, 8);
  ctx.fillStyle = '#c8184d';
  ctx.beginPath();
  ctx.moveTo(-42, 174);
  ctx.lineTo(42, 174);
  ctx.lineTo(108, 374);
  ctx.lineTo(-108, 374);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4c443';
  ctx.fillRect(-100, 354, 200, 16);
  ctx.fillStyle = '#c8184d';
  ctx.fillRect(-38, 102, 76, 74);
  ctx.fillStyle = '#1b1014';
  ctx.beginPath();
  ctx.arc(0, 56, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d39268';
  ctx.beginPath();
  ctx.arc(0, 60, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1b1014';
  ctx.beginPath();
  ctx.arc(-15, 58, 5.5, 0, Math.PI * 2);
  ctx.arc(15, 58, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cf1b42';
  ctx.beginPath();
  ctx.arc(0, 42, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9c1c3e';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 69, 14, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = '#f4c443';
  ctx.beginPath();
  ctx.moveTo(-46, 68);
  ctx.lineTo(-60, 94);
  ctx.lineTo(-32, 94);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Colourful floating marigold & rose petals
  for (let i = 0; i < 32; i += 1) {
    ctx.fillStyle = i % 3 === 0 ? '#ff5fa2' : i % 2 === 0 ? '#ff9f1c' : '#ffd84d';
    ctx.beginPath();
    ctx.ellipse((i * 137 + 30) % w, (i * 193 + 40) % h, 10, 6, i * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Colourful Bollywood footer card
  ctx.fillStyle = 'rgba(18, 36, 66, 0.92)';
  ctx.fillRect(0, 820, w, 380);
  ctx.strokeStyle = '#ffd147';
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe05a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('MEHER MADE IT.', 450, 926);

  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('ATTENDANCE: STILL 62%.', 450, 988);

  ctx.fillStyle = '#6fe6d7';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(String(starName || 'STAR REVEAL').toUpperCase(), 450, 1068);

  ctx.fillStyle = '#ffe8b0';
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
