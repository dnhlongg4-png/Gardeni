import React from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Maximize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { FILTER_PRESETS } from '../../data/boothConfig';
import type {
  BeautySettings,
  CapturedShot,
  FilterId,
  FrameTemplate,
  LayoutPreset,
} from '../../types/booth';
import { renderCompositePrintPng } from '../../utils/canvasComposer';
import { playSuccessChime, playTapSound } from '../../utils/soundFx';
import { GardeniLogo } from '../GardeniGraphics';

interface PrintDeliveryStepProps {
  sessionCode: string;
  layout: LayoutPreset;
  frame: FrameTemplate;
  filterId: FilterId;
  beauty: BeautySettings;
  copies: number;
  slots: (string | null)[];
  shots: readonly CapturedShot[];
  onBackToEdit: () => void;
  onFinishSession: () => void;
}

export function PrintDeliveryStep({
  sessionCode,
  layout,
  frame,
  filterId,
  beauty,
  copies,
  slots,
  shots,
  onBackToEdit,
  onFinishSession,
}: PrintDeliveryStepProps) {
  const [renderedPng, setRenderedPng] = React.useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [renderError, setRenderError] = React.useState<string | null>(null);
  const [printPhase, setPrintPhase] = React.useState<
    'rendering' | 'printing' | 'done'
  >('rendering');
  const [autoResetSec, setAutoResetSec] = React.useState(60);
  const [autoResetPaused, setAutoResetPaused] = React.useState(false);
  const [zoomOpen, setZoomOpen] = React.useState(false);

  const activeFilter =
    FILTER_PRESETS.find((f) => f.id === filterId) ?? FILTER_PRESETS[3];

  React.useEffect(() => {
    let cancelled = false;
    setPrintPhase('rendering');
    setRenderError(null);

    const shotMap = new Map(shots.map((s) => [s.id, s.dataUrl]));
    const photoUrls = slots.map((id) => (id ? shotMap.get(id) ?? '' : ''));

    const qrPayload = `${window.location.origin}/?session=${encodeURIComponent(
      sessionCode || 'GARDENI',
    )}&frame=${encodeURIComponent(frame.id)}`;

    Promise.all([
      renderCompositePrintPng({
        layout,
        frame,
        filter: activeFilter,
        beauty,
        photoDataUrls: photoUrls,
      }),
      QRCode.toDataURL(qrPayload, {
        width: 240,
        margin: 1,
        color: {
          dark: '#264636',
          light: '#FFFFFF',
        },
      }),
    ])
      .then(([png, qr]) => {
        if (cancelled) return;
        setRenderedPng(png);
        setQrDataUrl(qr);
        setPrintPhase('printing');
        window.setTimeout(() => {
          if (!cancelled) {
            setPrintPhase('done');
            playSuccessChime();
          }
        }, 2150);
      })
      .catch(() => {
        if (cancelled) return;
        setRenderError('Không thể tạo file ảnh in. Bạn có thể quay lại thử lại.');
      });

    return () => {
      cancelled = true;
    };
  }, [activeFilter, beauty, frame, layout, sessionCode, shots, slots]);

  React.useEffect(() => {
    if (printPhase !== 'done' || autoResetPaused) return;
    if (autoResetSec <= 0) {
      onFinishSession();
      return;
    }
    const id = window.setTimeout(() => {
      setAutoResetSec((s) => s - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [autoResetPaused, autoResetSec, onFinishSession, printPhase]);

  const handleDownloadPng = () => {
    if (!renderedPng) return;
    playTapSound();
    const link = document.createElement('a');
    link.href = renderedPng;
    link.download = `gardeni-photobooth-${(sessionCode || 'memory').toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printProgress =
    printPhase === 'rendering' ? 35 : printPhase === 'printing' ? 78 : 100;

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-6 animate-step-in">
      {/* UPPER VISUAL ANCHOR: Thermal Dispenser + Realistic Slot-Dispensing Print */}
      <section className="relative flex flex-1 flex-col items-center justify-center px-5 pt-1 pb-4 lg:col-span-6 lg:p-0">
        <div className="w-full max-w-[300px]">
          {/* Dispenser Head Housing (z-20 so emerging photo is clipped cleanly inside the dark mouth) */}
          <div className="relative z-20 rounded-t-[22px] rounded-b-[16px] bg-[#264636] px-4 pt-3 pb-2 text-[#FAF6EE] shadow-[0_12px_28px_rgba(20,38,29,0.22)]">
            <div className="flex items-center justify-between gap-2">
              <GardeniLogo
                variant="wordmark"
                color="#FAF6EE"
                className="h-5 w-16"
              />
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#D0DDD2]">
                {printPhase === 'done' ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã in {copies} bản
                  </>
                ) : (
                  <>
                    <Printer className="h-3.5 w-3.5" />
                    {printPhase === 'rendering'
                      ? 'Đang xử lý...'
                      : `Đang in ${copies} bản...`}
                  </>
                )}
              </span>
            </div>

            <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#FAF6EE] transition-[width] duration-[1900ms] ease-out"
                style={{ width: `${printProgress}%` }}
              />
            </div>

            {/* Recessed Thermal Printer Output Slit flush at bottom lip */}
            <div
              aria-hidden="true"
              className="mt-3 rounded-full bg-[#112018] p-[3px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] ring-1 ring-white/10"
            >
              <div className="h-[5px] w-full rounded-full bg-[#070E0A]" />
            </div>
          </div>

          {/* Clipped Paper Exit Chute anchored directly inside the dark printer mouth */}
          <div
            data-testid="printer-exit-chute"
            className="relative z-20 mx-5 -mt-[14px] flex justify-center overflow-hidden px-3 pt-0 pb-5"
          >
            {/* Crisp slit lip shadow cast onto the paper right as it exits the mouth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-1 left-1 z-30 h-4 bg-gradient-to-b from-[#070E0A]/40 via-[#112018]/14 to-transparent"
            />

            {renderError ? (
              <div className="mt-4 rounded-2xl bg-[#F4E4DF] p-4 text-center text-xs text-[#B24A3E]">
                {renderError}
              </div>
            ) : renderedPng ? (
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setZoomOpen(true);
                }}
                aria-label="Phóng to bản in hoàn chỉnh"
                className="group relative animate-strip-dispense focus-visible:outline-none"
              >
                {/* Echo subtle fanned copy edge behind main print that gently fans out once dispensed */}
                {copies > 1 && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-[12px] bg-white/90 shadow-md ring-1 ring-[#264636]/10 transition-transform duration-500 ease-out ${
                      printPhase === 'done'
                        ? '-rotate-3 translate-x-2 translate-y-1 opacity-100'
                        : 'rotate-0 translate-x-0 translate-y-0 opacity-0'
                    }`}
                  />
                )}
                <img
                  src={renderedPng}
                  alt="Bản in ảnh Gardeni Photobooth hoàn chỉnh"
                  data-testid="rendered-print-image"
                  className="relative z-10 max-h-[268px] w-auto rounded-b-[12px] rounded-t-[4px] shadow-[0_16px_38px_rgba(38,70,54,0.18)] transition-transform duration-200 group-hover:scale-[1.02] sm:max-h-[340px]"
                />
                <span
                  className={`absolute top-2.5 right-2.5 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-[#264636] shadow-sm backdrop-blur-xs transition-opacity duration-300 ${
                    printPhase === 'done' ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>
            ) : (
              <div className="mt-5 flex h-44 w-32 items-center justify-center rounded-2xl bg-white/85 text-xs text-[#7C7369] shadow-xs">
                Đang tạo ảnh...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* LOWER DOCKED STUDIO CHASSIS: QR Delivery + Download + Session Controls */}
      <section className="flex flex-col gap-4 rounded-t-[28px] bg-white px-5 pt-4 pb-safe shadow-[0_-10px_36px_rgba(38,70,54,0.07)] lg:col-span-6 lg:rounded-[30px] lg:p-7 lg:shadow-[0_8px_36px_rgba(38,70,54,0.07)]">
        <div>
          <h1 className="font-display text-[26px] leading-tight font-normal tracking-[-0.02em] text-[#264636] lg:text-[34px]">
            Kỷ niệm đã sẵn sàng
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#7C7369]">
            Ảnh số lưu trữ 72 giờ · Quét mã QR hoặc tải trực tiếp về máy.
          </p>
        </div>

        {/* Integrated QR & Session Summary Tile */}
        <div className="flex items-center gap-4 rounded-[20px] bg-[#FAF6EE] p-3.5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-xs sm:h-28 sm:w-28">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`Mã QR tải ảnh phiên ${sessionCode}`}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-[10px] text-[#8B8278]">Tạo QR...</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-sans-brand text-sm font-semibold text-[#264636]">
              Quét QR nhận ảnh số
            </h2>
            <p className="mt-1 text-xs text-[#7C7369]">
              Mã phiên:{' '}
              <strong className="font-semibold tracking-wider text-[#264636]">
                {sessionCode || 'GARDENI'}
              </strong>
            </p>
            <p className="mt-1 text-[11px] text-[#8B8278]">
              {layout.name} · {frame.name} · {activeFilter.name} · {copies} bản
            </p>
          </div>
        </div>

        {/* Integrated Primary Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onBackToEdit();
            }}
            aria-label="Quay lại chỉnh sửa"
            className="tap-spring inline-flex h-[50px] items-center justify-center gap-1.5 rounded-full bg-[#FAF6EE] px-4 text-xs font-medium text-[#264636] hover:bg-[#EFE8DC] whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            Chỉnh lại
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!renderedPng}
            className="tap-spring inline-flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[#264636] px-6 text-sm font-medium text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.16)] hover:bg-[#1C3629] disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            Tải ảnh PNG
          </button>
        </div>

        {/* Auto-Reset & New Session Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#264636]/8 pt-3">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#7C7369]">
            <span className="tabular-nums">
              {autoResetPaused
                ? 'Đã tạm dừng'
                : `Làm mới sau ${autoResetSec}s`}
            </span>
            <button
              type="button"
              onClick={() => setAutoResetPaused((p) => !p)}
              aria-label={
                autoResetPaused ? 'Tiếp tục đếm ngược' : 'Tạm dừng đếm ngược'
              }
              className="tap-spring inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FAF6EE] text-[#264636]"
            >
              {autoResetPaused ? (
                <Play className="h-3 w-3" />
              ) : (
                <Pause className="h-3 w-3" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              playTapSound();
              onFinishSession();
            }}
            className="tap-spring inline-flex h-8 items-center gap-1.5 rounded-full bg-[#FAF6EE] px-3.5 text-xs font-medium text-[#264636] hover:bg-[#EFE8DC]"
          >
            <RotateCcw className="h-3 w-3" />
            Phiên mới
          </button>
        </div>
      </section>

      {/* Fullscreen Print Lightbox */}
      {zoomOpen && renderedPng && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Phóng to bản in ảnh"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-5 backdrop-blur-sm animate-step-in"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative flex max-h-[92vh] max-w-sm flex-col items-center gap-3 rounded-[28px] bg-[#FAF6EE] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Đóng phóng to"
              className="tap-spring absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#264636] shadow-xs"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={renderedPng}
              alt="Bản in ảnh Gardeni Photobooth phóng to"
              className="max-h-[78vh] w-auto rounded-[14px] shadow-xl"
            />
          </div>
        </div>
      )}
    </main>
  );
}
