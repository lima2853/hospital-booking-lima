import React, { useId } from 'react';

interface TerangaLogoProps {
  /** 'mark' renders only the emblem; 'horizontal' pairs emblem + name; 'stacked' centers emblem above full wordmark */
  variant?: 'mark' | 'horizontal' | 'stacked';
  /** Surface tone behind the logo so text and shadows stay legible */
  theme?: 'light' | 'dark';
  /** Show the "Care Today... Healthier Tomorrow" tagline (best on 'stacked' or footer lockups) */
  showTagline?: boolean;
  /** Height/size class for the emblem SVG */
  markClassName?: string;
  className?: string;
}

/**
 * Vector emblem faithfully drawn from the Teranga Hospital mark:
 * royal-blue beveled cross, golden rim, heart framing three family figures,
 * sweeping gold & navy arcs, and stethoscope chest piece.
 */
export function TerangaLogoMark({
  className = 'h-9 w-auto',
  title = 'Teranga Hospital',
}: {
  className?: string;
  title?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const blueGrad = `${uid}-blue`;
  const blueHighlight = `${uid}-blue-hl`;
  const goldGrad = `${uid}-gold`;
  const goldDeep = `${uid}-gold-deep`;
  const swooshGrad = `${uid}-swoosh`;
  const navyGrad = `${uid}-navy`;
  const ringGrad = `${uid}-ring`;
  const diagGrad = `${uid}-diag`;
  const shadowFilter = `${uid}-shadow`;

  return (
    <svg
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={className}
    >
      <defs>
        <linearGradient id={blueGrad} x1="22" y1="10" x2="86" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D56B8" />
          <stop offset="48%" stopColor="#093685" />
          <stop offset="100%" stopColor="#041D52" />
        </linearGradient>

        <linearGradient id={blueHighlight} x1="20" y1="12" x2="68" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5B9BFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1D56B8" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={goldGrad} x1="20" y1="14" x2="96" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBE28A" />
          <stop offset="32%" stopColor="#E6AE30" />
          <stop offset="68%" stopColor="#C98712" />
          <stop offset="100%" stopColor="#F5CE62" />
        </linearGradient>

        <linearGradient id={goldDeep} x1="34" y1="30" x2="78" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE99B" />
          <stop offset="42%" stopColor="#E8B030" />
          <stop offset="85%" stopColor="#B8730B" />
          <stop offset="100%" stopColor="#F2C85B" />
        </linearGradient>

        <linearGradient id={swooshGrad} x1="12" y1="54" x2="104" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C95A04" />
          <stop offset="34%" stopColor="#EA8C12" />
          <stop offset="68%" stopColor="#F5BE42" />
          <stop offset="100%" stopColor="#9E5E06" />
        </linearGradient>

        <linearGradient id={navyGrad} x1="56" y1="84" x2="102" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#03163B" />
          <stop offset="55%" stopColor="#0B3B8C" />
          <stop offset="100%" stopColor="#041942" />
        </linearGradient>

        <linearGradient id={ringGrad} x1="88" y1="56" x2="108" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B3" />
          <stop offset="45%" stopColor="#E3A829" />
          <stop offset="100%" stopColor="#9A6008" />
        </linearGradient>

        <radialGradient id={diagGrad} cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#FFF3BD" />
          <stop offset="55%" stopColor="#DFA126" />
          <stop offset="100%" stopColor="#9E6508" />
        </radialGradient>

        <filter id={shadowFilter} x="-8%" y="-8%" width="118%" height="122%">
          <feDropShadow dx="0" dy="1.8" stdDeviation="1.4" floodColor="#02102C" floodOpacity="0.32" />
        </filter>
      </defs>

      {/* Main cross group with subtle depth */}
      <g filter={`url(#${shadowFilter})`}>
        {/* Gold outer rim bevel of the cross */}
        <path
          d="M 48 8 H 64 Q 72 8 72 16 V 30 H 88 Q 96 30 96 38 V 54 Q 96 62 88 62 H 72 V 76 Q 72 84 64 84 H 48 Q 40 84 40 76 V 62 H 24 Q 16 62 16 54 V 38 Q 16 30 24 30 H 40 V 16 Q 40 8 48 8 Z"
          fill={`url(#${goldGrad})`}
        />
        {/* Deep royal-blue face of the cross */}
        <path
          d="M 48.5 11.2 H 63.5 Q 68.8 11.2 68.8 16.5 V 33.2 H 87.5 Q 92.8 33.2 92.8 38.5 V 53.5 Q 92.8 58.8 87.5 58.8 H 68.8 V 75.5 Q 68.8 80.8 63.5 80.8 H 48.5 Q 43.2 80.8 43.2 75.5 V 58.8 H 24.5 Q 19.2 58.8 19.2 53.5 V 38.5 Q 19.2 33.2 24.5 33.2 H 43.2 V 16.5 Q 43.2 11.2 48.5 11.2 Z"
          fill={`url(#${blueGrad})`}
        />
        {/* Subtle specular highlight on top-left face */}
        <path
          d="M 48.5 12.2 H 63.5 Q 67.8 12.2 67.8 16.5 V 32 H 44.2 V 16.5 Q 44.2 12.2 48.5 12.2 Z M 24.5 34.2 H 44.2 V 47 H 20.2 V 38.5 Q 20.2 34.2 24.5 34.2 Z"
          fill={`url(#${blueHighlight})`}
        />
      </g>

      {/* Dark recessed backing inside heart so gold figures pop sharply */}
      <path
        d="M 56 71.5 C 45 63.5 33.5 54 33.5 42.5 C 33.5 35.4 39.2 30.8 45.2 30.8 C 50.1 30.8 53.8 33.6 56 37.5 C 58.2 33.6 61.9 30.8 66.8 30.8 C 72.8 30.8 78.5 35.4 78.5 42.5 C 78.5 54 67 63.5 56 71.5 Z"
        fill="#052159"
        fillOpacity="0.88"
      />

      {/* Sculpted golden heart ribbon framing the family */}
      <path
        d="M 56 73.5 C 43.8 64.8 32 54.4 32 42.3 C 32 34.2 38.4 28.8 45.4 28.8 C 50.4 28.8 54 31.6 56 35.2 C 58 31.6 61.6 28.8 66.6 28.8 C 73.6 28.8 80 34.2 80 42.3 C 80 54.4 68.2 64.8 56 73.5 Z M 56 68 C 65.3 60.8 74.8 52.3 74.8 42.5 C 74.8 37.4 71.2 33.8 66.4 33.8 C 62 33.8 58.4 36.8 56 41.2 C 53.6 36.8 50 33.8 45.6 33.8 C 40.8 33.8 37.2 37.4 37.2 42.5 C 37.2 52.3 46.7 60.8 56 68 Z"
        fill={`url(#${goldDeep})`}
        fillRule="evenodd"
        clipRule="evenodd"
      />

      {/* Family silhouettes inside heart: left parent, right parent, child */}
      <g fill={`url(#${goldDeep})`}>
        {/* Left parent */}
        <circle cx="48" cy="40.8" r="3.1" />
        <path d="M 41.2 46.2 C 44.5 43.6 50.2 43.8 53.2 47.4 C 54.7 49.2 55.2 51.6 54.8 53.8 C 52.9 50.5 49.6 48.2 46.2 49.2 C 44.2 49.8 43.4 52.5 44.8 56.2 C 42.1 53.2 40.4 49.3 41.2 46.2 Z" />

        {/* Right parent */}
        <circle cx="64" cy="40.8" r="3.1" />
        <path d="M 70.8 46.2 C 67.5 43.6 61.8 43.8 58.8 47.4 C 57.3 49.2 56.8 51.6 57.2 53.8 C 59.1 50.5 62.4 48.2 65.8 49.2 C 67.8 49.8 68.6 52.5 67.2 56.2 C 69.9 53.2 71.6 49.3 70.8 46.2 Z" />

        {/* Child */}
        <circle cx="56" cy="51.2" r="2.7" />
        <path d="M 56 66.2 C 53.4 61.8 51.6 58.5 51.6 56 C 51.6 54.2 53.5 53.8 56 54.8 C 58.5 53.8 60.4 54.2 60.4 56 C 60.4 58.5 58.6 61.8 56 66.2 Z" />
      </g>

      {/* Upper-right sweeping golden arc curving down into the stethoscope */}
      <path
        d="M 48 16.5 C 67 6.8 97 10.5 107.2 29.8 C 115.6 45.8 106.5 66.2 88.8 75.2 C 77.2 81.1 63.8 83.2 51.8 84.4 C 65.8 80.5 79.4 76.2 90.2 69.2 C 104.2 60.1 109.6 44.2 102.4 31 C 94.1 15.8 69.5 11.4 48 16.5 Z"
        fill={`url(#${goldGrad})`}
      />

      {/* Lower sweeping amber-gold swoosh wrapping beneath the cross */}
      <path
        d="M 9.2 51.5 C 12.2 71.8 30.8 87.2 56.4 88.8 C 72.4 89.8 87.8 85.4 97.6 77.8 C 84.4 83.2 69.2 85.2 54.2 83.4 C 31.6 80.6 15.6 68.4 9.2 51.5 Z"
        fill={`url(#${swooshGrad})`}
      />

      {/* Stethoscope navy tubing curving out from bottom to chest piece */}
      <path
        d="M 55.5 85.4 C 68.2 82.6 82.4 77.4 93.2 69.8 L 95.8 73.2 C 84.4 80.8 69.8 84.8 55.5 85.4 Z"
        fill={`url(#${navyGrad})`}
      />
      {/* Highlight edge on tubing */}
      <path
        d="M 58.2 84.1 C 69.8 81.4 82.2 76.5 92.2 69.4"
        stroke="#F6D472"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />

      {/* Stethoscope chest piece */}
      <g filter={`url(#${shadowFilter})`}>
        <circle cx="98.5" cy="67.5" r="10.2" fill={`url(#${ringGrad})`} />
        <circle cx="98.5" cy="67.5" r="7.5" fill="#062254" />
        <circle cx="98.5" cy="67.5" r="5.6" fill={`url(#${diagGrad})`} />
        <circle cx="96.8" cy="65.7" r="1.4" fill="#FFFBE0" fillOpacity="0.7" />
      </g>
    </svg>
  );
}

/**
 * Full Teranga Hospital brand lockup rendered directly as crisp vector graphics
 * with no boxed/cropped marble background.
 */
export function TerangaLogo({
  variant = 'horizontal',
  theme = 'light',
  showTagline = false,
  markClassName,
  className = '',
}: TerangaLogoProps) {
  const isDark = theme === 'dark';

  const terangaColor = isDark ? 'text-white' : 'text-[#06255F]';
  const hospitalColor = isDark ? 'text-[#F2C34E]' : 'text-[#B9800E]';
  const ruleColor = isDark ? 'bg-[#E6AE30]/75' : 'bg-[#C98C12]/80';
  const taglineColor = isDark ? 'text-slate-300' : 'text-[#092B68]';

  if (variant === 'mark') {
    return (
      <TerangaLogoMark
        className={markClassName || 'h-10 w-auto shrink-0'}
        title="Teranga Hospital"
      />
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
        <TerangaLogoMark
          className={markClassName || 'h-16 w-auto drop-shadow-sm'}
          title="Teranga Hospital"
        />
        <span
          className={`mt-1.5 font-display text-2xl font-extrabold tracking-[0.06em] leading-none uppercase ${terangaColor}`}
        >
          Teranga
        </span>
        <span className="mt-1 inline-flex items-center gap-2">
          <span className={`h-[1.5px] w-5 rounded-full ${ruleColor}`} aria-hidden="true" />
          <span
            className={`text-[11px] font-bold tracking-[0.26em] leading-none uppercase ${hospitalColor}`}
          >
            Hospital
          </span>
          <span className={`h-[1.5px] w-5 rounded-full ${ruleColor}`} aria-hidden="true" />
        </span>
        {showTagline ? (
          <span className={`mt-1.5 text-xs italic font-medium ${taglineColor}`}>
            Care Today... Healthier Tomorrow
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap ${className}`}>
      <TerangaLogoMark
        className={markClassName || 'h-10 w-auto shrink-0'}
        title="Teranga Hospital logo"
      />
      <span className="inline-flex flex-col items-start leading-none">
        <span className="inline-flex flex-col items-stretch">
          <span
            className={`font-display text-[17px] font-extrabold tracking-[0.06em] uppercase text-center ${terangaColor}`}
          >
            Teranga
          </span>
          <span className="mt-1 inline-flex w-full items-center gap-1.5">
            <span className={`h-[1.5px] flex-1 rounded-full ${ruleColor}`} aria-hidden="true" />
            <span
              className={`text-[9px] font-bold tracking-[0.22em] uppercase ${hospitalColor}`}
            >
              Hospital
            </span>
            <span className={`h-[1.5px] flex-1 rounded-full ${ruleColor}`} aria-hidden="true" />
          </span>
        </span>
        {showTagline ? (
          <span className={`mt-1.5 text-[11px] italic font-medium tracking-normal ${taglineColor}`}>
            Care Today... Healthier Tomorrow
          </span>
        ) : null}
      </span>
    </span>
  );
}
