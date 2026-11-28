import ColdEmailCrowdHero from '@/components/ui/cold-email-crowd-hero'
import SiteSections from '@/components/site/SiteSections'
import { THEMES } from '@/components/site/theme'
import { Logo, SwirlMark } from '@/components/site/brand'
import { usePageMeta } from '@/lib/seo'

// Hero direction C: a crowd walks by, a need pops up over someone, 099 sends a build their way and they reply.
// The stories in the bubbles are illustrative; edit DEFAULT_DATA in cold-email-crowd-hero.tsx or pass `data`.
export default function CrowdPage() {
  usePageMeta({
    title: '099 Studios (Crowd) — Hire a Developer in Akure | Oladipo Araniseoluwa',
    description: 'Need a developer in Akure, Nigeria? 099 Studios (Oladipo Araniseoluwa / Miguel) turns ideas into shipped web apps, mobile apps, and SaaS.',
    path: '/crowd'
  })
  return (
    <main style={{ width: '100%' }}>
      <ColdEmailCrowdHero
        brand={<Logo variant='dark' style={{ height: 30, width: 'auto' }} />}
        mark={<SwirlMark variant='light' size={30} />}
        links={[
          { label: 'Vendl', href: '#vendl' },
          { label: 'Builds', href: '#work' },
          { label: 'About', href: '#about' },
          { label: 'Contact', href: '#contact' }
        ]}
        navGhost={{ label: 'Email me', href: 'mailto:hello@099labs.name.ng' }}
        navCta={{ label: 'Start a project', href: '#contact' }}
        kicker='Product lab · Akure'
        headline={{ p1: 'Ideas', mid: 'into', p2: 'real products.' }}
        lead="099 Studios is Miguel's product lab. Someone has a need, I design it, build it and ship it — web apps, mobile apps and landing pages — then keep making it better. Vendl started here."
        primary={{ label: 'Start a project', href: '#contact' }}
        secondary={{ label: 'See Vendl', href: '#vendl' }}
      />
      <SiteSections theme={THEMES.crowd} />
    </main>
  )
}
