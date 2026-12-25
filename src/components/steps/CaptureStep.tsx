import React from 'react';
import {
  ArrowRight,
  Camera,
  Grid3x3,
  Images,
  Play,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEMO_STUDIO_PHOTOS,
  FIXED_COUNTDOWN_SECONDS,
} from '../../data/boothConfig';
import type {
  CapturedShot,
  CaptureSourceMode,
  LayoutPreset,
} from '../../types/booth';
import {
  playCountdownTick,
  playShutterSound,
  playTapSound,
} from '../../utils/soundFx';
import { GardeniLogo } from '../GardeniGraphics';

interface CaptureStepProps {
  layout: LayoutPreset;
  captureSource: CaptureSourceMode;
  shots: CapturedShot[];
  onChangeSource: (mode: CaptureSourceMode) => void;
  onShotsChange: React.Dispatch<React.SetStateAction<CapturedShot[]>>;
  onContinue: () => void;
}

const POSE_SUGGESTIONS: readonly string[] = [
  'Cười tươi tự nhiên, nhìn thẳng ống kính',
  'Nghiêng nhẹ đầu hoặc tạo dáng chữ V tinh nghịch',
  'Đặt tay nhẹ bên má thật dịu dàng',
  'Thả tim hoặc tựa vai cười rạng rỡ',
  'Tạo biểu cảm bất ngờ vui nhộn',
  'Giữ nụ cười tự tin làm tấm chốt thật đẹp',
];

const FLOWER_COUNTDOWN_PATH =
  'M 30 30 A 21 21 0 1 1 70 30 A 21 21 0 1 1 70 70 A 21 21 0 1 1 30 70 A 21 21 0 1 1 30 30 Z';

