import React from 'react';
import { ArrowLeft, ArrowRight, Delete } from 'lucide-react';
import { validateSessionCode } from '../../utils/boothLogic';
import { playSuccessChime, playTapSound } from '../../utils/soundFx';
import { GardeniLogo } from '../GardeniGraphics';

interface UnlockScreenProps {
  initialCode: string;
  onUnlock: (normalizedCode: string) => void;
  onBack: () => void;
}

const TOUCH_KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
const VISUAL_SLOTS = 6;

export function UnlockScreen({
  initialCode,
  onUnlock,
  onBack,
}: UnlockScreenProps) {
  const [code, setCode] = React.useState(initialCode);
  const [error, setError] = React.useState<string | null>(null);
  const [shakeKey, setShakeKey] = React.useState(0);
  const [lastKeyPressed, setLastKeyPressed] = React.useState<string | null>(null);

  const isReadyToUnlock = validateSessionCode(code).valid;
  const fillProgress = Math.min(100, Math.round((code.length / 4) * 100));

  const triggerKeyFeedback = (key: string) => {
    setLastKeyPressed(key);
    window.setTimeout(() => setLastKeyPressed(null), 160);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const result = validateSessionCode(code);
    if (!result.valid) {
      setError(result.error ?? 'Mã chụp không hợp lệ.');
      setShakeKey((k) => k + 1);
      return;
    }
    setError(null);
    playSuccessChime();
    onUnlock(result.normalizedCode);
  };

  const handleAppendChar = (char: string) => {
    playTapSound();
    triggerKeyFeedback(char);
    setError(null);
    setCode((prev) => (prev.length < 12 ? `${prev}${char}` : prev));
  };

  const handleBackspace = () => {
    playTapSound();
    setError(null);
    setCode((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    playTapSound();
    setError(null);
    setCode('');
  };

  return (
    <main className="relative z-10 flex min-h-screen w-full flex-col justify-between overflow-hidden bg-transparent text-[#264636]">

      <header className="relative z-10 mx-auto flex h-14 w-full max-w-[430px] items-center justify-between px-4 lg:max-w-5xl lg:px-8">
        <button
          type="button"
          onClick={() => {
            playTapSound();
            onBack();
          }}
          aria-label="Quay lại màn hình chào"
          className="tap-spring inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#264636] shadow-[0_2px_10px_rgba(38,70,54,0.06)]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <GardeniLogo
          variant="wordmark"
          color="#264636"
          className="h-6 w-18"
        />

        <span className="w-9" aria-hidden="true" />
      </header>

      {/* Unified Anchored Passcode Deck */}
      <section className="relative z-10 mx-auto flex w-full max-w-[410px] flex-1 flex-col justify-center px-4 pb-6 animate-step-in">
        <div className="rounded-[32px] bg-white p-5 shadow-[0_14px_42px_rgba(38,70,54,0.08)] sm:p-6">
          <div className="text-center">
            <h1 className="font-display text-[30px] leading-tight font-normal text-[#264636]">
              Nhập mã chụp
            </h1>
            <p className="mt-1 text-xs text-[#7C7369]">
              VD: 2026 (Dải dọc) · 4026 (Khổ ngang)
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-5">
            {/* Coupled Visual Character Tiles synced with accessible input */}
            <div
              key={shakeKey}
              className={`relative ${
                shakeKey > 0 && error ? 'animate-input-shake' : ''
              }`}
            >
              <label htmlFor="session-code-input" className="sr-only">
                Mã phiên chụp
              </label>
              <input
                id="session-code-input"
                type="text"
                value={code}
                onChange={(e) => {
                  setError(null);
                  setCode(e.target.value.toUpperCase());
                }}
                autoComplete="off"
                maxLength={12}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'session-code-error' : undefined}
                className="sr-only"
              />

              <div
                onClick={() =>
                  document.getElementById('session-code-input')?.focus()
                }
                className="grid grid-cols-6 gap-1.5"
              >
                {Array.from({ length: Math.max(VISUAL_SLOTS, code.length) })
                  .slice(0, 6)
                  .map((_, idx) => {
                    const char = code[idx] ?? '';
                    const isCursor = idx === code.length;
                    const flowerFill = error
                      ? '#F4E4DF'
                      : char
                        ? '#264636'
                        : isCursor
                          ? '#FAF6EE'
                          : '#F3ECE1';
                    const flowerStroke = error
                      ? '#B24A3E'
                      : isCursor
                        ? '#B2604E'
                        : char
                          ? '#264636'
                          : 'transparent';

                    return (
                      <div
                        key={`${idx}-${char}`}
                        className={`morph-spring relative flex h-[54px] items-center justify-center ${
                          char ? 'animate-digit-pop' : ''
                        }`}
                      >
                        <svg
                          viewBox="0 0 100 100"
                          aria-hidden="true"
                          className="h-[52px] w-[52px] drop-shadow-[0_2px_6px_rgba(38,70,54,0.06)]"
                        >
                          <path
                            d="M 30 30 A 21 21 0 1 1 70 30 A 21 21 0 1 1 70 70 A 21 21 0 1 1 30 70 A 21 21 0 1 1 30 30 Z"
                            fill={flowerFill}
                            stroke={flowerStroke}
                            strokeWidth={isCursor || error ? 3.5 : 0}
                            strokeLinejoin="round"
                            className="transition-colors duration-200"
                          />
                        </svg>

                        <span
                          className={`pointer-events-none absolute inset-0 flex items-center justify-center font-sans-brand text-[17px] font-semibold tabular-nums ${
                            error
                              ? 'text-[#B24A3E]'
                              : char
                                ? 'text-[#FAF6EE]'
                                : 'text-[#A49B90]'
                          }`}
                        >
                          {char || (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isCursor
                                  ? 'bg-[#B2604E] animate-pulse'
                                  : 'bg-[#CFC2B0]'
                              }`}
                            />
                          )}
                        </span>
                      </div>
                    );
                  })}
              </div>

              {code.length > 6 && (
                <p className="mt-1.5 text-center text-xs font-semibold tracking-widest text-[#264636]">
                  {code}
                </p>
              )}

              {error && (
                <p
                  id="session-code-error"
                  role="alert"
                  className="mt-2.5 text-center text-xs font-medium text-[#B24A3E]"
                >
                  {error}
                </p>
              )}
            </div>

            {/* Integrated Tactile Keypad */}
            <div
              aria-label="Bàn phím số cảm ứng"
              className="grid grid-cols-3 gap-2"
            >
              {TOUCH_KEYPAD_DIGITS.map((digit) => {
                const pressed = lastKeyPressed === digit;
                return (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleAppendChar(digit)}
                    className={`tap-spring flex h-[54px] items-center justify-center rounded-2xl font-sans-brand text-xl font-medium tabular-nums transition-colors ${
                      pressed
                        ? 'bg-[#264636] text-[#FAF6EE]'
                        : 'bg-[#FAF6EE] text-[#264636] hover:bg-[#EFE7D8]'
                    }`}
                  >
                    {digit}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleClear}
                className="tap-spring flex h-[54px] items-center justify-center rounded-2xl text-xs font-medium text-[#7C7369] hover:bg-[#FAF6EE] hover:text-[#264636]"
              >
                Xóa hết
              </button>
              <button
                type="button"
                onClick={() => handleAppendChar('0')}
                className={`tap-spring flex h-[54px] items-center justify-center rounded-2xl font-sans-brand text-xl font-medium tabular-nums transition-colors ${
                  lastKeyPressed === '0'
                    ? 'bg-[#264636] text-[#FAF6EE]'
                    : 'bg-[#FAF6EE] text-[#264636] hover:bg-[#EFE7D8]'
                }`}
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Xóa một ký tự"
                className="tap-spring flex h-[54px] items-center justify-center rounded-2xl text-[#264636] hover:bg-[#FAF6EE]"
              >
                <Delete className="h-5 w-5" />
              </button>
            </div>

            {/* Coupled Unlock Progress Pill CTA */}
            <button
              type="submit"
              className={`tap-spring relative flex h-[54px] w-full items-center justify-center gap-2 overflow-hidden rounded-full text-[15px] font-medium transition-all ${
                isReadyToUnlock
                  ? 'bg-[#264636] text-[#FAF6EE] shadow-[0_8px_22px_rgba(38,70,54,0.2)]'
                  : 'bg-[#ECE5DA] text-[#5E564D]'
              }`}
            >
              {!isReadyToUnlock && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-[#264636]/14 transition-[width] duration-300 ease-out"
                  style={{ width: `${fillProgress}%` }}
                />
              )}
              <span className="relative z-10">Xác nhận</span>
              <ArrowRight
                className={`relative z-10 h-4 w-4 transition-transform duration-300 ${
                  isReadyToUnlock ? 'translate-x-0.5' : 'opacity-50'
                }`}
              />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
