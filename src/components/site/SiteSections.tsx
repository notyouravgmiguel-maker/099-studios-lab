import { useEffect } from 'react'
import { useSiteContent } from '@/lib/content'
import { AboutSection, BuildsSection, CapabilitiesSection, ContactSection, CtaSection, TestimonialsSection, VendlShowcase } from './sections'
import ChatWidget from './ChatWidget'
import SiteFooter from './SiteFooter'
import { themeStyle, type SiteTheme } from './theme'

/** Everything under a hero: Vendl showcase, builds, about, testimonials, contact, CTA, footer and the assistant. */
export default function SiteSections({ theme }: { theme: SiteTheme }) {
  const content = useSiteContent()

  // Arriving from another page with #vendl, #contact…: the sections render after content loads, so scroll then.
  useEffect(() => {
    if (!content || !window.location.hash) return
    const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    if (el) requestAnimationFrame(() => el.scrollIntoView())
  }, [content])

  if (!content) return <div style={{ minHeight: '100svh', background: theme.bg }} />

  return (
    <div style={themeStyle(theme)}>
      <VendlShowcase vendl={content.vendl} />
      <BuildsSection builds={content.builds} />
      <CapabilitiesSection />
      <AboutSection profile={content.profile} links={content.links} swirl={theme.logo} />
      <TestimonialsSection items={content.testimonials} />
      <ContactSection links={content.links} />
      <CtaSection cta={content.cta} links={content.links} />
      <SiteFooter theme={theme} links={content.links} />
      <ChatWidget botName={content.chat?.botName ?? '099 Assistant'} accent={theme.accent} />
    </div>
  )
}
