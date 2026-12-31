import React, { useId } from 'react';

interface EvinoraIconProps {
  size?: number;
  variant?: 'navy' | 'gold';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Bespoke EVINORA Brand Emblem:
 * Royal Navy couture crest framing a sculpted Champagne-Gold luxury envelope,
 * wax-seal jewel, and rising 4-point star ("Event + Aura").
 * Crisp at every resolution from 16px favicon to 64px hero badge.
 */
export const EvinoraIcon: React.FC<EvinoraIconProps> = ({
  size = 36,
  variant = 'navy',
  className,
  style,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `evBg-${uid}`;
  const goldId = `evGold-${uid}`;
  const sheenId = `evSheen-${uid}`;

  const isNavy = variant === 'navy';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      style={{
        display: 'block',
        flexShrink: 0,
        filter: 'drop-shadow(0 3px 8px rgba(15, 31, 61, 0.22))',
        ...style,
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          {isNavy ? (
            <>
              <stop offset="0%" stopColor="#1D3A6B" />
              <stop offset="52%" stopColor="#0F1F3D" />
              <stop offset="100%" stopColor="#081225" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F5E5C4" />
              <stop offset="50%" stopColor="#C9A66B" />
              <stop offset="100%" stopColor="#94723D" />
            </>
          )}
        </linearGradient>

        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          {isNavy ? (
            <>
              <stop offset="0%" stopColor="#FBF0D9" />
              <stop offset="48%" stopColor="#D6B47B" />
              <stop offset="100%" stopColor="#9E7C44" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#1D3A6B" />
              <stop offset="100%" stopColor="#0B1830" />
            </>
          )}
        </linearGradient>

        <linearGradient id={sheenId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer Couture Crest Squircle */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={`url(#${bgId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
      />

      {/* Subtle Top Glass Sheen */}
      <rect x="4" y="4" width="56" height="26" rx="14" fill={`url(#${sheenId})`} />

      {/* Delicate Inner Architectural Frame */}
      <rect
        x="6.5"
        y="6.5"
        width="51"
        height="51"
        rx="12"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="0.75"
        strokeOpacity="0.48"
      />

      {/* Rising 4-Point Couture Star (The EVINORA Aura) */}
      <path
        d="M32 11.5 L33.7 16.3 L38.5 18 L33.7 19.7 L32 24.5 L30.3 19.7 L25.5 18 L30.3 16.3 Z"
        fill={`url(#${goldId})`}
      />

      {/* Luxury Invitation Envelope Body */}
      <rect
        x="15"
        y="26.5"
        width="34"
        height="22.5"
        rx="4"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="2.1"
      />

      {/* Curved Couture Euro-Flap V-Line */}
      <path
        d="M16.2 28.2 L30.2 38.6 Q32 40 33.8 38.6 L47.8 28.2"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle Bottom Envelope Fold Lines */}
      <path
        d="M16.5 47.4 L26 39.2 M47.5 47.4 L38 39.2"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="1.25"
        strokeOpacity="0.58"
        strokeLinecap="round"
      />

      {/* Sculpted Central Wax Seal Jewel */}
      <circle cx="32" cy="38.8" r="3.1" fill={`url(#${goldId})`} />
    </svg>
  );
};

interface EvinoraLogoProps {
  size?: number;
  dark?: boolean;
  showWordmark?: boolean;
}

export const EvinoraLogo: React.FC<EvinoraLogoProps> = ({
  size = 36,
  dark = false,
  showWordmark = true,
}) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.6rem',
    }}
  >
    <EvinoraIcon size={size} variant="navy" />
    {showWordmark && (
      <span
        className="brand-wordmark"
        style={{
          color: dark ? '#FAF8F4' : undefined,
        }}
      >
        EVINORA
      </span>
    )}
  </span>
);
