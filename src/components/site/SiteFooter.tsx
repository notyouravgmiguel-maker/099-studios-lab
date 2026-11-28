import FuzzyGazeFooter, { type FooterColumn } from '@/components/ui/fuzzy-gaze-footer'
import type { SiteContent } from '@/lib/content'
import type { SiteTheme } from './theme'

/**
 * The shared footer. The creature picture is blue on #90acf7; a hue rotation over the whole
 * footer recolours the fur and the background together, so each landing page gets its own shade.
 */
export default function SiteFooter({ theme, links, base = '' }: { theme: SiteTheme; links: SiteContent['links']; base?: string }) {
  const columns: FooterColumn[] = [
    {
      title: 'Work',
      links: [
        { label: 'Vendl', href: `${base}#vendl` },
        { label: 'Builds', href: `${base}#work` },
        { label: 'Kind words', href: `${base}#testimonials` }
      ]
    },
    {
      title: 'Studio',
      links: [
        { label: 'About', href: `${base}#about` },
        { label: 'Start a project', href: `${base}#contact` },
        { label: 'Email me', href: `mailto:${links.email}` }
      ]
    },
    {
      title: 'Connect',
      links: [
        { label: 'WhatsApp', href: links.whatsapp },
        { label: 'GitHub', href: links.github },
        { label: 'X', href: links.x },
        { label: 'LinkedIn', href: links.linkedin }
      ].filter(l => l.href)
    },
    {
      title: 'The lab',
      links: [
        { label: 'Helix', href: '/helix' },
        { label: 'Meadow', href: '/studio' },
        { label: 'Crowd', href: '/crowd' }
      ]
    }
  ]

  return (
    <FuzzyGazeFooter
      wordmark='099 Studios'
      wordmarkImage='/brand/logo-light.webp'
      wordmarkHref='/'
      columns={columns}
      email={links.email}
      height='min(100svh, 980px)'
      style={{ filter: theme.footerHue ? `hue-rotate(${theme.footerHue}deg)` : undefined }}
    />
  )
}