export function CaptureStep({
  layout,
  captureSource,
  shots,
  onChangeSource,
  onShotsChange,
  onContinue,
}: CaptureStepProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [cameraReady, setCameraReady] = React.useState(false);
  const [showGrid, setShowGrid] = React.useState(false);
  const [soundEnabled, setSoundEnabled] = React.useState(true);
  const [poseStatus, setPoseStatus] = React.useState(
    `Chạm bắt đầu để chụp liên tục ${layout.captureCount} tấm (${FIXED_COUNTDOWN_SECONDS}s/tấm).`,
  );

  const [retakeIndex, setRetakeIndex] = React.useState<number | null>(null);
  const [countdown, setCountdown] = React.useState<number | null>(null);
  const [isAutoRunning, setIsAutoRunning] = React.useState(false);
  const [flashKey, setFlashKey] = React.useState(0);
  const [demoCursor, setDemoCursor] = React.useState(0);

  const targetCount = layout.captureCount;
  const activeCaptureIndex =
    retakeIndex !== null ? retakeIndex : shots.length;
  const isAllCaptured = shots.length >= targetCount && retakeIndex === null;
  const canProceed = shots.length >= layout.slotCount && retakeIndex === null;
  const isCounting = countdown !== null && countdown > 0;
  const isFinalThree = isCounting && countdown <= 3;

  const activePoseTip =
    POSE_SUGGESTIONS[activeCaptureIndex % POSE_SUGGESTIONS.length];

  React.useEffect(() => {
    let cancelled = false;

    const stopStream = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraReady(false);
    };

    if (captureSource !== 'camera') {
      stopStream();
      setCameraError(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Trình duyệt hiện tại chưa hỗ trợ camera. Hãy chuyển sang Studio mẫu.',
      );
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setCameraError(null);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setCameraReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setCameraError(
          'Chưa thể kết nối camera trên thiết bị này. Chuyển sang Studio mẫu để tiếp tục.',
        );
      });

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [captureSource]);

  const captureFrameDataUrl = React.useCallback((): {
    dataUrl: string;
    source: 'camera' | 'demo';
  } => {
    if (
      captureSource === 'camera' &&
      videoRef.current &&
      videoRef.current.videoWidth > 0
    ) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        return {
          dataUrl: canvas.toDataURL('image/jpeg', 0.92),
          source: 'camera',
        };
      }
    }

    const photoIndex = demoCursor % DEMO_STUDIO_PHOTOS.length;
    setDemoCursor((prev) => prev + 1);
    return {
      dataUrl: DEMO_STUDIO_PHOTOS[photoIndex],
      source: 'demo',
    };
  }, [captureSource, demoCursor]);

  const commitShot = React.useCallback(() => {
    const { dataUrl, source } = captureFrameDataUrl();
    if (soundEnabled) playShutterSound();
    setFlashKey((k) => k + 1);

    const nextShotCount =
      retakeIndex !== null
        ? shots.length
        : Math.min(shots.length + 1, targetCount);

    onShotsChange((prev) => {
      if (retakeIndex !== null && retakeIndex < prev.length) {
        const next = [...prev];
        const existing = next[retakeIndex];
        next[retakeIndex] = {
          ...existing,
          dataUrl,
          source,
          capturedAt: Date.now(),
          retakeCount: existing.retakeCount + 1,
        };
        return next;
      }
      if (prev.length >= targetCount) return prev;
      return [
        ...prev,
        {
          id: `shot-${Date.now()}-${prev.length + 1}`,
          index: prev.length + 1,
          dataUrl,
          source,
          capturedAt: Date.now(),
          retakeCount: 0,
        },
      ];
    });

    if (retakeIndex !== null) {
      setPoseStatus(`Đã chụp lại xong tấm số ${retakeIndex + 1}.`);
      setRetakeIndex(null);
      setIsAutoRunning(false);
    } else if (nextShotCount >= targetCount) {
      setPoseStatus('Đã chụp đủ ảnh, bạn có thể sang bước trang trí.');
    } else if (isAutoRunning) {
      setPoseStatus(`Đổi dáng chuẩn bị cho tấm số ${nextShotCount + 1}.`);
    }
  }, [
    captureFrameDataUrl,
    isAutoRunning,
    onShotsChange,
    retakeIndex,
    shots.length,
    soundEnabled,
    targetCount,
  ]);

  React.useEffect(() => {
    if (countdown === null) return;

    if (countdown <= 0) {
      commitShot();
      setCountdown(null);
      return;
    }

    if (soundEnabled) {
      playCountdownTick(countdown === 1);
    }

    if (countdown === FIXED_COUNTDOWN_SECONDS) {
      const shotNum = Math.min(activeCaptureIndex + 1, targetCount);
      setPoseStatus(`Tấm số ${shotNum}: ${activePoseTip}.`);
    } else if (countdown === 5) {
      setPoseStatus('Còn 5 giây, giữ dáng thật tự nhiên.');
    } else if (countdown <= 3) {
      setPoseStatus(`Giữ nguyên biểu cảm — chụp sau ${countdown}s.`);
    }

    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [
    activeCaptureIndex,
    activePoseTip,
    commitShot,
    countdown,
    soundEnabled,
    targetCount,
  ]);

  React.useEffect(() => {
    if (!isAutoRunning || countdown !== null) return;
    if (shots.length >= targetCount) {
      setIsAutoRunning(false);
      return;
    }
    const pause = window.setTimeout(() => {
      setCountdown(FIXED_COUNTDOWN_SECONDS);
    }, 900);
    return () => window.clearTimeout(pause);
  }, [countdown, isAutoRunning, shots.length, targetCount]);

  const handleToggleAutoShoot = () => {
    playTapSound();
    if (isAutoRunning || countdown !== null) {
      setIsAutoRunning(false);
      setCountdown(null);
      setPoseStatus('Đã tạm dừng. Chạm bắt đầu khi bạn sẵn sàng.');
      return;
    }
    if (retakeIndex !== null) {
      setCountdown(FIXED_COUNTDOWN_SECONDS);
      return;
    }
    if (shots.length >= targetCount) return;
    setIsAutoRunning(true);
    setCountdown(FIXED_COUNTDOWN_SECONDS);
  };

  const handleInstantSnap = () => {
    if (countdown !== null) {
      setCountdown(null);
      setIsAutoRunning(false);
    }
    if (retakeIndex === null && shots.length >= targetCount) return;
    commitShot();
  };

  const handleStartRetake = (idx: number) => {
    playTapSound();
    setIsAutoRunning(false);
    setCountdown(null);
    setRetakeIndex(idx);
    setPoseStatus(
      `Đã chọn chụp lại tấm số ${idx + 1}. Chạm bắt đầu hoặc chụp ngay.`,
    );
  };

  const currentDemoPreview =
    DEMO_STUDIO_PHOTOS[demoCursor % DEMO_STUDIO_PHOTOS.length];

  const countdownProgress =
    countdown !== null
      ? Math.max(0, Math.min(1, countdown / FIXED_COUNTDOWN_SECONDS))
      : 0;
  const flowerStrokeOffset = 100 * (1 - countdownProgress);

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between text-[#264636] lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-start lg:gap-8 lg:px-8 lg:py-4 animate-step-in">
      {/* UPPER VISUAL ANCHOR: Unified Bright-Surround Camera Chassis */}
      <section className="flex flex-1 flex-col justify-center gap-2.5 px-5 pt-1 pb-3 lg:col-span-7 lg:p-0">
        {/* Compact Camera Top Rail with Sliding Camera/Studio Pill */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full transition-colors ${
                isFinalThree || retakeIndex !== null
                  ? 'bg-[#B2604E]'
                  : isCounting
                    ? 'bg-[#264636]'
                    : 'bg-[#779276]'
              }`}
            />
            <h1 className="font-display text-[22px] leading-tight font-normal text-[#264636] lg:text-[26px]">
              {retakeIndex !== null
                ? `Chụp lại tấm 0${retakeIndex + 1}`
                : isAllCaptured
                  ? 'Đã chụp đủ ảnh'
                  : `Tấm ${Math.min(activeCaptureIndex + 1, targetCount)} / ${targetCount}`}
            </h1>
          </div>

          {/* Sliding Camera / Studio Source Switcher */}
          <div className="relative grid grid-cols-2 rounded-full bg-white p-0.5 shadow-[0_2px_10px_rgba(38,70,54,0.05)]">
            <div
              aria-hidden="true"
              className="morph-spring pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-[#264636]"
              style={{
                transform: `translate3d(${captureSource === 'demo' ? '100%' : '0%'}, 0, 0)`,
              }}
            />
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onChangeSource('camera');
              }}
              className={`relative z-10 inline-flex h-7 items-center justify-center gap-1 rounded-full px-3 text-[11px] font-medium transition-colors ${
                captureSource === 'camera'
                  ? 'text-[#FAF6EE]'
                  : 'text-[#7C7369]'
              }`}
            >
              <Camera className="h-3 w-3" />
              Camera
            </button>
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onChangeSource('demo');
              }}
              className={`relative z-10 inline-flex h-7 items-center justify-center gap-1 rounded-full px-3 text-[11px] font-medium transition-colors ${
                captureSource === 'demo'
                  ? 'text-[#FAF6EE]'
                  : 'text-[#7C7369]'
              }`}
            >
              <Images className="h-3 w-3" />
              Studio
            </button>
          </div>
        </div>

        {/* White-Bezelled Bright Viewfinder (Coupled Glow Pulse during Countdown/Retake) */}
        <div
          className={`morph-spring rounded-[28px] bg-white p-2 shadow-[0_14px_38px_rgba(38,70,54,0.1)] ${
            isFinalThree || retakeIndex !== null
              ? 'ring-2 ring-[#B2604E]'
              : isCounting
                ? 'ring-2 ring-[#264636]/70'
                : 'ring-1 ring-[#264636]/6'
          }`}
        >
          <div
            data-testid="capture-viewfinder"
            className="relative flex aspect-[4/3.4] w-full items-center justify-center overflow-hidden rounded-[22px] bg-[#ECE4D7] sm:aspect-[4/3]"
          >
            {captureSource === 'camera' ? (
              <>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`h-full w-full -scale-x-100 object-cover ${
                    cameraReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {!cameraReady && !cameraError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#FAF6EE] p-6 text-center">
                    <GardeniLogo
                      variant="mark"
                      color="#779276"
                      className="h-10 w-10 animate-pulse"
                      ariaLabel=""
                    />
                    <p className="text-xs text-[#7C7369]">
                      Đang kết nối camera...
                    </p>
                  </div>
                )}
                {cameraError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#FAF6EE]/95 p-6 text-center">
                    <Camera className="h-7 w-7 text-[#7C7369]" />
                    <p className="max-w-xs text-xs leading-relaxed text-[#264636]">
                      {cameraError}
                    </p>
                    <button
                      type="button"
                      onClick={() => onChangeSource('demo')}
                      className="tap-spring inline-flex h-10 items-center gap-1.5 rounded-full bg-[#264636] px-5 text-xs font-medium text-[#FAF6EE]"
                    >
                      Dùng ảnh mẫu Studio
                    </button>
                  </div>
                )}
              </>
            ) : (
              <img
                src={currentDemoPreview}
                alt="Xem trước khung ngắm Studio Gardeni"
                referrerPolicy="no-referrer"
                className="h-full w-full -scale-x-100 object-cover object-top"
              />
            )}

            {/* Optional Rule of Thirds Grid */}
            {showGrid && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-white/30" />
                ))}
              </div>
            )}

            {/* Gardeni 4-Petal Tea-Flower Corner Countdown (Top-Right ONLY — NEVER center!) */}
            {isCounting && (
              <div
                data-testid="corner-countdown"
                aria-live="assertive"
                className="pointer-events-none absolute top-2.5 right-2.5 z-20 flex h-[74px] w-[74px] items-center justify-center text-[#FAF6EE]"
              >
                {isFinalThree && (
                  <svg
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                    className="animate-pulse-ring absolute inset-0 h-full w-full"
                  >
                    <path
                      d={FLOWER_COUNTDOWN_PATH}
                      fill="none"
                      stroke="#B2604E"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}

                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="h-full w-full drop-shadow-[0_8px_18px_rgba(20,38,29,0.32)]"
                >
                  {/* Solid translucent Gardeni flower body */}
                  <path
                    d={FLOWER_COUNTDOWN_PATH}
                    fill={
                      isFinalThree
                        ? 'rgba(178, 96, 78, 0.94)'
                        : 'rgba(38, 70, 54, 0.88)'
                    }
                    className="transition-colors duration-300"
                  />

                  {/* Inner petal progress track */}
                  <path
                    d={FLOWER_COUNTDOWN_PATH}
                    transform="translate(50 50) scale(0.84) translate(-50 -50)"
                    fill="none"
                    stroke="rgba(250, 246, 238, 0.24)"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />

                  {/* Live petal-contour countdown progress */}
                  <path
                    d={FLOWER_COUNTDOWN_PATH}
                    transform="translate(50 50) scale(0.84) translate(-50 -50)"
                    pathLength={100}
                    fill="none"
                    stroke="#FAF6EE"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={100}
                    strokeDashoffset={flowerStrokeOffset}
                    className="transition-[stroke-dashoffset] duration-700 ease-linear"
                  />
                </svg>

                <span
                  key={countdown}
                  className="absolute font-sans-brand text-[22px] font-semibold tabular-nums text-[#FAF6EE] animate-countdown-pop"
                >
                  {countdown}
                </span>
              </div>
            )}

            {/* Soft Bright Shutter Flash */}
            {flashKey > 0 && (
              <div
                key={flashKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#FAF6EE] animate-shutter-flash"
              />
            )}
          </div>

          {/* Clean Silent Visual Pose Cue Bar Docked Inside Viewfinder Chassis */}
          <div
            data-testid="pose-status-caption"
            className="mt-2 flex items-center justify-center rounded-full bg-[#FAF6EE] px-3.5 py-2 text-center"
          >
            <p className="min-w-0 truncate text-[11.5px] font-medium text-[#4A3728] sm:whitespace-normal">
              {poseStatus}
            </p>
          </div>
        </div>
      </section>

      {/* LOWER DOCKED STUDIO CHASSIS: Coupled Filmstrip + Utility Controls + Shutter Deck */}
      <aside className="flex flex-col gap-3 rounded-t-[28px] bg-white px-5 pt-3.5 pb-safe shadow-[0_-10px_36px_rgba(38,70,54,0.07)] lg:col-span-5 lg:rounded-[30px] lg:p-6 lg:shadow-[0_8px_36px_rgba(38,70,54,0.07)]">
        {/* Filmstrip Header & Utility Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              data-testid="captured-count"
              className="inline-flex h-6 items-center rounded-full bg-[#FAF6EE] px-2.5 text-[11px] font-semibold tabular-nums text-[#264636]"
            >
              {shots.length} / {targetCount}
            </span>
            <span className="text-[11px] text-[#7C7369]">
              Chạm ảnh để chụp lại
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setShowGrid((g) => !g);
              }}
              aria-pressed={showGrid}
              aria-label="Bật tắt lưới căn bố cục"
              className={`tap-spring inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                showGrid
                  ? 'bg-[#264636] text-white'
                  : 'bg-[#FAF6EE] text-[#264636]'
              }`}
            >
              <Grid3x3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Tắt âm thanh chụp' : 'Bật âm thanh chụp'}
              className="tap-spring inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF6EE] text-[#264636]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#8B8278]" />
              )}
            </button>

            {retakeIndex !== null ? (
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setRetakeIndex(null);
                  setCountdown(null);
                }}
                className="tap-spring h-8 rounded-full bg-[#FAF6EE] px-3 text-[11px] font-medium text-[#7C7369]"
              >
                Hủy
              </button>
            ) : (
              canProceed &&
              !isAllCaptured && (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onContinue();
                  }}
                  className="tap-spring inline-flex h-8 items-center gap-1 rounded-full bg-[#B2604E] px-3 text-[11px] font-medium text-white shadow-xs"
                >
                  Trang trí
                  <ArrowRight className="h-3 w-3" />
                </button>
              )
            )}
          </div>
        </div>

        {/* Coupled Filmstrip Slots (Active Slot Pulses in Sync with Viewfinder Bezel!) */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto py-0.5 lg:grid lg:grid-cols-3 lg:overflow-visible">
          {Array.from({ length: targetCount }).map((_, idx) => {
            const shot = shots[idx];
            const isRetakingThis = retakeIndex === idx;
            const isNextActive =
              retakeIndex === null && idx === shots.length && !isAllCaptured;

            return (
              <div
                key={shot ? `${shot.id}-${shot.retakeCount}` : idx}
                className={`morph-spring relative aspect-[4/3] w-[78px] shrink-0 overflow-hidden rounded-[14px] lg:w-auto ${
                  isRetakingThis
                    ? 'ring-2 ring-[#B2604E] scale-[1.03]'
                    : isNextActive
                      ? 'bg-[#F4E4DF]/65 ring-2 ring-[#264636]/45'
                      : shot
                        ? 'bg-[#FAF6EE] shadow-xs animate-shot-pop'
                        : 'bg-[#FAF6EE]'
                }`}
              >
                {shot ? (
                  <button
                    type="button"
                    onClick={() => handleStartRetake(idx)}
                    aria-label={`Chụp lại tấm số ${idx + 1}`}
                    className="relative h-full w-full focus-visible:outline-none"
                  >
                    <img
                      src={shot.dataUrl}
                      alt={`Ảnh đã chụp số ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                    <span className="absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/92 text-[#264636] shadow-xs">
                      <RefreshCw className="h-2.5 w-2.5" />
                    </span>
                  </button>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-0.5">
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isNextActive ? 'text-[#264636]' : 'text-[#B0A89E]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    {isNextActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B2604E]" />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Integrated Shutter Action Bar (Zero timer or mirror toggles!) */}
        <div className="pt-1">
          {isAllCaptured ? (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onContinue();
              }}
              className="tap-spring inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#264636] px-8 text-[15px] font-medium text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.16)] hover:bg-[#1C3629]"
            >
              Tiếp tục trang trí khung
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleInstantSnap}
                className="tap-spring inline-flex h-[50px] items-center justify-center gap-1.5 rounded-full bg-[#FAF6EE] px-4 text-xs font-semibold text-[#264636] hover:bg-[#EFE8DC] whitespace-nowrap"
              >
                <Camera className="h-4 w-4" />
                Chụp ngay
              </button>
              <button
                type="button"
                onClick={handleToggleAutoShoot}
                className={`tap-spring inline-flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-[#FAF6EE] shadow-[0_8px_20px_rgba(38,70,54,0.16)] whitespace-nowrap ${
                  isAutoRunning || countdown !== null
                    ? 'bg-[#B2604E]'
                    : 'bg-[#264636] hover:bg-[#1C3629]'
                }`}
              >
                {isAutoRunning || countdown !== null ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Dừng đếm ngược
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {retakeIndex !== null
                      ? `Chụp lại (${FIXED_COUNTDOWN_SECONDS}s)`
                      : `Chụp liên tục (${FIXED_COUNTDOWN_SECONDS}s)`}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </aside>
    </main>
  );
}
