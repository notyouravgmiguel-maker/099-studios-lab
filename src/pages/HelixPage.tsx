import HelixRibbonHero, { type HelixProject } from '@/components/ui/helix-ribbon-hero'
import SiteSections from '@/components/site/SiteSections'
import { THEMES } from '@/components/site/theme'
import { usePageMeta } from '@/lib/seo'

// Hero direction A. 3:2 screenshots in public/work (1200x800).
// Up to 12 ride the helix; the first 6 are the still grid for reduced motion, so Vendl goes first.
const projects: HelixProject[] = [
  { src: '/work/vendl.webp', title: 'Vendl' },
  { src: '/work/kick-it.webp', title: 'Kick It' },
  { src: '/work/clinicflow.webp', title: 'ClinicFlow' },
  { src: '/work/orbit.webp', title: 'Orbit' },
  { src: '/work/onyx.webp', title: 'Onyx Browser' },
  { src: '/work/wispr.webp', title: 'Wispr' },
  { src: '/work/stockpilot.webp', title: 'StockPilot' },
  { src: '/work/dosedash.webp', title: 'DoseDash' },
  { src: '/work/storedash.webp', title: 'StoreDash' },
  { src: '/work/campus-dining.webp', title: 'Campus Dining' },
  { src: '/work/ekklesia.webp', title: 'Ekklesia' },
  { src: '/work/099-studios-lab.webp', title: '099 Studios Lab' }
]

export default function HelixPage() {
  usePageMeta({
    title: '099 Studios — Oladipo Araniseoluwa (Miguel) | Software & Product Engineer',
    description: 'Product lab of Oladipo Araniseoluwa (Miguel) in Akure, Nigeria — engineering web, mobile, desktop (Rust/Electron/Tauri), SaaS, and Edge-AI systems.',
    path: '/helix'
  })
  return (
    <main style={{ width: '100%' }}>
      <HelixRibbonHero
        greeting='This is'
        name='099 Studios'
        brand={<img src='/brand/logo-light.webp' alt='099 Studios' style={{ height: 22, width: 'auto' }} />}
        // the portrait slot shows the swirl from the middle of the wordmark
        portrait='/brand/logo-light.webp'
        portraitAlt=''
        portraitStyle={{ objectFit: 'cover', objectPosition: '50% 50%' }}
        projects={projects}
        count='( 12 projects )'
        bio="Miguel's product lab in Akure. Founder of 099 Labs and Vendl — designing and shipping web and mobile products."
        links={[
          { label: 'Vendl', href: '#vendl' },
          { label: 'Builds', href: '#work' },
          { label: 'About', href: '#about' },
          { label: 'Contact', href: '#contact' }
        ]}
        cta={{ label: 'Start a project', href: '#contact' }}
      />
      <SiteSections theme={THEMES.helix} />
    </main>
  )
}
