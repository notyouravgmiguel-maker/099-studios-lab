import type { CSSProperties } from 'react'

/** The full "099 STUDIOS" wordmark. `light` is the cream version for dark or saturated backgrounds. */
export function Logo({ variant = 'dark', className, style }: { variant?: 'dark' | 'light'; className?: string; style?: CSSProperties }) {
  return (
    <img
      src={variant === 'light' ? '/brand/logo-light.webp' : '/brand/logo-dark.webp'}
      alt='099 Studios'
      width={2000}
      height={560}
      className={className}
      style={{ height: 'auto', ...style }}
      draggable={false}
    />
  )
}

/**
 * Just the swirl from the middle of the wordmark, cropped with CSS
 * (it spans x 762–1237 and y 45–520 of the 2000×560 logo).
 */
export function SwirlMark({ variant = 'dark', size = 32, className }: { variant?: 'dark' | 'light'; size?: number; className?: string }) {
  return (
    <span className={className} style={{ position: 'relative', display: 'inline-block', width: size, height: size, overflow: 'hidden', flexShrink: 0 }} aria-hidden='true'>
      <img
        src={variant === 'light' ? '/brand/logo-light.webp' : '/brand/logo-dark.webp'}
        alt=''
        draggable={false}
        style={{ position: 'absolute', maxWidth: 'none', width: `${(2000 / 475) * 100}%`, left: `${(-762 / 475) * 100}%`, top: `${(-45 / 475) * 100}%` }}
      />
    </span>
  )
}

/** Pixel edges between the glyphs of the wordmark (0 9 9 S T swirl U D I O S), for the studio hero's letter-by-letter intro. */
export const LOGO_LETTER_EDGES = [0, 166, 300, 450, 592, 748, 1248, 1402, 1568, 1700, 1860, 2000]
