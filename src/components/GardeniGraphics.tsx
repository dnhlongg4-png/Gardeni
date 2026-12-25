import React from 'react';

export type GardeniLogoVariant =
  | 'stacked'   // 01: flower above wordmark
  | 'mark'      // 02: calligraphic 4-petal tea flower mark
  | 'emblem'    // 03: gar [flower] deni horizontal
  | 'wordmark'  // 04: gardeni horizontal wordmark
  | 'monogram'; // 05: gar [flower] / deni stacked

const LOGO_FILE_MAP: Record<GardeniLogoVariant, string> = {
  stacked: '/assets/gardeni/logos/logo-positive-01.png',
  mark: '/assets/gardeni/logos/logo-positive-02.png',
  emblem: '/assets/gardeni/logos/logo-positive-03.png',
  wordmark: '/assets/gardeni/logos/logo-positive-04.png',
  monogram: '/assets/gardeni/logos/logo-positive-05.png',
};

/**
 * Crisp official Gardeni brand logo rendered cleanly without clipping.
 * Uses contain-based sizing tuned to the original 2055x1575 asset proportions.
 */
export function GardeniLogo({
  variant = 'wordmark',
  color = '#264636',
  className = 'h-8 w-24',
  ariaLabel = 'Gardeni',
}: {
  variant?: GardeniLogoVariant;
  color?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const src = LOGO_FILE_MAP[variant];
  const maskSize =
    variant === 'wordmark'
      ? '134% auto'
      : variant === 'mark'
        ? '195% auto'
        : variant === 'monogram'
          ? '150% auto'
          : '132% auto';

  return (
    <span
      role="img"
      aria-label={ariaLabel}
      className={`inline-block shrink-0 ${className}`}
      style={{
        backgroundColor: color,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
        WebkitMaskSize: maskSize,
        maskSize: maskSize,
      }}
    />
  );
}

/**
 * Official 4-petal botanical stamp derived from GRAPHIC_ELEMENTS.pdf.
 */
export function TeaFlowerSymbol({
  variant = 'primary',
  color = '#779276',
  className = 'w-10 h-10',
}: {
  variant?: 'primary' | 'clover' | 'cloud';
  color?: string;
  className?: string;
}) {
  if (variant === 'clover') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <g fill={color}>
          <circle cx="40" cy="40" r="28" />
          <circle cx="80" cy="40" r="28" />
          <circle cx="40" cy="80" r="28" />
          <circle cx="80" cy="80" r="28" />
          <rect x="34" y="34" width="52" height="52" rx="14" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g fill={color}>
        <circle cx="60" cy="30" r="26" />
        <circle cx="90" cy="60" r="26" />
        <circle cx="60" cy="90" r="26" />
        <circle cx="30" cy="60" r="26" />
        <circle cx="60" cy="60" r="22" />
      </g>
    </svg>
  );
}

/**
 * Geometric semi-circle patterns from Brand Guidelines p.20 & GRAPHIC_ELEMENTS.pdf.
 */
export function SemiCircleBackdrop({
  variant = 'vertical',
  color = '#FAF6EE',
  opacity = 0.08,
  className = '',
}: {
  variant?: 'vertical' | 'diagonal';
  color?: string;
  opacity?: number;
  className?: string;
}) {
  const patternId = React.useId();

  if (variant === 'diagonal') {
    return (
      <svg
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
        style={{ opacity }}
      >
        <defs>
          <pattern
            id={patternId}
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(26)"
          >
            <line
              x1="12"
              y1="0"
              x2="12"
              y2="44"
              stroke={color}
              strokeWidth="2"
            />
            <path d="M12 8 A12 12 0 0 1 12 32 Z" fill={color} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity }}
    >
      <defs>
        <pattern
          id={patternId}
          width="48"
          height="96"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0 A24 24 0 0 1 0 48 Z" fill={color} />
          <path d="M24 48 A24 24 0 0 1 24 96 Z" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Continuous ambient tea-fragrance gradient mist ("tạo hương mờ nhẹ") + whisper-soft
 * corner architectural accents. Runs seamlessly across the entire photobooth journey.
 */
export function GardeniPatternBackdrop({
  intensity = 'workspace',
}: {
  intensity?: 'hero' | 'workspace';
}) {
  const isHero = intensity === 'hero';

  return (
    <div
      data-testid="aroma-gradient-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Plume 1: Soft Botanical Sage Tea-Steam Mist (Upper Left -> Center) */}
      <div
        className="animate-aroma-a absolute -top-[14%] -left-[16%] h-[62vh] w-[78vw] max-w-[680px] rounded-full"
        style={{
          background: isHero
            ? 'radial-gradient(ellipse at center, rgba(119, 146, 118, 0.22) 0%, rgba(119, 146, 118, 0.08) 42%, rgba(250, 246, 238, 0) 72%)'
            : 'radial-gradient(ellipse at center, rgba(119, 146, 118, 0.17) 0%, rgba(119, 146, 118, 0.06) 42%, rgba(250, 246, 238, 0) 72%)',
        }}
      />

      {/* Plume 2: Warm Terracotta Blossom Aroma (Upper Right -> Mid) */}
      <div
        className="animate-aroma-b absolute top-[6%] -right-[18%] h-[58vh] w-[76vw] max-w-[640px] rounded-full"
        style={{
          background: isHero
            ? 'radial-gradient(ellipse at center, rgba(178, 96, 78, 0.16) 0%, rgba(212, 168, 148, 0.08) 45%, rgba(250, 246, 238, 0) 72%)'
            : 'radial-gradient(ellipse at center, rgba(178, 96, 78, 0.13) 0%, rgba(212, 168, 148, 0.06) 45%, rgba(250, 246, 238, 0) 72%)',
        }}
      />

      {/* Plume 3: Golden Steeped Oolong & Warm Sand Drift (Lower Center / Left) */}
      <div
        className="animate-aroma-c absolute -bottom-[16%] left-[12%] h-[56vh] w-[84vw] max-w-[760px] rounded-full"
        style={{
          background: isHero
            ? 'radial-gradient(ellipse at center, rgba(206, 182, 148, 0.28) 0%, rgba(120, 91, 67, 0.08) 46%, rgba(250, 246, 238, 0) 74%)'
            : 'radial-gradient(ellipse at center, rgba(206, 182, 148, 0.22) 0%, rgba(120, 91, 67, 0.06) 46%, rgba(250, 246, 238, 0) 74%)',
        }}
      />

      {/* Subtle corner semi-circle whispers */}
      <div
        className={`absolute top-0 right-0 ${
          isHero ? 'h-64 w-48' : 'h-48 w-36'
        }`}
        style={{
          WebkitMaskImage:
            'radial-gradient(circle at 100% 0%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 72%)',
          maskImage:
            'radial-gradient(circle at 100% 0%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 72%)',
        }}
      >
        <SemiCircleBackdrop
          variant="diagonal"
          color="#B2604E"
          opacity={isHero ? 0.07 : 0.04}
        />
      </div>

      <div
        className={`absolute bottom-0 left-0 ${
          isHero ? 'h-64 w-48' : 'h-48 w-36'
        }`}
        style={{
          WebkitMaskImage:
            'radial-gradient(circle at 0% 100%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 72%)',
          maskImage:
            'radial-gradient(circle at 0% 100%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 72%)',
        }}
      >
        <SemiCircleBackdrop
          variant="vertical"
          color="#779276"
          opacity={isHero ? 0.08 : 0.04}
        />
      </div>
    </div>
  );
}
