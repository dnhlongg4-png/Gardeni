import type {
  BeautySettings,
  BoothStep,
  CapturedShot,
  FilterPreset,
  LayoutCategory,
} from '../types/booth';
import { EXTRA_COPY_PRICE } from '../data/boothConfig';

export interface CodeValidationResult {
  valid: boolean;
  normalizedCode: string;
  error?: string;
}

export interface SessionPackageInfo {
  category: LayoutCategory;
  packageLabel: string;
  copies: number;
}

/**
 * Decodes prepaid package orientation and copy count from the session code.
 * Codes starting with N/4/6/8/9 unlock Khổ ảnh ngang (4×6); other codes unlock Dải ảnh dọc (2×6).
 */
export function resolveSessionPackage(normalizedCode: string): SessionPackageInfo {
  const code = normalizedCode.trim().toUpperCase();
  const isHorizontalLarge = /^[N4689]/.test(code);
  if (isHorizontalLarge) {
    return {
      category: 'large',
      packageLabel: 'Gói khổ ảnh ngang · 4×6 inch',
      copies: 2,
    };
  }
  return {
    category: 'small',
    packageLabel: 'Gói dải ảnh dọc · 2×6 inch',
    copies: 2,
  };
}

/**
 * Validates the kiosk activation code entered on the Unlock screen.
 * Accepts any 4–12 character alphanumeric code (matching the simple code-entry UX in 2.svg).
 */
export function validateSessionCode(rawCode: string): CodeValidationResult {
  const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '');
  if (!normalized) {
    return {
      valid: false,
      normalizedCode: '',
      error: 'Vui lòng nhập mã phiên chụp để tiếp tục.',
    };
  }
  if (normalized.length < 4) {
    return {
      valid: false,
      normalizedCode: normalized,
      error: 'Mã chụp cần có ít nhất 4 ký tự (chữ hoặc số).',
    };
  }
  if (normalized.length > 12) {
    return {
      valid: false,
      normalizedCode: normalized,
      error: 'Mã chụp không vượt quá 12 ký tự.',
    };
  }
  if (!/^[A-Z0-9-]+$/.test(normalized)) {
    return {
      valid: false,
      normalizedCode: normalized,
      error: 'Mã chụp chỉ bao gồm chữ cái không dấu và chữ số.',
    };
  }
  return {
    valid: true,
    normalizedCode: normalized,
  };
}

/**
 * Creates an empty slot assignment array sized to the selected layout's slot count.
 */
export function createEmptySlots(slotCount: number): (string | null)[] {
  return Array.from({ length: slotCount }, () => null);
}

/**
 * Assigns a captured photo ID into a target slot (or the first available empty slot).
 * If all slots are full and no targetIndex is given, replaces the last slot.
 */
export function assignPhotoToSlot(
  slots: (string | null)[],
  photoId: string,
  targetIndex?: number,
): (string | null)[] {
  const next = [...slots];
  if (
    typeof targetIndex === 'number' &&
    targetIndex >= 0 &&
    targetIndex < next.length
  ) {
    next[targetIndex] = photoId;
    return next;
  }
  const firstEmpty = next.findIndex((item) => item === null);
  if (firstEmpty !== -1) {
    next[firstEmpty] = photoId;
    return next;
  }
  if (next.length > 0) {
    next[next.length - 1] = photoId;
  }
  return next;
}

/**
 * Swaps two slots in the frame preview (for touch-to-swap or drag-and-drop).
 */
export function swapSlotPhotos(
  slots: (string | null)[],
  indexA: number,
  indexB: number,
): (string | null)[] {
  if (
    indexA === indexB ||
    indexA < 0 ||
    indexB < 0 ||
    indexA >= slots.length ||
    indexB >= slots.length
  ) {
    return slots;
  }
  const next = [...slots];
  const temp = next[indexA];
  next[indexA] = next[indexB];
  next[indexB] = temp;
  return next;
}

/**
 * Clears a specific slot back to null.
 */
export function clearSlotPhoto(
  slots: (string | null)[],
  slotIndex: number,
): (string | null)[] {
  if (slotIndex < 0 || slotIndex >= slots.length) {
    return slots;
  }
  const next = [...slots];
  next[slotIndex] = null;
  return next;
}

/**
 * Automatically fills any empty slots sequentially with unused captured shots first,
 * falling back to available shots in order.
 */
export function autoFillSlots(
  slots: (string | null)[],
  photos: readonly CapturedShot[],
): (string | null)[] {
  if (photos.length === 0) {
    return slots;
  }
  const next = [...slots];
  const used = new Set(next.filter((id): id is string => id !== null));
  const unusedIds = photos.map((p) => p.id).filter((id) => !used.has(id));
  let unusedCursor = 0;
  let fallbackCursor = 0;

  for (let i = 0; i < next.length; i++) {
    if (next[i] === null) {
      if (unusedCursor < unusedIds.length) {
        next[i] = unusedIds[unusedCursor++];
      } else {
        next[i] = photos[fallbackCursor % photos.length].id;
        fallbackCursor++;
      }
    }
  }
  return next;
}

