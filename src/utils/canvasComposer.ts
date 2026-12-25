import type {
  BeautySettings,
  FilterPreset,
  FrameTemplate,
  LayoutPreset,
} from '../types/booth';
import { buildCombinedPhotoFilter } from './boothLogic';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function getTrimmedLogoCanvas(
  img: HTMLImageElement,
  tintColor: string,
): HTMLCanvasElement {
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.naturalWidth || img.width;
  srcCanvas.height = img.naturalHeight || img.height;
  const sctx = srcCanvas.getContext('2d');
  if (!sctx) return srcCanvas;

  sctx.drawImage(img, 0, 0);
  const { width, height } = srcCanvas;
  const data = sctx.getImageData(0, 0, width, height).data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 20) {
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!found) return srcCanvas;

  const pad = 8;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, maxX - minX + pad * 2);
  const sh = Math.min(height - sy, maxY - minY + pad * 2);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = sw;
  outCanvas.height = sh;
  const octx = outCanvas.getContext('2d');
  if (!octx) return outCanvas;

  octx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  octx.globalCompositeOperation = 'source-in';
  octx.fillStyle = tintColor;
  octx.fillRect(0, 0, sw, sh);
  octx.globalCompositeOperation = 'source-over';
  return outCanvas;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  filter: string,
  smoothOverlayOpacity = 0,
  rosyOverlayOpacity = 0,
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 4;
  }

  ctx.filter = filter === 'none' ? 'none' : filter;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  // Skin-smoothing soft focus glow pass
  if (smoothOverlayOpacity > 0) {
    ctx.globalAlpha = smoothOverlayOpacity;
    ctx.filter =
      filter === 'none' ? 'blur(5px) brightness(106%)' : `${filter} blur(5px)`;
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.globalAlpha = 1;
  }

  ctx.filter = 'none';

  // Subtle warm rosy tint pass
  if (rosyOverlayOpacity > 0) {
    ctx.fillStyle = `rgba(232, 168, 152, ${rosyOverlayOpacity})`;
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();
}

function drawFourPetalFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha = 1,
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const offset = r * 0.52;
  const petalR = r * 0.56;
  const positions = [
    [cx, cy - offset],
    [cx + offset, cy],
    [cx, cy + offset],
    [cx - offset, cy],
  ];
  ctx.beginPath();
  for (const [px, py] of positions) {
    ctx.moveTo(px + petalR, py);
    ctx.arc(px, py, petalR, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawFramePattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: FrameTemplate,
) {
  ctx.save();
  if (frame.pattern === 'forest-semicircle') {
    ctx.fillStyle = 'rgba(250, 246, 238, 0.08)';
    const colW = 72;
    for (let col = 0; col < Math.ceil(w / colW); col++) {
      for (let row = 0; row < Math.ceil(h / (colW * 2)) + 1; row++) {
        const cx = col * colW;
        const cy = row * colW * 2 + (col % 2 === 0 ? 0 : colW);
        ctx.beginPath();
        ctx.arc(cx, cy, colW * 0.65, -Math.PI / 2, Math.PI / 2);
        ctx.fill();
      }
    }
  } else if (frame.pattern === 'sage-diagonal') {
    ctx.strokeStyle = 'rgba(250, 246, 238, 0.14)';
    ctx.lineWidth = 5;
    for (let i = -h; i < w + h; i += 88) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.55, h);
      ctx.stroke();
    }
  } else if (frame.pattern === 'botanical-cream') {
    drawFourPetalFlower(ctx, w * 0.12, h * 0.06, 95, '#779276', 0.14);
    drawFourPetalFlower(ctx, w * 0.9, h * 0.93, 125, '#B2604E', 0.11);
  } else if (frame.pattern === 'terracotta-ribbon') {
    ctx.fillStyle = 'rgba(250, 246, 238, 0.08)';
    ctx.fillRect(0, 0, w, 54);
    ctx.fillRect(0, h - 54, w, 54);
    drawFourPetalFlower(ctx, w * 0.88, h * 0.92, 90, '#FAF6EE', 0.12);
  } else if (frame.pattern === 'matcha-editorial') {
    ctx.strokeStyle = '#D4C3AE';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    drawFourPetalFlower(ctx, w * 0.88, h * 0.07, 68, '#779276', 0.16);
  } else if (frame.pattern === 'espresso-classic') {
    ctx.strokeStyle = 'rgba(212, 195, 174, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    drawFourPetalFlower(ctx, w * 0.14, h * 0.92, 84, '#D4C3AE', 0.12);
  }
  ctx.restore();
}

