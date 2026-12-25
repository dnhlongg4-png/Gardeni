import React from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  Images,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  SplitSquareHorizontal,
  Wand2,
  X,
} from 'lucide-react';
import {
  DEFAULT_BEAUTY_SETTINGS,
  FILTER_PRESETS,
} from '../../data/boothConfig';
import type {
  BeautySettings,
  CapturedShot,
  FilterId,
  FrameTemplate,
  LayoutPreset,
} from '../../types/booth';
import {
  assignPhotoToSlot,
  autoFillSlots,
  buildCombinedPhotoFilter,
  clearSlotPhoto,
  createEmptySlots,
  isBeautyDefault,
  isFrameComplete,
  swapSlotPhotos,
} from '../../utils/boothLogic';
import { playTapSound } from '../../utils/soundFx';
import { FramePreview } from '../FramePreview';

interface CurateStepProps {
  layout: LayoutPreset;
  frame: FrameTemplate;
  shots: readonly CapturedShot[];
  slots: (string | null)[];
  filterId: FilterId;
  beauty: BeautySettings;
  onChangeSlots: (nextSlots: (string | null)[]) => void;
  onChangeFilter: (filterId: FilterId) => void;
  onChangeBeauty: (nextBeauty: BeautySettings) => void;
  onConfirmPrint: () => void;
}

type EditorTab = 'photos' | 'beauty' | 'filters';

const TAB_ORDER: readonly EditorTab[] = ['photos', 'beauty', 'filters'];

interface BeautySliderSpec {
  key: keyof BeautySettings;
  label: string;
  min: number;
  max: number;
  unit: string;
}

const BEAUTY_SLIDERS: readonly BeautySliderSpec[] = [
  { key: 'brightness', label: 'Làm sáng da', min: -15, max: 25, unit: '' },
  { key: 'smoothness', label: 'Mịn da', min: 0, max: 100, unit: '%' },
  { key: 'rosy', label: 'Hồng hào', min: 0, max: 100, unit: '%' },
  { key: 'contrast', label: 'Tương phản', min: -15, max: 20, unit: '' },
];

