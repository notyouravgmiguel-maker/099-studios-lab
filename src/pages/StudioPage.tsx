import { useEffect } from 'react'
import Brusha from '@/components/ui/brusha-illustration-studio-hero'
import SiteSections from '@/components/site/SiteSections'
import { THEMES } from '@/components/site/theme'
import { LOGO_LETTER_EDGES } from '@/components/site/brand'
import { usePageMeta } from '@/lib/seo'

// Hero direction B. The intro draws the real 099 Studios wordmark glyph by glyph.
// The figure on the stone is left out until there's character art: pass girl={{ src, hoverSrc, alt, width, height }}.
export default function StudioPage() {
  usePageMeta({
    title: '099 Studios (Studio) — Oladipo Araniseoluwa | Software & Product Engineer',
    description: '099 Studios by Miguel (Oladipo Araniseoluwa) in Akure, Nigeria — engineering web, mobile, desktop, SaaS, and edge-AI products like Vendl, Onyx, and Wispr.',
    path: '/studio'
  })
  useEffect(() => {
    const prev = document.body.style.background
    document.body.style.background = '#f8f6f1'
    return () => {
      document.body.style.background = prev
    }
  }, [])
  return (
    <main style={{ width: '100%', background: '#f8f6f1', color: '#121212' }}>
      <Brusha
        brand='099 Studios'
        logo={{ src: '/brand/logo-dark.webp', alt: '099 Studios', width: 2000, height: 560, letterEdges: LOGO_LETTER_EDGES }}
        navLinks={[
          { label: 'Vendl', href: '#vendl' },
          { label: 'Builds', href: '#work' },
          { label: 'About', href: '#about' },
          { label: 'Contact', href: '#contact' }
        ]}
        copy={{
          headline: ['We build', 'digital products'],
          description: [
            "099 Studios is Miguel's product lab in Akure — designing and building apps, platforms",
            'and brands from first sketch to shipped code. Our own flagship is Vendl,',
            'and this is where the rest of the work lives.'
          ],
          navCta: { label: 'Get in touch', href: '#contact' },
          primaryCta: { label: 'See Vendl', href: '#vendl' },
          secondaryCta: { label: 'Browse the builds', href: '#work' }
        }}
      />
      <SiteSections theme={THEMES.studio} />
    </main>
  )
}
