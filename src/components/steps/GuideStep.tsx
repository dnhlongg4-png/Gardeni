import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import {
  FIXED_COUNTDOWN_SECONDS,
  PRE_SHOOT_GUIDES,
} from '../../data/boothConfig';
import type { FrameTemplate, LayoutPreset } from '../../types/booth';
import { playTapSound } from '../../utils/soundFx';
import { GardeniLogo } from '../GardeniGraphics';

interface GuideStepProps {
  layout: LayoutPreset;
  frame: FrameTemplate;
  onStartCapture: () => void;
}

/**
 * Quiet interlocking geometric accent in the top-right corner of the docked card,
 * propagating the same Gardeni brand motif used on FrameStep without visual clutter.
 */
function GuideCardCornerMotif() {
  return (
    <svg
      viewBox="0 0 132 88"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 h-[84px] w-[126px]"
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse at 92% 14%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 88%)',
        maskImage:
          'radial-gradient(ellipse at 92% 14%, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0) 88%)',
      }}
    >
      <path d="M 54 0 A 34 34 0 0 0 88 34 L 88 0 Z" fill="#779276" opacity="0.11" />
      <path d="M 88 0 A 22 22 0 0 1 132 0 Z" fill="#D4C3AE" opacity="0.22" />
      <circle cx="88" cy="34" r="15" fill="none" stroke="#264636" strokeWidth="1.1" opacity="0.14" />
      <path
        d="M 103 42 A 5.8 5.8 0 1 1 114.6 42 A 5.8 5.8 0 1 1 114.6 53.6 A 5.8 5.8 0 1 1 103 53.6 A 5.8 5.8 0 1 1 103 42 Z"
        fill="#B2604E"
        opacity="0.16"
      />
    </svg>
  );
}

export function GuideStep({
  layout,
  frame,
  onStartCapture,
}: GuideStepProps) {
  const keyGuides = PRE_SHOOT_GUIDES.slice(0, 3);

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-6 animate-step-in">
      {/* UPPER / LEFT ZONE: Pure Gardeni Branding Rest Space ("Khoảng nghỉ") */}
      <section className="relative flex min-h-[228px] flex-1 flex-col items-center justify-center px-6 py-4 text-center lg:col-span-5 lg:min-h-[460px] lg:px-4">
        <GardeniLogo
          variant="stacked"
          color="#264636"
          className="h-[154px] w-[200px] lg:h-[226px] lg:w-[294px]"
          ariaLabel="Gardeni"
        />

        <p className="mt-1.5 font-display italic text-[20px] leading-snug tracking-[0.015em] text-[#4A3728] lg:mt-2.5 lg:text-[26px]">
          Ươm hương, ủ vị
        </p>

        <p className="mt-2 text-[11.5px] font-medium tracking-[0.01em] text-[#7C7369] lg:text-xs">
          {layout.name}
          <span aria-hidden="true" className="mx-1.5 text-[#C6B8A6]">
            ·
          </span>
          {frame.name}
          <span aria-hidden="true" className="mx-1.5 text-[#C6B8A6]">
            ·
          </span>
          {layout.captureCount} tấm
        </p>
      </section>

      {/* LOWER / RIGHT ZONE: Structured Pre-Shoot Notes + Continuous Warning + Primary CTA */}
      <section className="relative flex flex-col overflow-hidden rounded-t-[30px] bg-white px-5 pt-5 pb-safe shadow-[0_-10px_36px_rgba(38,70,54,0.07)] lg:col-span-7 lg:rounded-[30px] lg:p-8 lg:shadow-[0_8px_36px_rgba(38,70,54,0.07)]">
        <GuideCardCornerMotif />

        {/* 1. Editorial Title */}
        <header className="relative z-10 pr-20">
          <h1 className="font-display text-[26px] leading-tight font-normal tracking-[-0.02em] text-[#264636] lg:text-[34px]">
            Lưu ý trước khi chụp
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#7C7369] lg:text-[13px]">
            Xem nhanh nhịp chụp để có những tấm hình thật tự nhiên
          </p>
        </header>

        {/* 2. Clean Numbered Pre-Shoot Checklist */}
        <ol className="relative z-10 mt-4 divide-y divide-[#264636]/8 border-t border-b border-[#264636]/8">
          {keyGuides.map((item) => (
            <li key={item.number} className="flex items-start gap-3.5 py-3">
              <span className="mt-0.5 text-xs font-semibold tabular-nums text-[#B2604E]">
                {item.number}
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium leading-snug text-[#264636]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#7C7369]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        {/* 3. Continuous-Shoot Warning Block */}
        <div
          role="note"
          className="relative z-10 mt-4 flex items-start gap-3 rounded-[18px] bg-[#F7EAE6] px-4 py-3.5 ring-1 ring-[#B2604E]/15"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B2604E]" />
          <div className="min-w-0">
            <h2 className="font-sans-brand text-[13px] font-semibold text-[#8B4435]">
              Cảnh báo: Chế độ chụp liên tục ({FIXED_COUNTDOWN_SECONDS}s/tấm)
            </h2>
            <p className="mt-0.5 text-[12px] leading-relaxed text-[#5C3A31]">
              Máy tự đếm ngược cố định{' '}
              <strong className="font-semibold text-[#4A2B23]">
                {FIXED_COUNTDOWN_SECONDS} giây
              </strong>{' '}
              ở góc màn hình và chụp liên tục đủ {layout.captureCount} tấm không
              dừng giữa chừng.
            </p>
          </div>
        </div>

        {/* 4. Integrated Primary CTA */}
        <div className="relative z-10 mt-5">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onStartCapture();
            }}
            className="tap-spring inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#264636] px-8 text-[15px] font-medium text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.16)] hover:bg-[#1C3629]"
          >
            Bắt đầu chụp
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </main>
  );
}
