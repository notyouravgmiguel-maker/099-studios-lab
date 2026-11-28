import { useEffect, useState } from 'react'

export type Build = {
  slug: string
  title: string
  tagline: string
  year: string
  role: string
  stack: string[]
  image: string
  url: string
  repo: string
  featured: boolean
  /** Long write-up; blank lines start new paragraphs. */
  body: string
}

export type Testimonial = {
  id: string
  quote: string
  name: string
  role: string
  company: string
  published: boolean
}

export type LandingPageMode = 'picker' | 'random' | 'helix' | 'studio' | 'crowd'

export type SiteContent = {
  landingPage?: LandingPageMode
  profile: { name: string; legalName: string; location: string; lines: string[] }
  links: { whatsapp: string; email: string; github: string; x: string; linkedin: string }
  vendl: {
    name: string
    status: string
    tagline: string
    description: string
    url: string
    image: string
    features: { title: string; text: string }[]
    stats: { value: string; label: string }[]
  }
  builds: Build[]
  testimonials: Testimonial[]
  cta: { title: string; text: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string }
  /** Added by content.php; absent when only the static defaults load. */
  chat?: { enabled: boolean; botName: string }
}

let cache: Promise<SiteContent> | null = null

/** Live content from the PHP API, falling back to the shipped defaults when PHP isn't available. */
export function loadContent(force = false): Promise<SiteContent> {
  if (!cache || force) {
    cache = fetch('/api/content.php')
      .then(r => {
        if (!r.ok) throw new Error(String(r.status))
        return r.json() as Promise<SiteContent>
      })
      .catch(() => fetch('/api/defaults.json').then(r => r.json() as Promise<SiteContent>))
  }
  return cache
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent | null>(null)
  useEffect(() => {
    let live = true
    loadContent().then(c => live && setContent(c))
    return () => {
      live = false
    }
  }, [])
  return content
}

/** The CTA's "whatsapp" / "email" shortcuts resolve to the saved links. */
export function resolveHref(href: string, links: SiteContent['links']) {
  if (href === 'whatsapp') return links.whatsapp
  if (href === 'email') return 'mailto:' + links.email
  return href
}

export function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean)
}
