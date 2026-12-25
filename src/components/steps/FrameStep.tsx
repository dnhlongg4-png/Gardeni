import React from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Shuffle,
} from 'lucide-react';
import {
  DEMO_STUDIO_PHOTOS,
  FILTER_PRESETS,
  FRAME_TEMPLATES,
} from '../../data/boothConfig';
import type {
  FilterId,
  FrameTemplate,
  LayoutPreset,
} from '../../types/booth';
import { shuffleSamplePhotos } from '../../utils/boothLogic';
import { playTapSound } from '../../utils/soundFx';
import { FramePreview } from '../FramePreview';

/**
 * Interlocking geometric SVG pattern rendered inside each frame swatch medallion,
 * combining nested semi-circles, quarter-arcs, diamonds, and 4-petal silhouettes.
 */
function SwatchGeometricPattern({ frame }: { frame: FrameTemplate }) {
  const accent = frame.textColor;
  const soft = frame.borderColor;

  switch (frame.pattern) {
    case 'botanical-cream':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
          <circle cx="0" cy="0" r="18" fill="none" stroke="#779276" strokeWidth="1.6" opacity="0.5" />
          <circle cx="48" cy="48" r="18" fill="none" stroke="#785B43" strokeWidth="1.6" opacity="0.4" />
          <path d="M 48 0 A 18 18 0 0 0 30 18 L 48 18 Z" fill="#EFE7D8" />
          <path d="M 0 48 A 18 18 0 0 0 18 30 L 0 30 Z" fill="#EFE7D8" />
          <path
            d="M 19 19 A 5.2 5.2 0 1 1 29 19 A 5.2 5.2 0 1 1 29 29 A 5.2 5.2 0 1 1 19 29 A 5.2 5.2 0 1 1 19 19 Z"
            fill="#779276"
            opacity="0.45"
          />
        </svg>
      );
    case 'forest-semicircle':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
          <path d="M 0 0 A 12 12 0 0 1 0 24 Z" fill={soft} opacity="0.55" />
          <path d="M 0 24 A 12 12 0 0 1 0 48 Z" fill={soft} opacity="0.55" />
          <path d="M 24 0 A 12 12 0 0 1 24 24 Z" fill={accent} opacity="0.22" />
          <path d="M 24 24 A 12 12 0 0 1 24 48 Z" fill={soft} opacity="0.55" />
          <path d="M 48 12 A 12 12 0 0 0 48 36 Z" fill={accent} opacity="0.26" />
          <line x1="24" y1="0" x2="24" y2="48" stroke={accent} strokeWidth="1" opacity="0.24" />
        </svg>
      );
    case 'terracotta-ribbon':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
          <path d="M -4 34 L 34 -4 L 46 -4 L -4 46 Z" fill={soft} opacity="0.45" />
          <path d="M 14 52 L 52 14 L 52 26 L 26 52 Z" fill={accent} opacity="0.2" />
          <circle cx="24" cy="24" r="14" fill="none" stroke={accent} strokeWidth="1.4" opacity="0.35" />
          <rect
            x="18.5"
            y="18.5"
            width="11"
            height="11"
            transform="rotate(45 24 24)"
            fill={accent}
            opacity="0.26"
          />
        </svg>
      );
    case 'sage-diagonal':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
          <g transform="rotate(26 24 24)">
            <line x1="12" y1="-10" x2="12" y2="58" stroke={accent} strokeWidth="1.2" opacity="0.35" />
            <path d="M 12 2 A 9 9 0 0 1 12 20 Z" fill={accent} opacity="0.3" />
            <path d="M 12 24 A 9 9 0 0 1 12 42 Z" fill={accent} opacity="0.3" />
            <line x1="34" y1="-10" x2="34" y2="58" stroke={accent} strokeWidth="1.2" opacity="0.35" />
            <path d="M 34 10 A 9 9 0 0 1 34 28 Z" fill={soft} opacity="0.65" />
            <path d="M 34 32 A 9 9 0 0 1 34 50 Z" fill={soft} opacity="0.65" />
          </g>
        </svg>
      );
    case 'matcha-editorial':
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
          <circle cx="0" cy="24" r="20" fill="none" stroke="#B2604E" strokeWidth="1.5" opacity="0.38" />
          <circle cx="48" cy="24" r="20" fill="none" stroke="#B2604E" strokeWidth="1.5" opacity="0.38" />
          <circle cx="24" cy="0" r="14" fill="#E4D8C4" opacity="0.9" />
          <circle cx="24" cy="48" r="14" fill="#E4D8C4" opacity="0.9" />
          <circle cx="24" cy="24" r="6" fill="none" stroke="#785B43" strokeWidth="1.4" opacity="0.5" />
        </svg>
      );
    case 'espresso-classic':
    default:
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true" className="h-full w-full">
          <path d="M 0 24 A 12 12 0 0 1 24 24 Z" fill={soft} opacity="0.65" />
          <path d="M 24 24 A 12 12 0 0 0 48 24 Z" fill={soft} opacity="0.65" />
          <circle cx="24" cy="24" r="16" fill="none" stroke={accent} strokeWidth="1.3" opacity="0.28" />
          <path d="M 24 0 A 12 12 0 0 0 24 24 Z" fill={accent} opacity="0.16" />
          <path d="M 24 24 A 12 12 0 0 1 24 48 Z" fill={accent} opacity="0.16" />
        </svg>
      );
  }
}