export function CurateStep({
  layout,
  frame,
  shots,
  slots,
  filterId,
  beauty,
  onChangeSlots,
  onChangeFilter,
  onChangeBeauty,
  onConfirmPrint,
}: CurateStepProps) {
  const [activeTab, setActiveTab] = React.useState<EditorTab>('beauty');
  const [selectedSlotIdx, setSelectedSlotIdx] = React.useState<number | null>(
    null,
  );
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [comparingOriginal, setComparingOriginal] = React.useState(false);
  const [activeHud, setActiveHud] = React.useState<{
    label: string;
    value: string;
  } | null>(null);
  const hudTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
    };
  }, []);

  const showStageHud = (label: string, value: string) => {
    setActiveHud({ label, value });
    if (hudTimerRef.current !== null) {
      window.clearTimeout(hudTimerRef.current);
    }
    hudTimerRef.current = window.setTimeout(() => {
      setActiveHud(null);
    }, 1100);
  };

  const activeFilter =
    FILTER_PRESETS.find((f) => f.id === filterId) ?? FILTER_PRESETS[3];

  const effectiveFilter = comparingOriginal ? undefined : activeFilter;
  const effectiveBeauty = comparingOriginal ? DEFAULT_BEAUTY_SETTINGS : beauty;

  const combinedFilter = React.useMemo(
    () => buildCombinedPhotoFilter(effectiveFilter, effectiveBeauty),
    [effectiveBeauty, effectiveFilter],
  );

  const complete = isFrameComplete(slots);
  const beautyUnchanged = isBeautyDefault(beauty);
  const hasAnyEnhancement = !beautyUnchanged || filterId !== 'original';
  const activeTabIndex = TAB_ORDER.indexOf(activeTab);

  const handleSlotClick = (slotIdx: number) => {
    playTapSound();
    if (selectedSlotIdx === null) {
      setSelectedSlotIdx(slotIdx);
      return;
    }
    if (selectedSlotIdx === slotIdx) {
      setSelectedSlotIdx(null);
      return;
    }
    onChangeSlots(swapSlotPhotos(slots, selectedSlotIdx, slotIdx));
    setSelectedSlotIdx(null);
  };

  const handlePhotoPick = (photoId: string) => {
    playTapSound();
    if (selectedSlotIdx !== null) {
      onChangeSlots(assignPhotoToSlot(slots, photoId, selectedSlotIdx));
      setSelectedSlotIdx(null);
      return;
    }
    onChangeSlots(assignPhotoToSlot(slots, photoId));
  };

  const handleSwapSlots = (fromIdx: number, toIdx: number) => {
    playTapSound();
    onChangeSlots(swapSlotPhotos(slots, fromIdx, toIdx));
    setSelectedSlotIdx(null);
  };

  const handleClearSlot = (slotIdx: number) => {
    playTapSound();
    onChangeSlots(clearSlotPhoto(slots, slotIdx));
    if (selectedSlotIdx === slotIdx) setSelectedSlotIdx(null);
  };

  const handleBeautySlider = (spec: BeautySliderSpec, value: number) => {
    setComparingOriginal(false);
    onChangeBeauty({
      ...beauty,
      [spec.key]: value,
    });
    const displayValue =
      spec.min < 0 && value > 0
        ? `+${value}${spec.unit}`
        : `${value}${spec.unit}`;
    showStageHud(spec.label, displayValue);
  };

  const handlePickFilter = (presetId: FilterId) => {
    playTapSound();
    setComparingOriginal(false);
    onChangeFilter(presetId);
    const found = FILTER_PRESETS.find((f) => f.id === presetId);
    if (found) {
      showStageHud('Bộ lọc', found.name);
    }
  };

  const sampleThumbUrl = shots[0]?.dataUrl ?? '';

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between lg:grid lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-4 animate-step-in">
      {/* UPPER VISUAL ANCHOR: Light-Table Frame Stage + Real-Time Coupled Beauty HUD */}
      <section className="relative flex flex-1 flex-col items-center justify-center px-5 pt-1 pb-4 lg:col-span-5 lg:p-0">

        {/* Quiet Top Stage Utility Rail */}
        <div className="relative z-10 mb-2.5 flex w-full items-center justify-between">
          <span className="text-[11.5px] font-medium text-[#7C7369]">
            {selectedSlotIdx !== null
              ? `Đang chọn ô ${selectedSlotIdx + 1} · Chạm ô khác để đổi`
              : 'Chạm 2 ô trên khung để đổi vị trí'}
          </span>

          <div className="flex items-center gap-1.5">
            {hasAnyEnhancement && (
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setComparingOriginal((prev) => !prev);
                }}
                aria-pressed={comparingOriginal}
                className={`tap-spring inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-medium shadow-[0_2px_10px_rgba(38,70,54,0.06)] transition-colors ${
                  comparingOriginal
                    ? 'bg-[#B2604E] text-white'
                    : 'bg-white text-[#264636]'
                }`}
              >
                <SplitSquareHorizontal className="h-3.5 w-3.5" />
                {comparingOriginal ? 'Ảnh gốc' : 'So sánh'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setPreviewOpen(true);
              }}
              aria-label="Xem trước bản in cỡ lớn"
              className="tap-spring inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#264636] shadow-[0_2px_10px_rgba(38,70,54,0.06)]"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Live Frame Centerpiece with Coupled Floating HUD Overlay */}
        <div className="relative z-10 flex items-center justify-center">
          <FramePreview
            layout={layout}
            frame={frame}
            filter={effectiveFilter}
            beauty={effectiveBeauty}
            slots={slots}
            shots={shots}
            interactive
            selectedSlotIndex={selectedSlotIdx}
            onSlotClick={handleSlotClick}
            onClearSlot={handleClearSlot}
            onSwapSlots={handleSwapSlots}
            size="sm"
          />

          {/* Floating Real-Time Value HUD Coupled to Beauty Sliders & Filter Taps */}
          {activeHud && !comparingOriginal && (
            <div
              data-testid="live-beauty-hud"
              aria-live="polite"
              className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#264636]/90 px-3.5 py-1.5 text-xs font-medium text-[#FAF6EE] shadow-lg backdrop-blur-md animate-digit-pop"
            >
              <span className="opacity-80">{activeHud.label}</span>
              <span className="mx-1.5 opacity-40">·</span>
              <strong className="font-semibold tabular-nums">
                {activeHud.value}
              </strong>
            </div>
          )}

          {comparingOriginal && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#B2604E]/92 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md">
              Đang xem ảnh gốc
            </div>
          )}
        </div>
      </section>

      {/* LOWER DOCKED STUDIO CHASSIS: Sliding 3-Tab Switcher + Beauty/Filter/Photo Controls + CTA */}
      <section className="flex flex-col rounded-t-[28px] bg-white px-5 pt-3.5 pb-safe shadow-[0_-10px_36px_rgba(38,70,54,0.07)] lg:col-span-7 lg:rounded-[30px] lg:p-6 lg:shadow-[0_8px_36px_rgba(38,70,54,0.07)]">
        {/* True Sliding-Pill 3-Tab Switcher (Ảnh · Beauty · Bộ lọc) */}
        <div
          role="tablist"
          aria-label="Công cụ chỉnh sửa ảnh"
          className="relative grid grid-cols-3 rounded-full bg-[#FAF6EE] p-1"
        >
          <div
            aria-hidden="true"
            className="morph-spring pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(33.333%-2.67px)] rounded-full bg-white shadow-[0_2px_10px_rgba(38,70,54,0.09)]"
            style={{
              transform: `translate3d(${activeTabIndex * 100}%, 0, 0)`,
            }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'photos'}
            onClick={() => {
              playTapSound();
              setActiveTab('photos');
            }}
            className={`relative z-10 inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-colors ${
              activeTab === 'photos' ? 'text-[#264636]' : 'text-[#7C7369]'
            }`}
          >
            <Images className="h-3.5 w-3.5" />
            Ảnh
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'beauty'}
            onClick={() => {
              playTapSound();
              setActiveTab('beauty');
            }}
            className={`relative z-10 inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-colors ${
              activeTab === 'beauty' ? 'text-[#264636]' : 'text-[#7C7369]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Beauty
            {!beautyUnchanged && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#B2604E]" />
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'filters'}
            onClick={() => {
              playTapSound();
              setActiveTab('filters');
            }}
            className={`relative z-10 inline-flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-colors ${
              activeTab === 'filters' ? 'text-[#264636]' : 'text-[#7C7369]'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            Bộ lọc
            {filterId !== 'original' && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#B2604E]" />
            )}
          </button>
        </div>

        {/* Active Tab Content (Compact, fits cleanly above the fold on 390×844) */}
        <div className="mt-3.5 min-h-[146px]">
          {activeTab === 'photos' && (
            <div key="tab-photos" className="animate-sheet-up">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-[#7C7369]">
                  Chạm ảnh để xếp vào khung
                </span>
                <div className="flex items-center gap-3 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      onChangeSlots(autoFillSlots(slots, shots));
                      setSelectedSlotIdx(null);
                    }}
                    className="inline-flex items-center gap-1 text-[#264636]"
                  >
                    <Wand2 className="h-3.5 w-3.5 text-[#B2604E]" />
                    Tự chọn
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      onChangeSlots(createEmptySlots(layout.slotCount));
                      setSelectedSlotIdx(null);
                    }}
                    className="text-[#7C7369]"
                  >
                    Xóa
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {shots.map((shot, idx) => {
                  const assignedPositions = slots
                    .map((id, sIdx) => (id === shot.id ? sIdx + 1 : null))
                    .filter((n): n is number => n !== null);
                  const isAssigned = assignedPositions.length > 0;

                  return (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => handlePhotoPick(shot.id)}
                      aria-label={`Chọn ảnh số ${idx + 1} vào khung`}
                      className={`tap-spring relative aspect-[4/3] overflow-hidden rounded-xl transition-all ${
                        isAssigned ? 'ring-2 ring-[#264636]' : ''
                      }`}
                    >
                      <img
                        src={shot.dataUrl}
                        alt={`Ảnh chụp số ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                        style={{ filter: combinedFilter.cssFilter }}
                      />
                      {isAssigned && (
                        <span className="absolute right-1.5 bottom-1.5 inline-flex h-5 items-center gap-0.5 rounded-full bg-[#264636] px-1.5 text-[10px] font-medium text-white">
                          <Check className="h-2.5 w-2.5" />
                          {assignedPositions.join(',')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'beauty' && (
            <div
              key="tab-beauty"
              data-testid="beauty-panel"
              className="space-y-3 animate-sheet-up"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#7C7369]">
                  Kéo thanh trượt để chỉnh trực tiếp trên khung
                </span>
                <button
                  type="button"
                  disabled={beautyUnchanged}
                  onClick={() => {
                    playTapSound();
                    onChangeBeauty({ ...DEFAULT_BEAUTY_SETTINGS });
                    showStageHud('Beauty', 'Đã đặt lại');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#B2604E] disabled:opacity-35"
                >
                  <RotateCcw className="h-3 w-3" />
                  Đặt lại
                </button>
              </div>

              <div className="grid grid-cols-2 gap-x-5 gap-y-3">
                {BEAUTY_SLIDERS.map((slider) => {
                  const value = beauty[slider.key];
                  const pct =
                    ((value - slider.min) / (slider.max - slider.min)) * 100;
                  const displayValue =
                    slider.min < 0 && value > 0
                      ? `+${value}${slider.unit}`
                      : `${value}${slider.unit}`;
                  return (
                    <div key={slider.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <label
                          htmlFor={`beauty-${slider.key}`}
                          className="font-medium text-[#264636]"
                        >
                          {slider.label}
                        </label>
                        <span className="font-semibold tabular-nums text-[#7C7369]">
                          {displayValue}
                        </span>
                      </div>
                      <input
                        id={`beauty-${slider.key}`}
                        data-testid={`beauty-slider-${slider.key}`}
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={1}
                        value={value}
                        onChange={(e) =>
                          handleBeautySlider(slider, Number(e.target.value))
                        }
                        className="gardeni-slider w-full cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, #264636 0%, #264636 ${pct}%, #EAE4DA ${pct}%, #EAE4DA 100%)`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'filters' && (
            <div key="tab-filters" className="animate-sheet-up">
              <p className="mb-3.5 text-xs font-medium text-[#7C7369]">
                Chọn 1 trong 4 tone màu đặc trưng của Gardeni
              </p>

              <div
                role="radiogroup"
                aria-label="Bộ lọc ảnh"
                className="grid grid-cols-4 gap-2"
              >
                {FILTER_PRESETS.map((preset) => {
                  const active = preset.id === filterId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handlePickFilter(preset.id)}
                      className="tap-spring flex flex-col items-center text-center focus-visible:outline-none"
                    >
                      <span
                        className={`morph-spring relative h-15 w-15 overflow-hidden rounded-full ${
                          active
                            ? '-translate-y-0.5 scale-108 ring-2 ring-[#264636] ring-offset-2'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                      >
                        {sampleThumbUrl ? (
                          <img
                            src={sampleThumbUrl}
                            alt={`Bộ lọc ${preset.name}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                            style={{ filter: preset.cssFilter }}
                          />
                        ) : (
                          <span className="block h-full w-full bg-[#EFE7D8]" />
                        )}
                      </span>
                      <span
                        className={`mt-2 text-xs font-semibold ${
                          active ? 'text-[#264636]' : 'text-[#7C7369]'
                        }`}
                      >
                        {preset.name}
                      </span>
                      <span className="text-[10px] text-[#9A9085]">
                        {preset.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Integrated Solid Print Pill CTA */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onConfirmPrint();
            }}
            disabled={!complete}
            className="tap-spring inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#264636] px-8 text-[15px] font-medium text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.16)] hover:bg-[#1C3629] disabled:cursor-not-allowed disabled:bg-[#B8B1A8]"
          >
            Xác nhận in
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Clean Fullscreen Lightbox Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem trước khung ảnh hoàn chỉnh"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5 backdrop-blur-sm animate-step-in"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-sm flex-col items-center gap-4 rounded-[28px] bg-[#FAF6EE] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-normal text-[#264636]">
                  Xem trước bản in
                </h2>
                <p className="text-xs text-[#7C7369]">
                  {frame.name} · {activeFilter.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Đóng xem trước"
                className="tap-spring flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#264636] shadow-xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto py-1">
              <FramePreview
                layout={layout}
                frame={frame}
                filter={activeFilter}
                beauty={beauty}
                slots={slots}
                shots={shots}
                size="md"
              />
            </div>

            <button
              type="button"
              disabled={!complete}
              onClick={() => {
                setPreviewOpen(false);
                onConfirmPrint();
              }}
              className="tap-spring inline-flex h-12 w-full items-center justify-center rounded-full bg-[#264636] text-sm font-medium text-[#FAF6EE] disabled:bg-[#B8B1A8]"
            >
              In ngay
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
