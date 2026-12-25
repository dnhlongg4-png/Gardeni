import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assignPhotoToSlot,
  autoFillSlots,
  buildCombinedPhotoFilter,
  calculateTotalPrice,
  clearSlotPhoto,
  createEmptySlots,
  getPreviousStep,
  getProgressStageIndex,
  isBeautyDefault,
  isFrameComplete,
  resolveSessionPackage,
  shuffleSamplePhotos,
  swapSlotPhotos,
  validateSessionCode,
} from './boothLogic';
import { FILTER_PRESETS } from '../data/boothConfig';
import type { CapturedShot } from '../types/booth';

const sampleShots: CapturedShot[] = [
  { id: 's1', index: 1, dataUrl: 'a', source: 'demo', capturedAt: 1, retakeCount: 0 },
  { id: 's2', index: 2, dataUrl: 'b', source: 'demo', capturedAt: 2, retakeCount: 0 },
  { id: 's3', index: 3, dataUrl: 'c', source: 'demo', capturedAt: 3, retakeCount: 0 },
  { id: 's4', index: 4, dataUrl: 'd', source: 'demo', capturedAt: 4, retakeCount: 0 },
];

test('validateSessionCode rejects empty, short, and invalid codes and normalizes valid ones', () => {
  assert.equal(validateSessionCode('').valid, false);
  assert.equal(validateSessionCode('123').valid, false);
  assert.equal(validateSessionCode('abc!@').valid, false);
  const ok = validateSessionCode('  gar 2026 ');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedCode, 'GAR2026');
});

test('resolveSessionPackage decodes prepaid vertical strip vs horizontal large packages from session code', () => {
  const stripPkg = resolveSessionPackage('2026');
  assert.equal(stripPkg.category, 'small');
  assert.equal(stripPkg.copies, 2);

  const largePkg = resolveSessionPackage('4026');
  assert.equal(largePkg.category, 'large');
  assert.equal(largePkg.copies, 2);
});

test('assignPhotoToSlot fills first empty slot or specific target slot', () => {
  let slots = createEmptySlots(3);
  slots = assignPhotoToSlot(slots, 's1');
  slots = assignPhotoToSlot(slots, 's2');
  assert.deepEqual(slots, ['s1', 's2', null]);

  slots = assignPhotoToSlot(slots, 's4', 0);
  assert.deepEqual(slots, ['s4', 's2', null]);
});

test('swapSlotPhotos and clearSlotPhoto update frame slots immutably', () => {
  const initial = ['s1', 's2', 's3'];
  const swapped = swapSlotPhotos(initial, 0, 2);
  assert.deepEqual(swapped, ['s3', 's2', 's1']);
  assert.deepEqual(initial, ['s1', 's2', 's3']);

  const cleared = clearSlotPhoto(swapped, 1);
  assert.deepEqual(cleared, ['s3', null, 's1']);
  assert.equal(isFrameComplete(cleared), false);
});

test('autoFillSlots fills only missing slots with unused shots first', () => {
  const partial: (string | null)[] = ['s3', null, null, null];
  const filled = autoFillSlots(partial, sampleShots);
  assert.deepEqual(filled, ['s3', 's1', 's2', 's4']);
  assert.equal(isFrameComplete(filled), true);
});

test('calculateTotalPrice charges extra copies above 2', () => {
  assert.equal(calculateTotalPrice(70000, 1), 70000);
  assert.equal(calculateTotalPrice(70000, 2), 70000);
  assert.equal(calculateTotalPrice(70000, 3), 90000);
  assert.equal(calculateTotalPrice(70000, 4), 110000);
});

test('step progression helpers map steps accurately', () => {
  assert.equal(getProgressStageIndex('idle'), -1);
  assert.equal(getProgressStageIndex('guide'), 2);
  assert.equal(getProgressStageIndex('capture'), 2);
  assert.equal(getProgressStageIndex('curate'), 3);
  assert.equal(getPreviousStep('curate'), 'capture');
  assert.equal(getPreviousStep('idle'), null);
});

test('buildCombinedPhotoFilter merges filter preset with beauty sliders cleanly', () => {
  const orig = FILTER_PRESETS.find((f) => f.id === 'original');
  const defaultBeauty = { brightness: 0, smoothness: 0, rosy: 0, contrast: 0 };
  assert.equal(isBeautyDefault(defaultBeauty), true);

  const plain = buildCombinedPhotoFilter(orig, defaultBeauty);
  assert.equal(plain.cssFilter, 'none');
  assert.equal(plain.smoothOverlayOpacity, 0);

  const enhanced = buildCombinedPhotoFilter(FILTER_PRESETS[0], {
    brightness: 15,
    smoothness: 60,
    rosy: 40,
    contrast: 5,
  });
  assert.match(enhanced.cssFilter, /sepia/);
  assert.match(enhanced.cssFilter, /brightness/);
  assert.ok(enhanced.smoothOverlayOpacity > 0);
  assert.ok(enhanced.rosyOverlayOpacity > 0);
});

test('shuffleSamplePhotos returns permutation without mutating source', () => {
  const src = ['a', 'b', 'c', 'd', 'e', 'f'];
  const out1 = shuffleSamplePhotos(src, 42);
  const out2 = shuffleSamplePhotos(src, 99);
  assert.deepEqual(src, ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.equal(out1.length, src.length);
  assert.deepEqual([...out1].sort(), src);
  assert.notDeepEqual(out1, out2);
});