function InterlockingCardCornerPattern({
  primaryColor,
  secondaryColor,
}: {
  primaryColor: string;
  secondaryColor: string;
}) {
  return (
    <svg
      viewBox="0 0 144 96"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 h-[92px] w-[140px] transition-colors duration-500"
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse at 92% 14%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 88%)',
        maskImage:
          'radial-gradient(ellipse at 92% 14%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 88%)',
      }}
    >
      <g className="transition-colors duration-500">
        <path d="M 60 0 A 36 36 0 0 0 96 36 L 96 0 Z" fill={primaryColor} opacity="0.09" />
        <path d="M 96 0 A 24 24 0 0 1 144 0 Z" fill={secondaryColor} opacity="0.16" />
        <path d="M 96 36 A 24 24 0 0 1 144 36 Z" fill={primaryColor} opacity="0.11" />
        <circle cx="96" cy="36" r="16" fill="none" stroke={primaryColor} strokeWidth="1.2" opacity="0.18" />
        <path
          d="M 111 45 A 6.2 6.2 0 1 1 123 45 A 6.2 6.2 0 1 1 123 57 A 6.2 6.2 0 1 1 111 57 A 6.2 6.2 0 1 1 111 45 Z"
          fill={primaryColor}
          opacity="0.16"
        />
      </g>
    </svg>
  );
}

interface FrameStepProps {
  layout: LayoutPreset;
  selectedFrame: FrameTemplate;
  previewFilterId: FilterId;
  onSelectFrame: (frame: FrameTemplate) => void;
  onSelectPreviewFilter: (filterId: FilterId) => void;
  onContinue: () => void;
}

