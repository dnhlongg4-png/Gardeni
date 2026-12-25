import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { DEMO_STUDIO_PHOTOS } from '../../data/boothConfig';
import type { LayoutPreset } from '../../types/booth';
import { playTapSound } from '../../utils/soundFx';
import { GardeniLogo, TeaFlowerSymbol } from '../GardeniGraphics';

interface LayoutStepProps {
  sessionCode: string;
  packageLabel: string;
  layouts: readonly LayoutPreset[];
  selectedLayout: LayoutPreset;
  onSelectLayout: (layout: LayoutPreset) => void;
  onContinue: () => void;
}

function MiniLayoutIcon({
  layout,
  selected,
}: {
  layout: LayoutPreset;
  selected: boolean;
}) {
  const isStrip = layout.columns === 1;
  return (
    <div
      className={`flex flex-col justify-between rounded-[7px] p-1.5 transition-colors ${
        selected ? 'bg-[#264636]' : 'bg-[#EFE8DC]'
      } ${isStrip ? 'h-12 w-6' : 'h-12 w-9'}`}
    >
      <div
        className="grid flex-1 gap-[2.5px]"
        style={{
          gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: layout.slotCount }).map((_, idx) => (
          <div
            key={idx}
            className={`rounded-[2px] ${
              selected ? 'bg-[#FAF6EE]/92' : 'bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function LayoutStep({
  sessionCode,
  packageLabel,
  layouts,
  selectedLayout,
  onSelectLayout,
  onContinue,
}: LayoutStepProps) {
  const [morphPulse, setMorphPulse] = React.useState(0);
  const isStrip = selectedLayout.columns === 1;

  const handleSelectLayout = (layout: LayoutPreset) => {
    playTapSound();
    onSelectLayout(layout);
    setMorphPulse((p) => p + 1);
  };

  const handleCycleLayout = () => {
    if (layouts.length < 2) return;
    const currentIdx = layouts.findIndex((l) => l.id === selectedLayout.id);
    const next = layouts[(currentIdx + 1) % layouts.length];
    handleSelectLayout(next);
  };

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-4 animate-step-in">
      {/* UPPER VISUAL ANCHOR: Live Morphing Photo Print Preview */}
      <section className="relative flex min-h-[280px] flex-1 flex-col items-center justify-center px-5 pt-2 pb-5 lg:col-span-6 lg:min-h-[480px] lg:p-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#EFE7D8]/80 blur-2xl lg:h-72 lg:w-72"
        />
        <TeaFlowerSymbol
          color="#779276"
          className="pointer-events-none absolute top-6 right-8 h-12 w-12 opacity-12"
        />

        {/* Interactive Live Print — Tap directly to switch between layouts in package */}
        <button
          type="button"
          onClick={handleCycleLayout}
          aria-label={`Khổ ${selectedLayout.name}. Chạm ảnh để đổi nhanh bố cục`}
          className="group relative flex items-center justify-center py-2 focus-visible:outline-none"
        >
          {/* Subtle second paper sheet behind for tactile print depth */}
          <div
            aria-hidden="true"
            className={`morph-spring pointer-events-none absolute rounded-[14px] bg-white/90 p-2 shadow-[0_10px_28px_rgba(38,70,54,0.09)] ring-1 ring-[#264636]/8 ${
              isStrip ? 'w-[114px] lg:w-[144px]' : 'w-[178px] lg:w-[232px]'
            }`}
            style={{
              transform: 'translate3d(14px, 6px, 0) rotate(5deg) scale(0.97)',
            }}
          >
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${selectedLayout.columns}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${selectedLayout.rows}, minmax(0, 1fr))`,
                aspectRatio: isStrip ? '1 / 2.25' : '1 / 1.22',
              }}
            >
              {Array.from({ length: selectedLayout.slotCount }).map((_, sIdx) => (
                <div
                  key={sIdx}
                  className="overflow-hidden rounded-[4px] bg-[#EFE8DC]"
                >
                  <img
                    src={
                      DEMO_STUDIO_PHOTOS[(sIdx + 1) % DEMO_STUDIO_PHOTOS.length]
                    }
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top opacity-65"
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-center">
              <GardeniLogo
                variant="wordmark"
                color="#264636"
                className="h-3 w-11 opacity-45"
                ariaLabel=""
              />
            </div>
          </div>

          {/* Hero Foreground Print Preview */}
          <div
            key={`${selectedLayout.id}-${morphPulse}`}
            data-testid="layout-live-preview"
            className={`morph-spring relative z-10 rounded-[14px] bg-white p-2.5 shadow-[0_18px_44px_rgba(38,70,54,0.16)] ring-1 ring-[#264636]/10 group-hover:scale-[1.02] group-active:scale-[0.98] animate-shot-pop ${
              isStrip ? 'w-[118px] lg:w-[148px]' : 'w-[184px] lg:w-[240px]'
            }`}
          >
            <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${selectedLayout.columns}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${selectedLayout.rows}, minmax(0, 1fr))`,
                aspectRatio: isStrip ? '1 / 2.25' : '1 / 1.22',
              }}
            >
              {Array.from({ length: selectedLayout.slotCount }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-[4px] bg-[#EFE8DC]"
                >
                  <img
                    src={DEMO_STUDIO_PHOTOS[idx % DEMO_STUDIO_PHOTOS.length]}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between px-0.5">
              <GardeniLogo
                variant="wordmark"
                color="#264636"
                className="h-3.5 w-12"
                ariaLabel=""
              />
              <span className="text-[8px] font-medium tabular-nums text-[#7C7369]">
                {selectedLayout.sizeLabel}
              </span>
            </div>
          </div>
        </button>

        <p className="mt-3 text-center text-[11px] text-[#7C7369]">
          Chạm ảnh để đổi nhanh ·{' '}
          <span className="font-medium text-[#264636]">
            {selectedLayout.slotCount} ô ảnh
          </span>{' '}
          (Chụp {selectedLayout.captureCount} tấm)
        </p>
      </section>

      {/* LOWER DOCKED STUDIO CHASSIS: Pure Layout Picker (Zero Price, Zero Copy Selector) */}
      <section className="flex flex-col rounded-t-[28px] bg-white px-5 pt-5 pb-safe shadow-[0_-10px_36px_rgba(38,70,54,0.07)] lg:col-span-6 lg:rounded-[30px] lg:p-7 lg:shadow-[0_8px_36px_rgba(38,70,54,0.07)]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7C7369]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B2604E]" />
            Mã {sessionCode || '2026'} · {packageLabel}
          </span>
          <h1 className="mt-1 font-display text-[28px] leading-tight font-normal tracking-[-0.02em] text-[#264636] lg:text-[34px]">
            Chọn bố cục ảnh
          </h1>
          <p className="mt-0.5 text-xs text-[#7C7369]">
            Chọn số khung hình bạn muốn xếp trên bản in
          </p>
        </div>

        {/* Clean 2-Option Layout Cards matching the unlocked Prepaid Package */}
        <div
          role="radiogroup"
          aria-label="Chọn bố cục ảnh in"
          className="mt-4 grid grid-cols-2 gap-3"
        >
          {layouts.map((layout) => {
            const isSelected = layout.id === selectedLayout.id;
            return (
              <button
                key={layout.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectLayout(layout)}
                className={`tap-spring relative flex items-center gap-3.5 rounded-[20px] px-3.5 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B2604E] ${
                  isSelected
                    ? 'bg-[#FAF6EE] ring-2 ring-[#264636]'
                    : 'bg-[#FAF6EE]/65 hover:bg-[#FAF6EE]'
                }`}
              >
                <MiniLayoutIcon layout={layout} selected={isSelected} />
                <div className="min-w-0 flex-1 pr-3">
                  <span className="block font-sans-brand text-[13.5px] font-semibold leading-snug text-[#264636]">
                    {layout.name}
                  </span>
                  <p className="mt-0.5 text-[11px] tabular-nums text-[#7C7369] whitespace-nowrap">
                    {layout.slotCount} ô · Chụp {layout.captureCount} tấm
                  </p>
                </div>
                {isSelected && (
                  <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#264636] text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Direct Full-Width Primary CTA */}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onContinue();
            }}
            className="tap-spring inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#264636] px-8 text-[15px] font-medium text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.16)] hover:bg-[#1C3629]"
          >
            Chọn khung ảnh
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