export async function renderCompositePrintPng(params: {
  layout: LayoutPreset;
  frame: FrameTemplate;
  filter: FilterPreset;
  beauty?: BeautySettings;
  photoDataUrls: string[];
}): Promise<string> {
  const { layout, frame, filter, beauty, photoDataUrls } = params;
  const combined = buildCombinedPhotoFilter(filter, beauty);
  const W = layout.printWidth;
  const H = layout.printHeight;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Không thể khởi tạo bộ kết xuất ảnh Canvas.');
  }

  // 1. Background
  ctx.fillStyle = frame.bgColor;
  ctx.fillRect(0, 0, W, H);

  // 2. Signature Gardeni Pattern
  drawFramePattern(ctx, W, H, frame);

  // 3. Slot Geometry
  const isStrip = layout.columns === 1;
  const padX = isStrip ? 44 : 58;
  const padTop = isStrip ? 62 : 76;
  const footerHeight = isStrip ? 210 : 210;
  const gap = isStrip ? 26 : 32;

  const availW = W - padX * 2 - gap * (layout.columns - 1);
  const availH = H - padTop - footerHeight - gap * (layout.rows - 1);
  const cellW = availW / layout.columns;
  const cellH = availH / layout.rows;

  // 4. Load & Draw Photos
  const loadedPhotos = await Promise.all(
    photoDataUrls.map((url) => loadImage(url).catch(() => null)),
  );

  for (let i = 0; i < layout.slotCount; i++) {
    const col = i % layout.columns;
    const row = Math.floor(i / layout.columns);
    const x = padX + col * (cellW + gap);
    const y = padTop + row * (cellH + gap);

    // Subtle photo bed border
    ctx.save();
    ctx.fillStyle = frame.surfaceAccent;
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, cellW + 4, cellH + 4, 14);
    ctx.fill();
    ctx.restore();

    const img = loadedPhotos[i];
    if (img) {
      drawCoverImage(
        ctx,
        img,
        x,
        y,
        cellW,
        cellH,
        12,
        combined.canvasFilter,
        combined.smoothOverlayOpacity,
        combined.rosyOverlayOpacity,
      );
    }
  }

  // 5. Footer Brand Signature (Official Gardeni Wordmark + Flower Mark)
  const footerTop = H - footerHeight + 18;
  const logoColor =
    frame.logoTone === 'light'
      ? '#FAF6EE'
      : frame.logoTone === 'terracotta'
        ? '#B2604E'
        : '#264636';

  try {
    const logoImg = await loadImage('/assets/gardeni/logos/logo-positive-04.png');
    const trimmedLogo = getTrimmedLogoCanvas(logoImg, logoColor);
    const targetH = isStrip ? 56 : 64;
    const targetW = (trimmedLogo.width / trimmedLogo.height) * targetH;
    ctx.drawImage(
      trimmedLogo,
      (W - targetW) / 2,
      footerTop + 26,
      targetW,
      targetH,
    );
  } catch {
    ctx.fillStyle = logoColor;
    ctx.font = '700 54px "UVN Nhan", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('gardeni', W / 2, footerTop + 72);
  }

  // Subtle horizontal divider & date stamp
  ctx.save();
  ctx.strokeStyle = frame.borderColor;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX + 24, footerTop + 108);
  ctx.lineTo(W - padX - 24, footerTop + 108);
  ctx.stroke();
  ctx.restore();

  const today = new Date();
  const formattedDate = `${String(today.getDate()).padStart(2, '0')}.${String(
    today.getMonth() + 1,
  ).padStart(2, '0')}.${today.getFullYear()}`;

  ctx.save();
  ctx.fillStyle = frame.mutedTextColor;
  ctx.font = '500 22px "SVN Gilroy", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`gardeni photobooth  ·  ${formattedDate}`, W / 2, footerTop + 144);
  ctx.restore();

  return canvas.toDataURL('image/png', 0.96);
}
