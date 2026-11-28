import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, Cpu, Database, Github, Layers, Linkedin, Loader2, Mail, ShieldCheck, Smartphone, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { postJson, ApiError } from '@/lib/api'
import { resolveHref, type SiteContent } from '@/lib/content'
import { SwirlMark } from './brand'

/* ---------------------------------------------------------------- shared */

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' className={className} aria-hidden='true'>
      <path d='M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.36 9.36 0 0 1 2.76 6.67c0 5.2-4.24 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.79.72.7 5.8.7 12.06c0 2 .52 3.95 1.52 5.67L.6 23.6l6.01-1.58a11.33 11.33 0 0 0 5.43 1.38h.01c6.25 0 11.34-5.09 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02' />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' className={className} aria-hidden='true'>
      <path d='M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z' />
    </svg>
  )
}

export function socialLinks(links: SiteContent['links']) {
  return [
    { id: 'whatsapp', label: 'WhatsApp', href: links.whatsapp, icon: WhatsAppIcon },
    { id: 'email', label: 'Email', href: links.email ? 'mailto:' + links.email : '', icon: Mail },
    { id: 'github', label: 'GitHub', href: links.github, icon: Github },
    { id: 'x', label: 'X', href: links.x, icon: XIcon },
    { id: 'linkedin', label: 'LinkedIn', href: links.linkedin, icon: Linkedin }
  ].filter(l => l.href)
}

function SocialButtons({ links, size = 'lg' }: { links: SiteContent['links']; size?: 'lg' | 'sm' }) {
  return (
    <div className='flex flex-wrap gap-2.5'>
      {socialLinks(links).map(({ id, label, href, icon: Icon }) => (
        <a
          key={id}
          href={href}
          target={id === 'email' ? undefined : '_blank'}
          rel='noreferrer'
          className={`inline-flex items-center gap-2 rounded-full border border-[color:var(--s-line)] bg-[var(--s-card)] font-semibold transition hover:-translate-y-0.5 hover:border-[color:var(--s-accent)] hover:text-[color:var(--s-accent)] ${size === 'lg' ? 'h-12 px-5 text-[15px]' : 'h-10 px-4 text-sm'}`}
        >
          <Icon className='size-[18px]' />
          {label}
        </a>
      ))}
    </div>
  )
}

function Heading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className='mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between'>
      <div>
        <p className='mb-3 text-xs font-bold tracking-[0.18em] text-[color:var(--s-accent)] uppercase'>{eyebrow}</p>
        <h2 className='text-[clamp(40px,6vw,76px)] leading-[0.95] tracking-[-0.02em]' style={{ fontFamily: 'var(--s-display)' }}>
          {title}
        </h2>
      </div>
      {children && <div className='max-w-md text-[15px] leading-relaxed text-[color:var(--s-muted)]'>{children}</div>}
    </div>
  )
}

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6'

/* --------------------------------------------------------------- Vendl */

