import React from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
import type {
  BeautySettings,
  CapturedShot,
  FilterPreset,
  FrameTemplate,
  LayoutPreset,
} from '../types/booth';
import { buildCombinedPhotoFilter } from '../utils/boothLogic';
import {
  GardeniLogo,
  SemiCircleBackdrop,
  TeaFlowerSymbol,
} from './GardeniGraphics';

interface FramePreviewProps {
  layout: LayoutPreset;
  frame: FrameTemplate;
  filter?: FilterPreset;
  beauty?: BeautySettings;
  slots?: (string | null)[];
  shots?: readonly CapturedShot[];
  samplePhotos?: readonly string[];
  interactive?: boolean;
  selectedSlotIndex?: number | null;
  onSlotClick?: (slotIndex: number) => void;
  onClearSlot?: (slotIndex: number) => void;
  onSwapSlots?: (fromIndex: number, toIndex: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export function FramePreview({
  layout,
  frame,
  filter,
  beauty,
  slots,
  shots = [],
  samplePhotos = [],
  interactive = false,
  selectedSlotIndex = null,
  onSlotClick,
  onClearSlot,
  onSwapSlots,
  size = 'md',
}: FramePreviewProps) {
  const combinedFilter = React.useMemo(
    () => buildCombinedPhotoFilter(filter, beauty),
    [filter, beauty],
  );
  const [dragSourceIdx, setDragSourceIdx] = React.useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = React.useState<number | null>(null);

  const isStrip = layout.columns === 1;
  const aspectRatio = `${layout.printWidth} / ${layout.printHeight}`;

  const widthClass = isStrip
    ? size === 'sm'
      ? 'w-[134px]'
      : size === 'lg'
        ? 'w-[204px] sm:w-[224px]'
        : 'w-[154px] sm:w-[174px]'
    : size === 'sm'
      ? 'w-[224px]'
      : size === 'lg'
        ? 'w-[330px] sm:w-[380px]'
        : 'w-[266px] sm:w-[310px]';

  const logoColor =
    frame.logoTone === 'light'
      ? '#FAF6EE'
      : frame.logoTone === 'terracotta'
        ? '#B2604E'
        : '#264636';

  const shotMap = React.useMemo(() => {
    const map = new Map<string, CapturedShot>();
    for (const s of shots) map.set(s.id, s);
    return map;
  }, [shots]);

  const today = new Date();
  const dateLabel = `${String(today.getDate()).padStart(2, '0')}.${String(
    today.getMonth() + 1,
  ).padStart(2, '0')}.${today.getFullYear()}`;

  return (
    <div
      data-testid="frame-preview"
      className={`relative overflow-hidden rounded-[14px] transition-colors duration-200 select-none ${widthClass}`}
      style={{
        aspectRatio,
        backgroundColor: frame.bgColor,
        boxShadow:
          frame.logoTone === 'light'
            ? '0 20px 42px -12px rgba(38, 70, 54, 0.28), 0 6px 14px -6px rgba(38, 70, 54, 0.14)'
            : '0 20px 42px -12px rgba(38, 70, 54, 0.16), 0 4px 12px -4px rgba(38, 70, 54, 0.08), inset 0 0 0 1px rgba(38, 70, 54, 0.06)',
      }}
    >
      {/* Signature Frame Pattern */}
      {frame.pattern === 'forest-semicircle' && (
        <SemiCircleBackdrop variant="vertical" color="#FAF6EE" opacity={0.09} />
      )}
      {frame.pattern === 'sage-diagonal' && (
        <SemiCircleBackdrop variant="diagonal" color="#FAF6EE" opacity={0.14} />
      )}
      {frame.pattern === 'botanical-cream' && (
        <>
          <TeaFlowerSymbol
            variant="primary"
            color="#779276"
            className="pointer-events-none absolute -top-5 -left-5 w-20 h-20 opacity-14"
          />
          <TeaFlowerSymbol
            variant="clover"
            color="#B2604E"
            className="pointer-events-none absolute -bottom-5 -right-5 w-22 h-22 opacity-11"
          />
        </>
      )}
      {frame.pattern === 'terracotta-ribbon' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 rounded-[10px] border border-[#FAF6EE]/20"
        />
      )}
      {frame.pattern === 'matcha-editorial' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4C3AE]"
        />
      )}
      {frame.pattern === 'espresso-classic' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-lg border border-[#D4C3AE]/30"
        />
      )}

      {/* Content Layout */}
      <div
        className={`relative z-10 flex h-full min-h-0 flex-col justify-between ${
          isStrip ? 'px-[7.5%] pt-[5.5%] pb-[4.5%]' : 'px-[5%] pt-[4.5%] pb-[4%]'
        }`}
      >
        <div
          className={`grid min-h-0 flex-1 ${isStrip ? 'gap-[2.5%]' : 'gap-[3.2%]'}`}
          style={{
            gridTemplateColumns: `repeat(${layout.columns}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: layout.slotCount }).map((_, idx) => {
            const assignedId = slots ? slots[idx] : null;
            const shot = assignedId ? shotMap.get(assignedId) : null;
            const previewSrc =
              shot?.dataUrl ??
              (!slots && samplePhotos.length > 0
                ? samplePhotos[idx % samplePhotos.length]
                : null);

            const isSelected = interactive && selectedSlotIndex === idx;
            const isDragOver = interactive && dragOverIdx === idx;

            return (
              <div
                key={idx}
                draggable={interactive && Boolean(shot)}
                onDragStart={() => {
                  if (interactive && shot) setDragSourceIdx(idx);
                }}
                onDragOver={(e) => {
                  if (!interactive) return;
                  e.preventDefault();
                  setDragOverIdx(idx);
                }}
                onDragLeave={() => {
                  if (dragOverIdx === idx) setDragOverIdx(null);
                }}
                onDrop={(e) => {
                  if (!interactive) return;
                  e.preventDefault();
                  if (
                    dragSourceIdx !== null &&
                    dragSourceIdx !== idx &&
                    onSwapSlots
                  ) {
                    onSwapSlots(dragSourceIdx, idx);
                  }
                  setDragSourceIdx(null);
                  setDragOverIdx(null);
                }}
                onDragEnd={() => {
                  setDragSourceIdx(null);
                  setDragOverIdx(null);
                }}
                className={`group relative h-full min-h-0 overflow-hidden rounded-[6px] transition-all duration-150 ${
                  isSelected
                    ? 'ring-2 ring-[#B2604E] ring-offset-2 ring-offset-[#FAF6EE]'
                    : isDragOver
                      ? 'ring-2 ring-[#264636] scale-[1.01]'
                      : ''
                }`}
                style={{ backgroundColor: frame.surfaceAccent }}
              >
                {previewSrc ? (
                  <>
                    <img
                      src={previewSrc}
                      alt={`Ảnh khung số ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                      style={{
                        filter: combinedFilter.cssFilter,
                      }}
                    />
                    {combinedFilter.smoothOverlayOpacity > 0 && (
                      <img
                        src={previewSrc}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] object-cover object-top blur-[3px]"
                        style={{
                          filter: combinedFilter.cssFilter,
                          opacity: combinedFilter.smoothOverlayOpacity,
                        }}
                      />
                    )}
                    {combinedFilter.rosyOverlayOpacity > 0 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[#E69A8D] mix-blend-soft-light"
                        style={{
                          opacity: combinedFilter.rosyOverlayOpacity,
                        }}
                      />
                    )}
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center">
                    <span
                      className="font-display text-sm tabular-nums opacity-55"
                      style={{ color: frame.textColor }}
                    >
                      0{idx + 1}
                    </span>
                  </div>
                )}

