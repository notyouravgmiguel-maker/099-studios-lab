import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react'
import { paragraphs, useSiteContent } from '@/lib/content'
import { Logo } from '@/components/site/brand'
import { THEMES, themeStyle } from '@/components/site/theme'
import SiteFooter from '@/components/site/SiteFooter'
import ChatWidget from '@/components/site/ChatWidget'
import { HOME_PATH } from '@/site.config'

/** /builds/:slug — the long write-up for one build, edited from /admin → Builds. */
export default function BuildPage() {
  const { slug } = useParams()
  const content = useSiteContent()
  const theme = THEMES.studio
  const build = content?.builds.find(b => b.slug === slug)
  const others = content?.builds.filter(b => b.slug !== slug).slice(0, 3) ?? []

  useEffect(() => {
    window.scrollTo(0, 0)
    if (build) document.title = `${build.title} — 099 Studios`
    return () => {
      document.title = '099 Studios — Lab'
    }
  }, [build])

  return (
    <div style={themeStyle(theme)} className='min-h-svh'>
      <header className='mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6'>
        <Link to='/' aria-label='099 Studios home'>
          <Logo variant='dark' style={{ height: 30, width: 'auto' }} />
        </Link>
        <a href={`${HOME_PATH}#work`} className='inline-flex items-center gap-2 text-sm font-semibold hover:text-[color:var(--s-accent)]'>
          <ArrowLeft className='size-4' /> All builds
        </a>
      </header>

      {!content ? (
        <div className='min-h-[60svh]' />
      ) : !build ? (
        <main className='mx-auto max-w-3xl px-4 py-32 text-center sm:px-6'>
          <h1 className='text-5xl' style={{ fontFamily: 'var(--s-display)' }}>Build not found</h1>
          <p className='mt-4 text-[color:var(--s-muted)]'>It may have been renamed or removed.</p>
          <Link to='/' className='mt-8 inline-block font-semibold text-[color:var(--s-accent)]'>Back to the lab</Link>
        </main>
      ) : (
        <main className='mx-auto max-w-6xl px-4 pb-24 sm:px-6'>
          <div className='pt-10 pb-10 sm:pt-16'>
            <p className='text-xs font-bold tracking-[0.18em] text-[color:var(--s-accent)] uppercase'>
              {build.role} · {build.year}
            </p>
            <h1 className='mt-4 max-w-4xl text-[clamp(48px,8vw,104px)] leading-[0.92] tracking-[-0.03em]' style={{ fontFamily: 'var(--s-display)' }}>
              {build.title}
            </h1>
            <p className='mt-5 max-w-2xl text-[clamp(18px,2vw,24px)] leading-snug text-[color:var(--s-muted)]'>{build.tagline}</p>
            <div className='mt-7 flex flex-wrap gap-3'>
              {build.url && (
                <a href={build.url} target='_blank' rel='noreferrer' className='inline-flex h-12 items-center gap-2 rounded-full bg-[var(--s-accent)] px-6 font-semibold text-[color:var(--s-on-accent)]'>
                  Visit <ArrowUpRight className='size-4' />
                </a>
              )}
              {build.repo && (
                <a href={build.repo} target='_blank' rel='noreferrer' className='inline-flex h-12 items-center gap-2 rounded-full border border-[color:var(--s-line)] bg-[var(--s-card)] px-6 font-semibold'>
                  <Github className='size-4' /> Code
                </a>
              )}
            </div>
          </div>

          <img src={build.image} alt='' className='aspect-[16/9] w-full rounded-[28px] border border-[color:var(--s-line)] object-cover' />

          <div className='mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_280px]'>
            <article className='max-w-2xl'>
              {paragraphs(build.body).map((p, i) => (
                <p key={i} className={`mb-6 leading-relaxed ${i === 0 ? 'text-[21px]' : 'text-[17px] text-[color:var(--s-muted)]'}`}>
                  {p}
                </p>
              ))}
            </article>
            <aside className='h-fit rounded-3xl border border-[color:var(--s-line)] bg-[var(--s-card)] p-6'>
              <dl className='grid gap-4 text-sm'>
                <div>
                  <dt className='font-semibold text-[color:var(--s-muted)]'>Role</dt>
                  <dd className='mt-1 font-semibold'>{build.role}</dd>
                </div>
                <div>
                  <dt className='font-semibold text-[color:var(--s-muted)]'>Year</dt>
                  <dd className='mt-1 font-semibold'>{build.year}</dd>
                </div>
                <div>
                  <dt className='font-semibold text-[color:var(--s-muted)]'>Stack</dt>
                  <dd className='mt-2 flex flex-wrap gap-1.5'>
                    {build.stack.map(s => (
                      <span key={s} className='rounded-full border border-[color:var(--s-line)] px-2.5 py-0.5 text-xs font-semibold'>{s}</span>
                    ))}
                  </dd>
                </div>
              </dl>
              <a href={`${HOME_PATH}#contact`} className='mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--s-fg)] text-sm font-semibold text-[color:var(--s-bg)]'>
                Build something like this
              </a>
            </aside>
          </div>

          {others.length > 0 && (
            <section className='mt-24'>
              <h2 className='mb-6 text-3xl' style={{ fontFamily: 'var(--s-display)' }}>More builds</h2>
              <div className='grid gap-5 sm:grid-cols-3'>
                {others.map(b => (
                  <Link key={b.slug} to={`/builds/${b.slug}`} className='group overflow-hidden rounded-3xl border border-[color:var(--s-line)] bg-[var(--s-card)]'>
                    <img src={b.image} alt={`${b.title} — ${b.tagline}`} className='aspect-[3/2] w-full object-cover transition group-hover:scale-[1.03]' />
                    <div className='p-4'>
                      <p className='font-semibold'>{b.title}</p>
                      <p className='text-sm text-[color:var(--s-muted)]'>{b.tagline}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {content && <SiteFooter theme={theme} links={content.links} base={HOME_PATH} />}
      <ChatWidget botName={content?.chat?.botName ?? '099 Assistant'} accent={theme.accent} />
    </div>
  )
}