export function VendlShowcase({ vendl }: { vendl: SiteContent['vendl'] }) {
  return (
    <section id='vendl' className='py-20 sm:py-28'>
      <div className={wrap}>
        <div className='relative overflow-hidden rounded-[32px] bg-[var(--s-panel)] px-5 py-12 text-[color:var(--s-panel-fg)] sm:px-10 sm:py-16 lg:px-14'>
          <div className='pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-3xl' aria-hidden='true' />
          <div className='relative flex flex-wrap items-center gap-3'>
            <span className='rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-[0.14em] uppercase'>{vendl.status}</span>
            <span className='text-xs font-semibold tracking-[0.14em] uppercase opacity-70'>by 099 Labs</span>
          </div>
          <h2 className='relative mt-6 text-[clamp(84px,17vw,220px)] leading-[0.82] tracking-[-0.04em]' style={{ fontFamily: 'var(--s-display)' }}>
            {vendl.name}
          </h2>

          <div className='relative mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center'>
            <div>
              <p className='text-[clamp(24px,3vw,34px)] leading-tight font-semibold tracking-[-0.01em]'>{vendl.tagline}</p>
              <p className='mt-5 max-w-xl text-[16px] leading-relaxed opacity-80'>{vendl.description}</p>
              <div className='mt-8 flex flex-wrap gap-3'>
                {vendl.url && (
                  <a href={vendl.url} target='_blank' rel='noreferrer' className='inline-flex h-12 items-center gap-2 rounded-full bg-[var(--s-panel-fg)] px-6 font-semibold text-[color:var(--s-panel)] transition hover:-translate-y-0.5'>
                    Visit {vendl.name} <ArrowUpRight className='size-4' />
                  </a>
                )}
                <a href='#contact' className='inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-6 font-semibold transition hover:bg-white/10'>
                  Ask about {vendl.name} <ArrowRight className='size-4' />
                </a>
              </div>
            </div>
            {/* the product, in a browser frame */}
            <div className='rotate-[1.5deg] rounded-2xl bg-white/10 p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/20 transition-transform duration-500 hover:rotate-0'>
              <div className='flex items-center gap-1.5 px-2 pb-2'>
                <i className='size-2.5 rounded-full bg-white/40' />
                <i className='size-2.5 rounded-full bg-white/30' />
                <i className='size-2.5 rounded-full bg-white/20' />
                <span className='ml-3 truncate rounded-full bg-black/20 px-3 py-0.5 text-[11px] opacity-80'>{vendl.url ? vendl.url.replace(/^https?:\/\//, '') : 'vendl.app'}</span>
              </div>
              <img src={vendl.image} alt={`${vendl.name} screenshot`} className='aspect-[3/2] w-full rounded-xl object-cover' loading='lazy' />
            </div>
          </div>

          <div className='relative mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {vendl.features.map((f, i) => (
              <div key={i} className='rounded-2xl bg-white/[0.08] p-5 ring-1 ring-white/10'>
                <span className='text-xs font-bold opacity-60'>{String(i + 1).padStart(2, '0')}</span>
                <h3 className='mt-3 text-lg font-semibold'>{f.title}</h3>
                <p className='mt-1.5 text-sm leading-relaxed opacity-75'>{f.text}</p>
              </div>
            ))}
          </div>

          <dl className='relative mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-8'>
            {vendl.stats.map((s, i) => (
              <div key={i}>
                <dt className='sr-only'>{s.label}</dt>
                <dd className='text-[clamp(32px,5vw,56px)] leading-none' style={{ fontFamily: 'var(--s-display)' }}>{s.value}</dd>
                <dd className='mt-2 text-xs font-semibold tracking-[0.1em] uppercase opacity-70'>{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- builds */

export function BuildsSection({ builds }: { builds: SiteContent['builds'] }) {
  if (!builds.length) return null
  return (
    <section id='work' className='py-20 sm:py-28'>
      <div className={wrap}>
        <Heading eyebrow='Builds' title='Other things I have made'>
          Products, client work and experiments. Open one for the full story.
        </Heading>
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {builds.map(b => (
            <Link key={b.slug} to={`/builds/${b.slug}`} className='group flex flex-col overflow-hidden rounded-3xl border border-[color:var(--s-line)] bg-[var(--s-card)] transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)]'>
              <div className='aspect-[3/2] overflow-hidden'>
                <img src={b.image} alt={`${b.title} — ${b.tagline}`} className='size-full object-cover transition duration-500 group-hover:scale-[1.04]' loading='lazy' />
              </div>
              <div className='flex flex-1 flex-col p-5'>
                <div className='flex items-center justify-between text-xs font-semibold text-[color:var(--s-muted)]'>
                  <span>{b.role}</span>
                  <span>{b.year}</span>
                </div>
                <h3 className='mt-2 text-xl font-semibold tracking-[-0.01em]'>{b.title}</h3>
                <p className='mt-1 text-[15px] leading-snug text-[color:var(--s-muted)]'>{b.tagline}</p>
                <div className='mt-4 flex flex-wrap gap-1.5'>
                  {b.stack.map(s => (
                    <span key={s} className='rounded-full border border-[color:var(--s-line)] px-2.5 py-0.5 text-xs font-semibold'>{s}</span>
                  ))}
                </div>
                <span className='mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-[color:var(--s-accent)]'>
                  Read the story <ArrowRight className='size-4 transition group-hover:translate-x-1' />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------- capabilities */

const FOCUS_DOMAINS = [
  { id: 'all', label: 'All Disciplines' },
  { id: 'fullstack', label: 'Full-Stack Product Engineering' },
  { id: 'saas', label: 'Multi-Tenant SaaS' },
  { id: 'fintech', label: 'Fintech / VTU' },
  { id: 'edge-ai', label: 'Desktop & Edge-AI Systems' },
  { id: 'mobile', label: 'Mobile Apps' },
  { id: 'writing', label: 'Creative Writing' }
] as const

type DomainId = (typeof FOCUS_DOMAINS)[number]['id']

const STACK_PILLARS: {
  num: string
  title: string
  subtitle: string
  icon: typeof Layers
  domains: DomainId[]
  span?: string
  items: { name: string; detail?: string }[]
}[] = [
  {
    num: '01',
    title: 'Frontend & UI',
    subtitle: 'Motion-driven interfaces & zero-dependency CSP-safe clients',
    icon: Layers,
    domains: ['fullstack', 'saas', 'fintech', 'edge-ai'],
    span: 'lg:col-span-7',
    items: [
      { name: 'React 19' },
      { name: 'TypeScript' },
      { name: 'Vite' },
      { name: 'Tailwind CSS v4' },
      { name: 'Motion', detail: 'motion' },
      { name: 'Three.js' },
      { name: 'Vanilla JS', detail: 'zero-dependency CSP-compliant modules' },
      { name: 'HTML5 / CSS3 / SCSS' },
      { name: 'Bootstrap' }
    ]
  },
  {
    num: '02',
    title: 'Backend & Databases',
    subtitle: 'Isolated multi-tenant architectures & transactional APIs',
    icon: Database,
    domains: ['fullstack', 'saas', 'fintech'],
    span: 'lg:col-span-5',
    items: [
      { name: 'PHP 8+' },
      { name: 'MySQL / MariaDB', detail: 'multi-DB per-tenant isolation' },
      { name: 'Node.js / Express' },
      { name: 'SQLite', detail: 'better-sqlite3' },
      { name: 'Python', detail: 'OOP, Tkinter' }
    ]
  },
  {
    num: '03',
    title: 'Mobile',
    subtitle: 'Cross-platform native experiences with hardware integration',
    icon: Smartphone,
    domains: ['fullstack', 'mobile', 'fintech'],
    span: 'lg:col-span-4',
    items: [
      { name: 'React Native + Expo' },
      { name: 'expo-router' },
      { name: 'Biometrics' },
      { name: 'Audio' },
      { name: 'Notifications' },
      { name: 'Secure Storage' }
    ]
  },
  {
    num: '04',
    title: 'Desktop, Systems & Edge AI',
    subtitle: 'Local-first native apps, custom browser cores & offline inference',
    icon: Cpu,
    domains: ['edge-ai', 'fullstack'],
    span: 'lg:col-span-4',
    items: [
      { name: 'Electron 33', detail: 'BaseWindow + WebContentsView' },
      { name: 'Tauri v2' },
      { name: 'Rust', detail: 'crates/onyx-core, whisper.cpp, rustfft, cpal, phi-3-mini' },
      { name: 'ONNX Runtime Web' }
    ]
  },
  {
    num: '05',
    title: 'Security & Mobile Modding',
    subtitle: 'Hardened web transactions & low-level Android tooling',
    icon: ShieldCheck,
    domains: ['fintech', 'saas', 'mobile', 'edge-ai'],
    span: 'lg:col-span-4',
    items: [
      { name: 'Android ROM / Kernel Modding', detail: 'ADB, Bash, Magisk' },
      { name: 'PHP / MySQL Hardening', detail: 'CSP, CSRF, parameterized queries, idempotency tokens' }
    ]
  }
]

export function CapabilitiesSection() {
  const [activeDomain, setActiveDomain] = useState<DomainId>('all')

  return (
    <section id='stack' className='py-20 sm:py-28'>
      <div className={wrap}>
        <Heading eyebrow='Capabilities & Stack' title='What I engineer'>
          From zero-dependency fintech frontends and multi-tenant SaaS backends to Rust desktop apps, offline edge AI, and creative world-building.
        </Heading>

        {/* Interactive Focus Area Pills */}
        <div className='mb-10 flex flex-wrap gap-2'>
          {FOCUS_DOMAINS.map(d => {
            const isActive = activeDomain === d.id
            return (
              <button
                key={d.id}
                type='button'
                onClick={() => setActiveDomain(d.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition sm:text-sm ${
                  isActive
                    ? 'border-[color:var(--s-accent)] bg-[var(--s-accent)] text-[color:var(--s-on-accent)] shadow-sm'
                    : 'border-[color:var(--s-line)] bg-[var(--s-card)] text-[color:var(--s-fg)] hover:border-[color:var(--s-accent)]'
                }`}
              >
                {d.id === 'writing' && <Sparkles className='size-3.5' />}
                {d.label}
              </button>
            )
          })}
        </div>

        {/* Creative Writing spotlight banner when selected */}
        {activeDomain === 'writing' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className='mb-6 rounded-3xl border border-[color:var(--s-accent)] bg-[var(--s-card)] p-6 sm:p-8'
          >
            <p className='text-xs font-bold tracking-[0.16em] text-[color:var(--s-accent)] uppercase'>Narrative & World-Building</p>
            <h3 className='mt-2 text-2xl font-semibold tracking-[-0.01em]'>Systems thinking in story form</h3>
            <p className='mt-2 max-w-3xl text-[15px] leading-relaxed text-[color:var(--s-muted)]'>
              Beyond software, I write comic scripts, character bibles, and near-future Lagos sci-fi thrillers — including{' '}
              <strong className='text-[color:var(--s-fg)]'>Apex Protocol</strong>,{' '}
              <strong className='text-[color:var(--s-fg)]'>The Hierarchy</strong>,{' '}
              <strong className='text-[color:var(--s-fg)]'>Rerouted</strong>, and{' '}
              <strong className='text-[color:var(--s-fg)]'>System Override</strong>.
            </p>
          </motion.div>
        )}

        {/* Bento Grid */}
        <div className='grid gap-4 lg:grid-cols-12'>
          {STACK_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon
            const matches = activeDomain === 'all' || pillar.domains.includes(activeDomain)
            return (
              <motion.div
                key={pillar.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 transition duration-300 sm:p-7 ${pillar.span ?? 'lg:col-span-6'} ${
                  matches
                    ? 'border-[color:var(--s-line)] bg-[var(--s-card)] opacity-100 hover:-translate-y-0.5 hover:border-[color:var(--s-accent)] hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.3)]'
                    : 'border-[color:var(--s-line)] bg-[var(--s-card)] opacity-40'
                }`}
              >
                <div>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='inline-flex size-10 items-center justify-center rounded-2xl border border-[color:var(--s-line)] bg-[var(--s-bg)] text-[color:var(--s-accent)] transition group-hover:scale-105'>
                      <Icon className='size-5' />
                    </span>
                    <span className='font-mono text-xs font-bold tracking-[0.14em] text-[color:var(--s-muted)]'>
                      {pillar.num}
                    </span>
                  </div>

                  <h3 className='mt-5 text-xl font-semibold tracking-[-0.01em] sm:text-2xl'>{pillar.title}</h3>
                  <p className='mt-1.5 text-sm leading-relaxed text-[color:var(--s-muted)]'>{pillar.subtitle}</p>
                </div>

                <div className='mt-6 flex flex-wrap gap-2'>
                  {pillar.items.map(item => (
                    <span
                      key={item.name}
                      className='inline-flex items-baseline gap-1.5 rounded-full border border-[color:var(--s-line)] bg-[var(--s-bg)] px-3 py-1.5 text-xs font-semibold transition group-hover:border-[color:var(--s-line)]'
                    >
                      <span>{item.name}</span>
                      {item.detail && (
                        <span className='font-normal text-[color:var(--s-muted)]'>· {item.detail}</span>
                      )}
                    </span>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- about */

export function AboutSection({ profile, links, swirl }: { profile: SiteContent['profile']; links: SiteContent['links']; swirl: 'dark' | 'light' }) {
  const [first, ...rest] = profile.lines
  return (
    <section id='about' className='py-20 sm:py-28'>
      <div className={`${wrap} grid gap-12 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center`}>
        <div className='grid size-40 place-items-center rounded-[40px] border border-[color:var(--s-line)] bg-[var(--s-card)] sm:size-52'>
          <SwirlMark variant={swirl === 'light' ? 'light' : 'dark'} size={112} />
        </div>
        <div>
          <p className='mb-4 text-xs font-bold tracking-[0.18em] text-[color:var(--s-accent)] uppercase'>About · {profile.location}</p>
          <p className='text-[clamp(30px,4.4vw,54px)] leading-[1.05] tracking-[-0.02em]' style={{ fontFamily: 'var(--s-display)' }}>{first}</p>
          {rest.map((line, i) => (
            <p key={i} className='mt-3 max-w-2xl text-[clamp(17px,1.6vw,21px)] leading-relaxed text-[color:var(--s-muted)]'>{line}</p>
          ))}
          <div className='mt-8'>
            <SocialButtons links={links} />
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------- testimonials */

export function TestimonialsSection({ items }: { items: SiteContent['testimonials'] }) {
  const list = items.filter(t => t.published)
  if (!list.length) return null
  return (
    <section id='testimonials' className='py-20 sm:py-28'>
      <div className={wrap}>
        <Heading eyebrow='Kind words' title='From people I have built with' />
        <div className='grid gap-5 md:grid-cols-2'>
          {list.map(t => (
            <figure key={t.id} className='flex flex-col rounded-3xl border border-[color:var(--s-line)] bg-[var(--s-card)] p-7'>
              <span className='text-5xl leading-none text-[color:var(--s-accent)]' style={{ fontFamily: 'Georgia, serif' }} aria-hidden='true'>“</span>
              <blockquote className='mt-2 text-[18px] leading-relaxed'>{t.quote}</blockquote>
              <figcaption className='mt-auto pt-6 text-sm'>
                <b className='font-semibold'>{t.name}</b>
                <span className='text-[color:var(--s-muted)]'> · {[t.role, t.company].filter(Boolean).join(', ')}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- contact */

const TYPES = ['Web App', 'Mobile App', 'Landing Page', 'UI Design'] as const

export function ContactSection({ links }: { links: SiteContent['links'] }) {
  const started = useRef(Date.now())
  const [form, setForm] = useState({ name: '', contact: '', type: '', message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (form.name.trim().length < 2) next.name = 'Tell me your name.'
    if (!form.contact.trim()) next.contact = 'Enter an email or a WhatsApp number.'
    if (!form.type) next.type = 'Pick a project type.'
    if (form.message.trim().length < 10) next.message = 'A sentence or two about the project, please.'
    setErrors(next)
    if (Object.keys(next).length) return
    setState('sending')
    try {
      await postJson('/api/contact.php', { ...form, elapsed: Date.now() - started.current })
      setState('sent')
    } catch (err) {
      const e2 = err as ApiError
      setErrors(e2.fields ?? {})
      setMessage(e2.message)
      setState('error')
    }
  }

  const field =
    'w-full rounded-2xl border border-[color:var(--s-line)] bg-[var(--s-card)] px-4 py-3.5 text-[15px] text-[color:var(--s-fg)] outline-none transition placeholder:text-[color:var(--s-muted)]/70 focus:border-[color:var(--s-accent)] focus:ring-4 focus:ring-[color:var(--s-accent)]/15'
  const err = (k: string) => errors[k] && <p className='mt-1.5 text-sm font-medium text-[#d93025]'>{errors[k]}</p>

  return (
    <section id='contact' className='py-20 sm:py-28'>
      <div className={`${wrap} grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]`}>
        <div>
          <Heading eyebrow='Contact' title='Tell me what you are building' />
          <p className='-mt-6 max-w-md text-[16px] leading-relaxed text-[color:var(--s-muted)]'>
            Four quick fields and it lands straight in my inbox. Prefer to talk? Use any of these:
          </p>
          <div className='mt-6'>
            <SocialButtons links={links} size='sm' />
          </div>
        </div>

        {state === 'sent' ? (
          <div className='flex flex-col items-start justify-center rounded-3xl border border-[color:var(--s-line)] bg-[var(--s-card)] p-8'>
            <span className='grid size-14 place-items-center rounded-full bg-[var(--s-accent)] text-[color:var(--s-on-accent)]'>
              <Check className='size-7' />
            </span>
            <h3 className='mt-5 text-2xl font-semibold'>Got it, thank you.</h3>
            <p className='mt-2 text-[color:var(--s-muted)]'>I'll get back to you within a day, usually sooner.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className='grid gap-4 rounded-3xl border border-[color:var(--s-line)] bg-[var(--s-card)]/60 p-5 sm:p-7'>
            {/* honeypot: people never see it, bots fill it in */}
            <div aria-hidden='true' style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
              <label>
                Website <input tabIndex={-1} autoComplete='off' value={form.website} onChange={set('website')} />
              </label>
            </div>
            <div className='grid gap-4 sm:grid-cols-2'>
              <label className='block'>
                <span className='mb-1.5 block text-sm font-semibold'>Name</span>
                <input className={field} value={form.name} onChange={set('name')} autoComplete='name' placeholder='Your name' />
                {err('name')}
              </label>
              <label className='block'>
                <span className='mb-1.5 block text-sm font-semibold'>Email or WhatsApp</span>
                <input className={field} value={form.contact} onChange={set('contact')} autoComplete='email' placeholder='you@company.com or +234…' />
                {err('contact')}
              </label>
            </div>
            <fieldset>
              <legend className='mb-1.5 text-sm font-semibold'>Project type</legend>
              <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
                {TYPES.map(t => (
                  <button
                    key={t}
                    type='button'
                    aria-pressed={form.type === t}
                    onClick={() => setForm(f => ({ ...f, type: t }))}
                    className={`h-11 rounded-2xl border text-sm font-semibold transition ${form.type === t ? 'border-transparent bg-[var(--s-accent)] text-[color:var(--s-on-accent)]' : 'border-[color:var(--s-line)] bg-[var(--s-card)] hover:border-[color:var(--s-accent)]'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {err('type')}
            </fieldset>
            <label className='block'>
              <span className='mb-1.5 block text-sm font-semibold'>Brief message</span>
              <textarea className={`${field} min-h-36 resize-y`} value={form.message} onChange={set('message')} placeholder="Tell me what you're building" />
              {err('message')}
            </label>
            {state === 'error' && <p className='text-sm font-medium text-[#d93025]'>{message}</p>}
            <button type='submit' disabled={state === 'sending'} className='inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[var(--s-accent)] px-7 text-[15px] font-semibold text-[color:var(--s-on-accent)] transition hover:-translate-y-0.5 disabled:opacity-60 sm:justify-self-start'>
              {state === 'sending' ? <Loader2 className='size-4 animate-spin' /> : null}
              {state === 'sending' ? 'Sending…' : 'Send inquiry'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- CTA */

export function CtaSection({ cta, links }: { cta: SiteContent['cta']; links: SiteContent['links'] }) {
  return (
    <section className='pb-20 sm:pb-28'>
      <div className={wrap}>
        <div className='flex flex-col items-start gap-8 rounded-[32px] bg-[var(--s-accent)] px-6 py-12 text-[color:var(--s-on-accent)] sm:px-12 md:flex-row md:items-center md:justify-between'>
          <div className='max-w-2xl'>
            <h2 className='text-[clamp(34px,4.6vw,60px)] leading-[0.98] tracking-[-0.02em]' style={{ fontFamily: 'var(--s-display)' }}>{cta.title}</h2>
            <p className='mt-4 text-[17px] opacity-85'>{cta.text}</p>
          </div>
          <div className='flex shrink-0 flex-wrap gap-3'>
            <a href={resolveHref(cta.primaryHref, links)} className='inline-flex h-13 items-center gap-2 rounded-full bg-[var(--s-on-accent)] px-6 font-semibold text-[color:var(--s-accent)] transition hover:-translate-y-0.5'>
              {cta.primaryLabel} <ArrowRight className='size-4' />
            </a>
            {cta.secondaryLabel && (
              <a href={resolveHref(cta.secondaryHref, links)} target='_blank' rel='noreferrer' className='inline-flex h-13 items-center gap-2 rounded-full border border-current/40 px-6 font-semibold transition hover:bg-white/10'>
                {cta.secondaryLabel}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
