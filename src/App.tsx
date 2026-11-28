import { lazy, Suspense, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import HelixPage from '@/pages/HelixPage'
import StudioPage from '@/pages/StudioPage'
import CrowdPage from '@/pages/CrowdPage'
import BuildPage from '@/pages/BuildPage'
import { Logo } from '@/components/site/brand'
import { useSiteContent } from '@/lib/content'
import { usePageMeta } from '@/lib/seo'

// the admin is its own chunk, so visitors never download it
const AdminPage = lazy(() => import('@/pages/AdminPage'))

// Three hero directions, each a full landing page, so they can be compared and picked.
function Picker() {
  const options = [
    { to: '/helix', label: 'Helix ribbon', note: 'Scroll-driven ribbon of projects', bg: '#f2140c', fg: '#f7f3ee' },
    { to: '/studio', label: 'Illustrated meadow', note: 'Hand-drawn studio scene', bg: '#f8f6f1', fg: '#121212' },
    { to: '/crowd', label: 'Crowd', note: 'Needs in, products out', bg: '#e6f1eb', fg: '#1f4d3a' }
  ]
  return (
    <main className='flex min-h-svh flex-col items-center justify-center gap-10 bg-[#0d0d0d] px-4 py-16 text-[#f7f3ee]'>
      <Logo variant='light' style={{ width: 'min(420px, 80vw)' }} />
      <p className='text-sm tracking-widest uppercase opacity-70'>Pick a landing page</p>
      <div className='grid w-full max-w-3xl gap-4 sm:grid-cols-3'>
        {options.map(o => (
          <Link key={o.to} to={o.to} className='rounded-3xl p-6 transition hover:-translate-y-1' style={{ background: o.bg, color: o.fg }}>
            <p className='text-lg font-semibold'>{o.label}</p>
            <p className='mt-1 text-sm opacity-75'>{o.note}</p>
          </Link>
        ))}
      </div>
      <Link to='/admin' className='text-sm opacity-50 hover:opacity-90'>Admin</Link>
    </main>
  )
}

const HERO_PAGES = [HelixPage, StudioPage, CrowdPage]

function RootLanding() {
  const content = useSiteContent()
  const [randomIdx] = useState(() => Math.floor(Math.random() * HERO_PAGES.length))

  if (!content) return <div className='min-h-svh bg-[#0d0d0d]' />

  switch (content.landingPage) {
    case 'helix':
      return <HelixPage />
    case 'studio':
      return <StudioPage />
    case 'crowd':
      return <CrowdPage />
    case 'random': {
      const Page = HERO_PAGES[randomIdx]
      return <Page />
    }
    case 'picker':
    default:
      return <Picker />
  }
}

function NotFoundPage() {
  usePageMeta({
    title: '404 — Page Not Found | 099 Studios',
    description: 'The page you requested could not be found on 099 Studios.',
    path: window.location.pathname,
    noindex: true
  })
  return (
    <main className='flex min-h-svh flex-col items-center justify-center gap-6 bg-[#0d0d0d] px-4 text-center text-[#f7f3ee]'>
      <Logo variant='light' style={{ width: 'min(260px, 60vw)' }} />
      <p className='font-mono text-xs tracking-[0.2em] uppercase opacity-60'>404 — Not Found</p>
      <h1 className='text-3xl font-bold sm:text-5xl'>This page does not exist.</h1>
      <Link to='/' className='rounded-full bg-[#f2140c] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90'>
        Back to 099 Studios
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path='/' element={<RootLanding />} />
      <Route path='/helix' element={<HelixPage />} />
      <Route path='/studio' element={<StudioPage />} />
      <Route path='/crowd' element={<CrowdPage />} />
      <Route path='/builds/:slug' element={<BuildPage />} />
      <Route
        path='/admin'
        element={
          <Suspense fallback={<div className='min-h-svh bg-[#141217]' />}>
            <AdminPage />
          </Suspense>
        }
      />
      <Route path='*' element={<NotFoundPage />} />
    </Routes>
  )
}
