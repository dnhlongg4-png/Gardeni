import { ArrowLeft, RotateCcw } from 'lucide-react';
import { PROGRESS_STAGES } from '../data/boothConfig';
import type { BoothStep } from '../types/booth';
import { getProgressStageIndex } from '../utils/boothLogic';
import { playTapSound } from '../utils/soundFx';
import { GardeniLogo } from './GardeniGraphics';

interface BoothHeaderProps {
  step: BoothStep;
  canGoBack: boolean;
  onBack: () => void;
  onResetToIdle: () => void;
}

export function BoothHeader({
  step,
  canGoBack,
  onBack,
  onResetToIdle,
}: BoothHeaderProps) {
  const activeStage = getProgressStageIndex(step);
  const progressPct =
    activeStage >= 0
      ? Math.round(((activeStage + 1) / PROGRESS_STAGES.length) * 100)
      : 0;

  return (
    <header className="sticky top-0 z-30 w-full bg-transparent">
      <div className="mx-auto flex h-13 max-w-[430px] items-center justify-between gap-3 px-4 lg:max-w-5xl lg:px-8">
        {/* Left: Back or Brand */}
        <div className="flex w-16 items-center justify-start">
          {canGoBack ? (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onBack();
              }}
              aria-label="Quay lại bước trước"
              className="tap-spring inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#264636] shadow-[0_2px_10px_rgba(38,70,54,0.06)] hover:bg-[#F1EAE0]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onResetToIdle();
              }}
              aria-label="Về màn hình chào Gardeni"
              className="tap-spring flex items-center"
            >
              <GardeniLogo
                variant="wordmark"
                color="#264636"
                className="h-6 w-18"
              />
            </button>
          )}
        </div>

        {/* Center: Smooth Morphing Progress Pill Anchoring Current Stage */}
        {activeStage >= 0 && (
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#264636]">
              <span>{PROGRESS_STAGES[activeStage]?.label}</span>
              <span className="text-[#8B8278] tabular-nums">
                {activeStage + 1}/{PROGRESS_STAGES.length}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Tiến trình chụp ảnh"
              aria-valuenow={activeStage + 1}
              aria-valuemin={1}
              aria-valuemax={PROGRESS_STAGES.length}
              className="mt-1.5 h-[3px] w-28 overflow-hidden rounded-full bg-[#264636]/12"
            >
              <div
                className="h-full rounded-full bg-[#264636] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Right: Quick Home / New Session */}
        <div className="flex w-16 items-center justify-end">
          {step === 'delivery' ? (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onResetToIdle();
              }}
              className="tap-spring inline-flex h-9 items-center gap-1 rounded-full bg-white px-3 text-xs font-medium text-[#264636] shadow-[0_2px_10px_rgba(38,70,54,0.06)] hover:bg-[#F1EAE0] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Mới
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onResetToIdle();
              }}
              aria-label="Về màn hình chào Gardeni"
              className="tap-spring inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 shadow-[0_2px_10px_rgba(38,70,54,0.05)] hover:bg-white"
            >
              <GardeniLogo
                variant="mark"
                color="#264636"
                className="h-4.5 w-4.5"
                ariaLabel=""
              />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
