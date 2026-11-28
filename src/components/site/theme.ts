import type { CSSProperties } from 'react'

/** Colours and type for the sections under each hero, so every landing page keeps its own mood. */
export type SiteTheme = {
  id: 'helix' | 'studio' | 'crowd'
  bg: string
  fg: string
  muted: string
  card: string
  line: string
  accent: string
  onAccent: string
  /** The Vendl showcase panel. */
  panel: string
  panelFg: string
  display: string
  logo: 'dark' | 'light'
  /** The footer creature is blue; this hue rotation recolours it (and its background) per page. */
  footerHue: number
}

export const THEMES: Record<SiteTheme['id'], SiteTheme> = {
  helix: {
    id: 'helix',
    bg: '#0d0d0d',
    fg: '#f7f3ee',
    muted: '#a9a39b',
    card: '#171615',
    line: 'rgba(247,243,238,0.12)',
    accent: '#f2140c',
    onAccent: '#ffffff',
    panel: '#f2140c',
    panelFg: '#f7f3ee',
    display: "Anton, Impact, 'Arial Narrow', sans-serif",
    logo: 'light',
    footerHue: 140
  },
  studio: {
    id: 'studio',
    bg: '#f8f6f1',
    fg: '#121212',
    muted: '#55534f',
    card: '#ffffff',
    line: 'rgba(18,18,18,0.1)',
    accent: '#d24b3e',
    onAccent: '#ffffff',
    panel: '#28633c',
    panelFg: '#f8f6f1',
    display: "Archivo, 'Arial Black', sans-serif",
    logo: 'dark',
    footerHue: -84
  },
  crowd: {
    id: 'crowd',
    bg: '#f5f9f4',
    fg: '#37352f',
    muted: '#6b6a65',
    card: '#ffffff',
    line: 'rgba(55,53,47,0.1)',
    accent: '#2e7d5b',
    onAccent: '#ffffff',
    panel: '#1f4d3a',
    panelFg: '#f5f9f4',
    display: "'Source Serif 4', Georgia, serif",
    logo: 'dark',
    footerHue: 0
  }
}

export function themeStyle(t: SiteTheme): CSSProperties {
  return {
    ['--s-bg' as string]: t.bg,
    ['--s-fg' as string]: t.fg,
    ['--s-muted' as string]: t.muted,
    ['--s-card' as string]: t.card,
    ['--s-line' as string]: t.line,
    ['--s-accent' as string]: t.accent,
    ['--s-on-accent' as string]: t.onAccent,
    ['--s-panel' as string]: t.panel,
    ['--s-panel-fg' as string]: t.panelFg,
    ['--s-display' as string]: t.display,
    background: t.bg,
    color: t.fg
  }
}
