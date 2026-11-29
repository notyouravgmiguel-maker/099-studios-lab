import HelixRibbonHero, { type HelixProject } from '@/components/ui/helix-ribbon-hero'
import SiteSections from '@/components/site/SiteSections'
import { THEMES } from '@/components/site/theme'
import { usePageMeta } from '@/lib/seo'

// Hero direction A. Swap the /work/*.svg placeholders for real 3:2 screenshots (720×480 or larger).
// Up to 12 ride the helix; the first 6 land in the closing grid, so Vendl goes first.
const projects: HelixProject[] = [
  { src: '/work/vendl.svg', title: 'Vendl' },
  { src: '/work/project-02.svg', title: 'Project 02' },
  { src: '/work/project-03.svg', title: 'Project 03' },
  { src: '/work/project-04.svg', title: 'Project 04' },
  { src: '/work/project-05.svg', title: 'Project 05' },
  { src: '/work/project-06.svg', title: 'Project 06' },
  { src: '/work/vendl-checkout.svg', title: 'Vendl Checkout' },
  { src: '/work/vendl-dashboard.svg', title: 'Vendl Dashboard' },
  { src: '/work/lab-01.svg', title: 'Lab 01' },
  { src: '/work/lab-02.svg', title: 'Lab 02' },
  { src: '/work/journal.svg', title: 'Journal' },
  { src: '/work/archive.svg', title: 'Archive' }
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
