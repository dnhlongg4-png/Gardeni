import { ArrowRight } from 'lucide-react';
import { playTapSound } from '../../utils/soundFx';
import { GardeniLogo } from '../GardeniGraphics';

interface IdleScreenProps {
  onStart: () => void;
}

export function IdleScreen({ onStart }: IdleScreenProps) {
  const handleStart = () => {
    playTapSound();
    onStart();
  };

  return (
    <main
      onClick={handleStart}
      className="relative z-10 flex min-h-screen w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-transparent px-6 pt-12 pb-12 text-[#264636] select-none"
    >
      {/* Top Breathing Spacer */}
      <div aria-hidden="true" className="h-4" />

      {/* Complete Official Gardeni Logo (Biểu tượng + Chữ Gardeni) */}
      <section className="relative z-10 flex flex-col items-center text-center animate-step-in">
        <h1 className="sr-only">Gardeni Photobooth</h1>

        <GardeniLogo
          variant="stacked"
          color="#264636"
          className="h-[200px] w-[260px] sm:h-[224px] sm:w-[290px] lg:h-[268px] lg:w-[348px]"
          ariaLabel="Gardeni"
        />

        <div
          aria-hidden="true"
          className="mt-2 h-px w-10 bg-[#264636]/22"
        />

        <p className="mt-5 font-sans-brand text-[11px] font-medium tracking-[0.38em] uppercase text-[#785B43] lg:text-xs">
          Photobooth
        </p>
      </section>

      {/* Quiet Single 1-Tap Entry */}
      <footer className="relative z-10 w-full max-w-[260px] animate-step-in">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleStart();
          }}
          className="tap-spring group inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-[#264636] px-7 text-sm font-medium tracking-[0.02em] text-[#FAF6EE] shadow-[0_10px_28px_rgba(38,70,54,0.14)] hover:bg-[#1C3629]"
        >
          <span>Chạm để bắt đầu</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </footer>
    </main>
  );
}