                {interactive && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSlotClick?.(idx)}
                      aria-label={
                        isSelected
                          ? `Bỏ chọn ô ảnh số ${idx + 1}`
                          : `Chọn hoặc hoán đổi ô ảnh số ${idx + 1}`
                      }
                      className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors hover:bg-black/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B2604E]"
                    >
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#264636]/92 px-2.5 py-1 text-[10px] font-medium text-white shadow">
                          <ArrowLeftRight className="h-3 w-3" />
                          Đổi
                        </span>
                      )}
                    </button>

                    {/* Clean UX: Only reveal remove button when slot is actively selected (never clutters faces!) */}
                    {shot && onClearSlot && isSelected && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClearSlot(idx);
                        }}
                        aria-label={`Gỡ ảnh khỏi ô số ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-[#B24A3E] text-white shadow"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Brand Footer on Frame */}
        <div className="mt-[4.5%] flex flex-col items-center justify-center pt-[2%]">
          <GardeniLogo
            variant="wordmark"
            color={logoColor}
            className={size === 'sm' ? 'h-4 w-14' : 'h-5 w-20'}
          />
          <span
            className={`mt-1 tracking-wider tabular-nums opacity-75 ${
              size === 'sm' ? 'text-[7px]' : 'text-[8.5px]'
            }`}
            style={{ color: frame.mutedTextColor }}
          >
            {dateLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
