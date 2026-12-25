import React from 'react';
import { BoothHeader } from './components/BoothHeader';
import { GardeniPatternBackdrop } from './components/GardeniGraphics';
import { CaptureStep } from './components/steps/CaptureStep';
import { CurateStep } from './components/steps/CurateStep';
import { FrameStep } from './components/steps/FrameStep';
import { GuideStep } from './components/steps/GuideStep';
import { IdleScreen } from './components/steps/IdleScreen';
import { LayoutStep } from './components/steps/LayoutStep';
import { PrintDeliveryStep } from './components/steps/PrintDeliveryStep';
import { UnlockScreen } from './components/steps/UnlockScreen';
import {
  DEFAULT_BEAUTY_SETTINGS,
  FRAME_TEMPLATES,
  LAYOUT_PRESETS,
} from './data/boothConfig';
import type {
  BeautySettings,
  BoothStep,
  CapturedShot,
  CaptureSourceMode,
  FilterId,
  FrameTemplate,
  LayoutPreset,
} from './types/booth';
import {
  autoFillSlots,
  createEmptySlots,
  getPreviousStep,
  resolveSessionPackage,
} from './utils/boothLogic';

function getInitialStepFromUrl(): BoothStep {
  if (typeof window === 'undefined') return 'idle';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    return 'layout';
  }
  return 'idle';
}

export default function App() {
  const [step, setStep] = React.useState<BoothStep>(getInitialStepFromUrl);
  const [sessionCode, setSessionCode] = React.useState<string>(() =>
    getInitialStepFromUrl() === 'layout' ? '2026' : '',
  );
  const [selectedLayout, setSelectedLayout] = React.useState<LayoutPreset>(
    LAYOUT_PRESETS[1], // Default: Dải 4 ảnh 2x6
  );
  const [copies, setCopies] = React.useState<number>(2);
  const [selectedFrame, setSelectedFrame] = React.useState<FrameTemplate>(
    FRAME_TEMPLATES[0], // Default: Botanical Cream
  );
  const [captureSource, setCaptureSource] =
    React.useState<CaptureSourceMode>('demo');
  const [shots, setShots] = React.useState<CapturedShot[]>([]);
  const [slots, setSlots] = React.useState<(string | null)[]>(() =>
    createEmptySlots(LAYOUT_PRESETS[1].slotCount),
  );
  const [filterId, setFilterId] = React.useState<FilterId>('original');
  const [beauty, setBeauty] = React.useState<BeautySettings>(() => ({
    ...DEFAULT_BEAUTY_SETTINGS,
  }));

  const sessionPackage = React.useMemo(
    () => resolveSessionPackage(sessionCode || '2026'),
    [sessionCode],
  );

  const allowedLayouts = React.useMemo(
    () =>
      LAYOUT_PRESETS.filter(
        (preset) => preset.category === sessionPackage.category,
      ),
    [sessionPackage.category],
  );

  const handleSelectLayout = (layout: LayoutPreset) => {
    setSelectedLayout(layout);
    setSlots(createEmptySlots(layout.slotCount));
    setShots([]);
  };

  const handleResetToIdle = () => {
    setStep('idle');
    setSessionCode('');
    setSelectedLayout(LAYOUT_PRESETS[1]);
    setCopies(2);
    setSelectedFrame(FRAME_TEMPLATES[0]);
    setShots([]);
    setSlots(createEmptySlots(LAYOUT_PRESETS[1].slotCount));
    setFilterId('original');
    setBeauty({ ...DEFAULT_BEAUTY_SETTINGS });
  };

  const handleBack = () => {
    const prev = getPreviousStep(step);
    if (prev) setStep(prev);
  };

  const handleEnterCurate = () => {
    setSlots((current) => {
      const resized =
        current.length === selectedLayout.slotCount
          ? current
          : createEmptySlots(selectedLayout.slotCount);
      return autoFillSlots(resized, shots);
    });
    setStep('curate');
  };

  return (
    <div
      data-step={step}
      className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#FAF6EE] text-[#264636]"
    >
      <GardeniPatternBackdrop intensity={step === 'idle' ? 'hero' : 'workspace'} />

      {step === 'idle' && <IdleScreen onStart={() => setStep('unlock')} />}

      {step === 'unlock' && (
        <UnlockScreen
          initialCode={sessionCode}
          onUnlock={(normalized) => {
            const pkg = resolveSessionPackage(normalized);
            const matchingLayouts = LAYOUT_PRESETS.filter(
              (preset) => preset.category === pkg.category,
            );
            const defaultLayout =
              matchingLayouts[matchingLayouts.length - 1] ??
              matchingLayouts[0] ??
              LAYOUT_PRESETS[1];
            setSessionCode(normalized);
            setCopies(pkg.copies);
            setSelectedLayout(defaultLayout);
            setSlots(createEmptySlots(defaultLayout.slotCount));
            setShots([]);
            setStep('layout');
          }}
          onBack={() => setStep('idle')}
        />
      )}

      {step !== 'idle' && step !== 'unlock' && (
        <BoothHeader
          step={step}
          canGoBack={step !== 'delivery'}
          onBack={handleBack}
          onResetToIdle={handleResetToIdle}
        />
      )}

      {step === 'layout' && (
        <LayoutStep
          sessionCode={sessionCode}
          packageLabel={sessionPackage.packageLabel}
          layouts={allowedLayouts}
          selectedLayout={selectedLayout}
          onSelectLayout={handleSelectLayout}
          onContinue={() => setStep('frame')}
        />
      )}

      {step === 'frame' && (
        <FrameStep
          layout={selectedLayout}
          selectedFrame={selectedFrame}
          previewFilterId={filterId}
          onSelectFrame={setSelectedFrame}
          onSelectPreviewFilter={setFilterId}
          onContinue={() => setStep('guide')}
        />
      )}

      {step === 'guide' && (
        <GuideStep
          layout={selectedLayout}
          frame={selectedFrame}
          onStartCapture={() => setStep('capture')}
        />
      )}

      {step === 'capture' && (
        <CaptureStep
          layout={selectedLayout}
          captureSource={captureSource}
          shots={shots}
          onChangeSource={setCaptureSource}
          onShotsChange={setShots}
          onContinue={handleEnterCurate}
        />
      )}

      {step === 'curate' && (
        <CurateStep
          layout={selectedLayout}
          frame={selectedFrame}
          shots={shots}
          slots={slots}
          filterId={filterId}
          beauty={beauty}
          onChangeSlots={setSlots}
          onChangeFilter={setFilterId}
          onChangeBeauty={setBeauty}
          onConfirmPrint={() => setStep('delivery')}
        />
      )}

      {step === 'delivery' && (
        <PrintDeliveryStep
          sessionCode={sessionCode}
          layout={selectedLayout}
          frame={selectedFrame}
          filterId={filterId}
          beauty={beauty}
          copies={copies}
          slots={slots}
          shots={shots}
          onBackToEdit={() => setStep('curate')}
          onFinishSession={handleResetToIdle}
        />
      )}
    </div>
  );
}