/**
 * Checks whether every slot in the frame has a photo assigned.
 */
export function isFrameComplete(slots: readonly (string | null)[]): boolean {
  return slots.length > 0 && slots.every((item) => item !== null);
}

/**
 * Calculates total price in VND. First 2 copies are included in basePrice,
 * or 1 copy = basePrice and each additional copy above 2 adds EXTRA_COPY_PRICE.
 */
export function calculateTotalPrice(basePrice: number, copies: number): number {
  const safeCopies = Math.max(1, Math.min(4, Math.floor(copies)));
  const extraCopies = Math.max(0, safeCopies - 2);
  return basePrice + extraCopies * EXTRA_COPY_PRICE;
}

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

/**
 * Maps internal 8-screen flow to the 5-stage header progress index (0..4),
 * or -1 when on Idle / Unlock screens.
 */
export function getProgressStageIndex(step: BoothStep): number {
  switch (step) {
    case 'layout':
      return 0;
    case 'frame':
      return 1;
    case 'guide':
    case 'capture':
      return 2;
    case 'curate':
      return 3;
    case 'delivery':
      return 4;
    default:
      return -1;
  }
}

export function getPreviousStep(step: BoothStep): BoothStep | null {
  switch (step) {
    case 'unlock':
      return 'idle';
    case 'layout':
      return 'unlock';
    case 'frame':
      return 'layout';
    case 'guide':
      return 'frame';
    case 'capture':
      return 'guide';
    case 'curate':
      return 'capture';
    case 'delivery':
      return 'curate';
    default:
      return null;
  }
}

export function isBeautyDefault(beauty: BeautySettings): boolean {
  return (
    beauty.brightness === 0 &&
    beauty.smoothness === 0 &&
    beauty.rosy === 0 &&
    beauty.contrast === 0
  );
}

/**
 * Combines the chosen photo color filter with Beauty adjustment sliders
 * into a unified CSS / Canvas filter string plus subtle skin-smoothing glow metrics.
 */
export function buildCombinedPhotoFilter(
  filter: FilterPreset | undefined,
  beauty?: BeautySettings,
): {
  cssFilter: string;
  canvasFilter: string;
  smoothOverlayOpacity: number;
  rosyOverlayOpacity: number;
} {
  const baseCss = filter && filter.cssFilter !== 'none' ? [filter.cssFilter] : [];
  const baseCanvas =
    filter && filter.canvasFilter !== 'none' ? [filter.canvasFilter] : [];

  if (!beauty || isBeautyDefault(beauty)) {
    return {
      cssFilter: baseCss.length > 0 ? baseCss.join(' ') : 'none',
      canvasFilter: baseCanvas.length > 0 ? baseCanvas.join(' ') : 'none',
      smoothOverlayOpacity: 0,
      rosyOverlayOpacity: 0,
    };
  }

  const brightnessPct = Math.round(
    100 + beauty.brightness + beauty.smoothness * 0.06,
  );
  const contrastPct = Math.round(
    100 + beauty.contrast - beauty.smoothness * 0.09,
  );
  const saturatePct = Math.round(100 + beauty.rosy * 0.16);

  if (brightnessPct !== 100) {
    baseCss.push(`brightness(${(brightnessPct / 100).toFixed(2)})`);
    baseCanvas.push(`brightness(${brightnessPct}%)`);
  }
  if (contrastPct !== 100) {
    baseCss.push(`contrast(${(contrastPct / 100).toFixed(2)})`);
    baseCanvas.push(`contrast(${contrastPct}%)`);
  }
  if (saturatePct !== 100) {
    baseCss.push(`saturate(${(saturatePct / 100).toFixed(2)})`);
    baseCanvas.push(`saturate(${saturatePct}%)`);
  }

  return {
    cssFilter: baseCss.length > 0 ? baseCss.join(' ') : 'none',
    canvasFilter: baseCanvas.length > 0 ? baseCanvas.join(' ') : 'none',
    smoothOverlayOpacity: Number(((beauty.smoothness / 100) * 0.28).toFixed(3)),
    rosyOverlayOpacity: Number(((beauty.rosy / 100) * 0.14).toFixed(3)),
  };
}

/**
 * Returns a deterministically shuffled copy of sample photo URLs given a seed
 * so frame previews showcase randomized real photo combinations.
 */
export function shuffleSamplePhotos(
  photos: readonly string[],
  seed: number,
): string[] {
  const arr = [...photos];
  let s = Math.abs(Math.floor(seed)) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

