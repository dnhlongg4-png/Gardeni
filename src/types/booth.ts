export type BoothStep =
  | 'idle'
  | 'unlock'
  | 'layout'
  | 'frame'
  | 'guide'
  | 'capture'
  | 'curate'
  | 'delivery';

export type LayoutCategory = 'small' | 'large';

export interface LayoutPreset {
  id: 'strip-3' | 'strip-4' | 'grid-4' | 'grid-6';
  name: string;
  subtitle: string;
  category: LayoutCategory;
  categoryLabel: string;
  sizeLabel: string;
  columns: number;
  rows: number;
  slotCount: number;
  captureCount: number;
  /** Output print aspect ratio width / height */
  printWidth: number;
  printHeight: number;
  basePrice: number;
}

export type FramePatternType =
  | 'botanical-cream'
  | 'forest-semicircle'
  | 'terracotta-ribbon'
  | 'sage-diagonal'
  | 'matcha-editorial'
  | 'espresso-classic';

export interface FrameTemplate {
  id: string;
  name: string;
  subtitle: string;
  category: 'signature' | 'botanical' | 'classic';
  bgColor: string;
  surfaceAccent: string;
  textColor: string;
  mutedTextColor: string;
  borderColor: string;
  logoTone: 'light' | 'dark' | 'terracotta' | 'forest';
  pattern: FramePatternType;
  badgeText: string;
}

export type FilterId = 'vintage1' | 'vintage2' | 'bw' | 'original';

export interface FilterPreset {
  id: FilterId;
  name: string;
  subtitle: string;
  cssFilter: string;
  canvasFilter: string;
}

export interface CapturedShot {
  id: string;
  index: number;
  dataUrl: string;
  source: 'camera' | 'demo';
  capturedAt: number;
  retakeCount: number;
}

export interface BeautySettings {
  /** -20 to +30: Làm sáng da */
  brightness: number;
  /** 0 to 100: Mịn da */
  smoothness: number;
  /** 0 to 100: Sắc da hồng hào */
  rosy: number;
  /** -20 to +20: Tương phản nhẹ */
  contrast: number;
}

export type CaptureSourceMode = 'camera' | 'demo';