export function FrameStep({
  layout,
  selectedFrame,
  previewFilterId,
  onSelectFrame,
  onSelectPreviewFilter,
  onContinue,
}: FrameStepProps) {
  const [sampleSeed, setSampleSeed] = React.useState<number>(() =>
    Math.floor(Math.random() * 1000) + 17,
  );
  const swipeStartX = React.useRef<number | null>(null);

  const randomizedPhotos = React.useMemo(
    () => shuffleSamplePhotos(DEMO_STUDIO_PHOTOS, sampleSeed),
    [sampleSeed],
  );

  const activeFilterIdx = Math.max(
    0,
    FILTER_PRESETS.findIndex((f) => f.id === previewFilterId),
  );
  const activePreviewFilter =
    FILTER_PRESETS[activeFilterIdx] ?? FILTER_PRESETS[3];

  const currentFrameIdx = FRAME_TEMPLATES.findIndex(
    (f) => f.id === selectedFrame.id,
  );

  const handlePickFrame = (frame: FrameTemplate) => {
    playTapSound();
    onSelectFrame(frame);
    setSampleSeed((s) => s + 31);
  };

  const handleStepFrame = (delta: -1 | 1) => {
    const nextIdx =
      (currentFrameIdx + delta + FRAME_TEMPLATES.length) %
      FRAME_TEMPLATES.length;
    handlePickFrame(FRAME_TEMPLATES[nextIdx]);
  };

  const handleShufflePhotos = () => {
    playTapSound();
    setSampleSeed((s) => s + 73);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 36) {
      handleStepFrame(dx < 0 ? 1 : -1);
    }
  };

  const auraColor =
    selectedFrame.id === 'botanical-cream' ||
    selectedFrame.id === 'matcha-editorial'
      ? '#D9CBB8'
      : selectedFrame.bgColor;

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-4 animate-step-in">
      {/* UPPER VISUAL ANCHOR: Always-Live Frame Preview (Simultaneously shows Frame + Photo Color!) */}
      <section className="relative flex min-h-[340px] flex-1 flex-col items-center justify-center px-5 pt-1 pb-4 lg:col-span-6 lg:min-h-[520px] lg:p-0">
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="relative flex w-full flex-1 items-center justify-center touch-pan-y select-none"
        >
          {/* Floating Shuffle Sample Photos Button */}
          <button
            type="button"
            onClick={handleShufflePhotos}
            aria-label="Đổi ảnh mẫu ngẫu nhiên"
            className="tap-spring absolute top-1 right-0 z-10 inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[11px] font-medium text-[#264636] shadow-[0_2px_12px_rgba(38,70,54,0.06)] hover:bg-[#F4EFE6]"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#B2604E]" />
            Đổi ảnh
          </button>

          {/* Subtle Left/Right 1-Tap Frame Cycle Controls */}
          <button
            type="button"
            onClick={() => handleStepFrame(-1)}
            aria-label="Khung trước"
            className="tap-spring absolute left-0 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#264636] shadow-xs hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            key={`frame-${selectedFrame.id}-${sampleSeed}`}
            onClick={() => handleStepFrame(1)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleStepFrame(1);
              }
            }}
            aria-label={`Khung ${selectedFrame.name}, màu ${activePreviewFilter.name}. Chạm hoặc vuốt để đổi khung`}
            className="cursor-pointer animate-shot-pop focus-visible:outline-none"
          >
            <FramePreview
              layout={layout}
              frame={selectedFrame}
              filter={activePreviewFilter}
              samplePhotos={randomizedPhotos}
              size="sm"
            />
          </div>

          <button
            type="button"
            onClick={() => handleStepFrame(1)}
            aria-label="Khung tiếp theo"
            className="tap-spring absolute right-0 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#264636] shadow-xs hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-center text-[11px] text-[#7C7369]">
          Vuốt khung để đổi mẫu · Chọn màu ảnh trực tiếp ở dưới
        </p>
      </section>

      {/* LOWER DOCKED STUDIO CHASSIS: Unified Frame Pattern Picker + Live Photo Color Picker + CTA */}
      <section className="relative flex flex-col overflow-hidden rounded-t-[28px] bg-white px-5 pt-4 pb-safe shadow-[0_-10px_36px_rgba(38,70,54,0.07)] lg:col-span-6 lg:rounded-[30px] lg:p-7 lg:shadow-[0_8px_36px_rgba(38,70,54,0.07)]">
        <InterlockingCardCornerPattern
          primaryColor={auraColor}
          secondaryColor={selectedFrame.borderColor}
        />

        <div className="relative z-10 pr-24">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full transition-colors duration-300 ring-1 ring-[#264636]/15"
              style={{ backgroundColor: selectedFrame.bgColor }}
            />
            <span className="text-[11px] font-medium text-[#7C7369]">
              {selectedFrame.badgeText}
            </span>
          </div>
          <h1 className="mt-0.5 font-display text-[25px] leading-tight font-normal text-[#264636] lg:text-[32px]">
            {selectedFrame.name}
          </h1>
          <p className="mt-0.5 text-xs text-[#7C7369]">
            {selectedFrame.subtitle}
          </p>
        </div>

        {/* Section 1: 6 Interlocking Geometric Pattern Frame Swatches */}
        <div
          role="radiogroup"
          aria-label="Chọn mẫu khung Gardeni"
          className="relative z-10 mt-3.5 flex items-center justify-between gap-2 rounded-2xl bg-[#FAF6EE] px-3 py-2.5"
        >
          {FRAME_TEMPLATES.map((frame) => {
            const isSelected = frame.id === selectedFrame.id;
            return (
              <button
                key={frame.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={frame.name}
                onClick={() => handlePickFrame(frame)}
                className={`morph-spring relative z-10 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B2604E] ${
                  isSelected
                    ? '-translate-y-0.5 scale-110 ring-2 ring-[#264636] ring-offset-2 ring-offset-[#FAF6EE]'
                    : 'opacity-90 hover:opacity-100 hover:scale-105'
                }`}
                style={{
                  backgroundColor: frame.bgColor,
                  boxShadow:
                    'inset 0 0 0 1px rgba(38,70,54,0.16), 0 3px 10px rgba(38,70,54,0.12)',
                }}
              >
                <SwatchGeometricPattern frame={frame} />

                {isSelected && (
                  <span
                    className="animate-digit-pop absolute flex h-5 w-5 items-center justify-center rounded-full shadow-xs"
                    style={{
                      backgroundColor:
                        frame.logoTone === 'light'
                          ? 'rgba(250,246,238,0.92)'
                          : 'rgba(38,70,54,0.92)',
                      color:
                        frame.logoTone === 'light' ? '#264636' : '#FAF6EE',
                    }}
                  >
                    <Check className="h-3 w-3 stroke-[2.6]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Section 2: Direct 1-Tap Photo Color Preview Bar (Updates Live Frame Immediately!) */}
        <div className="relative z-10 mt-3">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-[11.5px] font-medium text-[#264636]">
              Màu ảnh xem trước
            </span>
            <span className="text-[11px] text-[#7C7369]">
              {activePreviewFilter.subtitle}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Chọn màu ảnh xem trước"
            className="relative grid grid-cols-4 rounded-full bg-[#FAF6EE] p-1"
          >
            <div
              aria-hidden="true"
              className="morph-spring pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(25%-2px)] rounded-full bg-[#264636] shadow-xs"
              style={{
                transform: `translate3d(${activeFilterIdx * 100}%, 0, 0)`,
              }}
            />
            {FILTER_PRESETS.map((preset) => {
              const active = preset.id === previewFilterId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    playTapSound();
                    onSelectPreviewFilter(preset.id);
                  }}
                  className={`relative z-10 h-9 rounded-full text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[#FAF6EE]'
                      : 'text-[#7C7369] hover:text-[#264636]'
                  }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Integrated Primary CTA */}
        <div className="relative z-10 mt-4">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onContinue();
            }}
            className="tap-spring inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#264636] px-8 text-[15px] font-medium text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.16)] hover:bg-[#1C3629]"
          >
            Tiếp tục
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
