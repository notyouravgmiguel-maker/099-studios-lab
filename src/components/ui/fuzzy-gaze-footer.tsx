"use client"

import { useEffect, useId, useRef, useState, type CSSProperties } from "react"

/**
 * FuzzyGazeFooter
 *
 * A full-screen footer with one huge fuzzy creature rising from the bottom edge. Its
 * heavy-lidded eyes follow the cursor, blink, and wander when nobody is moving. Two link
 * columns sit on each side of a wordmark that dissolves into mist when you hover it and
 * then re-forms; a fat email line sits on the creature's belly.
 *
 * Local changes: `wordmarkImage` puts a logo where the script word was, and the embedded
 * font subsets were swapped for Anton / Inter Tight, which the site already loads.
 */

export interface FooterLink {
  label: string
  href: string
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

/** One closed eye in the picture: centre and radius as fractions of the picture (x and r of its width, y of its height). */
export interface FooterEye {
  x: number
  y: number
  r: number
}

export interface FuzzyGazeFooterProps {
  /** Word at the top centre (used as the accessible name when an image is given). Hover or focus turns it to mist. */
  wordmark?: string
  /** An image (logo) shown instead of the word. */
  wordmarkImage?: string
  wordmarkHref?: string
  /** Link columns. The first half sits left of the wordmark, the rest right of it. */
  columns?: FooterColumn[]
  /** Shown in capitals on the creature and used for the mailto link. */
  email?: string
  /** The creature, eyes shut, 3:2, on a flat background that matches `background`. */
  image?: string
  /** A smaller copy of the same picture for narrow screens. */
  imageSmall?: string
  /** Where the shut eyes are in the picture. */
  eyes?: FooterEye[]
  /** Where the top of the creature's head is in the picture, as a fraction of its height. */
  crown?: number
  /** Footer colour. Must match the picture's own background. */
  background?: string
  /** Minimum height of the footer. A definite length. */
  height?: string
  className?: string
  style?: CSSProperties
}

const IMG_BASE = "https://kedhar-components.pages.dev/fuzzy-gaze-footer/"

const DEFAULT_COLUMNS: FooterColumn[] = [
  { title: "Wander", links: [{ label: "Projects", href: "#" }, { label: "Studio", href: "#" }] },
  { title: "Reach out", links: [{ label: "Say hi", href: "#" }, { label: "Start a brief", href: "#" }] },
]

const DEFAULT_EYES: FooterEye[] = [
  { x: 0.4349, y: 0.5107, r: 0.0456 },
  { x: 0.5641, y: 0.5107, r: 0.0456 },
]

/** The picture is 3:2; eye boxes are placed against it. */
const ASPECT = 1.5

// #region gaze
const GAZE = {
  reach: (52 * Math.PI) / 180,
  travel: 0.86,
  falloff: 1.4,
  pupil: 0.47,
  lift: 0.1,
  lid: 0.47,
  lidOpen: 0.09,
  lidDroop: 0.01,
  ease: 0.11,
}

function gazeFor(dx: number, dy: number, d: number) {
  const dist = Math.hypot(dx, dy)
  if (dist < 0.001 || d <= 0) return { x: 0, y: 0 }
  const m = 1 - Math.exp(-dist / (GAZE.falloff * d))
  return { x: (dx / dist) * m, y: (dy / dist) * m }
}

function pupilPose(gx: number, gy: number) {
  const length = Math.hypot(gx, gy)
  const full = (GAZE.travel * 50) / GAZE.pupil
  const reach = length < 0.0001 ? 0 : (full * Math.sin(Math.min(1, length) * GAZE.reach)) / length
  const x = gx * reach
  const y = gy * reach * (gy < 0 ? GAZE.lift : 1)
  const turned = Math.min(1, Math.hypot(x, y) / full)
  return { x, y, angle: Math.atan2(y, x), squash: Math.sqrt(1 - turned * turned) }
}

function lidFor(gy: number, blink: number) {
  const open = GAZE.lid - Math.min(1, Math.max(-1, gy)) * (gy > 0 ? GAZE.lidOpen : GAZE.lidDroop)
  return open + (1.04 - open) * Math.min(1, Math.max(0, blink))
}

function blinkAt(t: number) {
  if (t <= 0 || t >= 270) return 0
  if (t < 80) return ease(t / 80)
  if (t < 120) return 1
  return 1 - ease((t - 120) / 150)
}

function ease(t: number) {
  return t * t * (3 - 2 * t)
}

function mistAt(amount: number, fontSize: number) {
  const a = ease(Math.min(1, Math.max(0, amount)))
  const unit = fontSize / 76
  return { push: 24 * a * unit, blur: 4.4 * a * unit, k1: 1.6 * a, k2: 1 - 0.96 * a, opacity: 1 - 0.5 * a }
}

function eyeShift(eyes: { x: number }[]) {
  if (!eyes.length) return 0
  const mid = eyes.reduce((sum, eye) => sum + eye.x, 0) / eyes.length
  return Math.round((0.5 - mid) * 1e5) / 1e5
}

function eyeFloor(eyes: { y: number; r: number }[], crown: number) {
  const low = eyes.reduce((max, eye) => Math.max(max, eye.y + eye.r * 1.5), crown + 0.2)
  return Math.round(low * 1e4) / 1e4
}

const MIST = { rise: 500, hold: 1300, fall: 600 }
// #endregion

const DISPLAY = "Anton,'Arial Black',Impact,sans-serif"

const CSS =
  ".fgf-root{position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;box-sizing:border-box;width:100%;background:var(--fgf-bg);color:#fff;font-family:'Inter Tight',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;font-size:16.5px;font-weight:500;line-height:20px;text-align:left;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}" +
  ".fgf-root *,.fgf-root *::before,.fgf-root *::after{box-sizing:border-box}" +
  ".fgf-in{display:flex;flex-direction:column;min-height:inherit;padding:57px 40px 40px}" +
  ".fgf-defs{position:absolute;width:0;height:0;overflow:hidden}" +
  ".fgf-art,.fgf-gap{--fgf-w:calc(max(100cqw,640px) * 1.006);--fgf-a:calc(var(--fgf-w) / 1.5)}" +
  ".fgf-art{--fgf-top:max(26%,calc(290px - (100cqw - 1024px) * .4));position:absolute;z-index:-1;left:50%;top:max(var(--fgf-top),calc(100% - var(--fgf-a) * (1 - var(--fgf-crown))));height:min(var(--fgf-a),calc((100% - 96px - var(--fgf-top)) / (var(--fgf-chin) - var(--fgf-crown))));aspect-ratio:3 / 2;transform:translate(calc(-50% + var(--fgf-shift) * 100%),calc(var(--fgf-crown) * -100%));pointer-events:none;user-select:none}" +
  ".fgf-img{position:absolute;left:0;top:0;right:0;bottom:0;display:block;width:100%;height:100%;max-width:none;-webkit-mask-image:linear-gradient(to bottom,transparent,#000 9%),linear-gradient(to right,transparent,#000 4%,#000 96%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to bottom,transparent,#000 9%),linear-gradient(to right,transparent,#000 4%,#000 96%,transparent);mask-composite:intersect}" +
  ".fgf-eye{--fgf-lid:47%;position:absolute;aspect-ratio:1;border-radius:50%;overflow:hidden;opacity:0;transition:opacity .35s ease}" +
  ".fgf-art[data-ready] .fgf-eye{opacity:1}" +
  ".fgf-rim{position:absolute;left:-113%;top:0;width:326%;height:326%;border-radius:50%;background:radial-gradient(closest-side,rgba(196,208,255,0) 98.1%,rgba(196,208,255,.5) 98.5%,rgba(170,186,250,.34) 100%);transform:translateY(calc((var(--fgf-lid) - 3%) / 3.26))}" +
  ".fgf-ball{position:absolute;left:0;top:0;right:0;bottom:0;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 46% 38%,#fff 0,#fcfcff 42%,#eceefa 66%,#cfd4f1 86%,#aab2e2 100%);clip-path:circle(160% at 50% calc(var(--fgf-lid) + 160%))}" +
  ".fgf-pupil{position:absolute;left:26.5%;top:26.5%;width:47%;height:47%;border-radius:50%;background:radial-gradient(circle at 50% 42%,#1a1a22 0,#050507 70%);transform:translate(0%,14%)}" +
  ".fgf-shade{position:absolute;left:-110%;top:0;width:320%;height:320%;border-radius:50%;background:radial-gradient(closest-side,rgba(70,86,180,0) 92%,rgba(70,86,180,.1) 95.4%,rgba(60,76,170,.3) 98.6%,rgba(48,62,150,.6) 100%);transform:translateY(calc(var(--fgf-lid) / 3.2))}" +
  ".fgf-top{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:start}" +
  ".fgf-nav{display:flex;grid-row:1}" +
  ".fgf-nav-a{grid-column:1;justify-self:start}" +
  ".fgf-nav-b{grid-column:3;justify-self:end}" +
  ".fgf-col{min-width:clamp(140px,12cqw,172px)}" +
  ".fgf-col:last-child{min-width:0}" +
  ".fgf-head{margin:0 0 27px;font-family:" + DISPLAY + ";font-size:17px;font-weight:400;line-height:22px;letter-spacing:.02em;text-transform:uppercase;color:#fffbea;white-space:nowrap}" +
  ".fgf-list{display:grid;row-gap:26px;margin:0;padding:0;list-style:none}" +
  ".fgf-list li{display:block;margin:0;padding:0}" +
  ".fgf-link{position:relative;display:inline-block;color:rgba(255,255,255,.82);text-decoration:none;white-space:nowrap;outline:none;transition:color .2s ease}" +
  ".fgf-link::after,.fgf-mail::after{content:'';position:absolute;left:0;right:0;bottom:-6px;height:1.5px;border-radius:1px;background:currentColor;transform:scaleX(0);transform-origin:100% 50%;transition:transform .32s cubic-bezier(.2,.7,.2,1)}" +
  ".fgf-link:focus-visible,.fgf-mail:focus-visible{color:#fff}" +
  ".fgf-link:focus-visible::after,.fgf-mail:focus-visible::after{transform:scaleX(1);transform-origin:0 50%}" +
  ".fgf-logo{grid-column:2;grid-row:1;justify-self:center;display:block;margin-top:-16px;padding:0 12px;color:#fff;text-decoration:none;outline:none;border-radius:12px}" +
  ".fgf-logo:focus-visible,.fgf-link:focus-visible,.fgf-mail:focus-visible{outline:2px solid #fff;outline-offset:6px}" +
  ".fgf-word{display:block;font-family:'Brush Script MT','Segoe Script',cursive;font-size:clamp(58px,5.3cqw,76px);font-weight:400;line-height:1;white-space:nowrap}" +
  ".fgf-word img{display:block;height:.92em;width:auto;max-width:none}" +
  ".fgf-gap{flex:1 0 auto;min-height:200px}" +
  ".fgf-mail{position:relative;align-self:center;max-width:100%;font-family:" + DISPLAY + ";font-size:clamp(19px,5.8cqw,30px);font-weight:400;line-height:1;letter-spacing:.02em;text-transform:uppercase;text-decoration:none;white-space:nowrap;color:#fffbea;text-shadow:0 1px 10px rgba(52,66,150,.28)}" +
  ".fgf-mail::after{bottom:-9px;height:2px}" +
  "@media (hover:hover){.fgf-link:hover,.fgf-mail:hover{color:#fff}.fgf-link:hover::after,.fgf-mail:hover::after{transform:scaleX(1);transform-origin:0 50%}}" +
  "@container (max-width:959px){.fgf-top{grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:24px;row-gap:40px}.fgf-logo{grid-column:1 / -1;grid-row:1;margin-top:-14px}.fgf-nav{grid-row:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:24px;justify-self:stretch}.fgf-nav-a{grid-column:1}.fgf-nav-b{grid-column:2}.fgf-col,.fgf-col:last-child{min-width:0}.fgf-gap{min-height:calc(var(--fgf-a) * (1 - var(--fgf-crown)) - 30px)}}" +
  "@container (max-width:599px){.fgf-in{padding:44px 24px 34px}.fgf-top{row-gap:34px}.fgf-nav-a,.fgf-nav-b{grid-column:1 / -1}.fgf-nav-b{grid-row:3}.fgf-head{margin-bottom:19px}.fgf-list{row-gap:18px}.fgf-word{font-size:48px}}" +
  "@media (prefers-reduced-motion:reduce){.fgf-link,.fgf-link::after,.fgf-mail::after,.fgf-eye{transition:none}}"

export default function FuzzyGazeFooter({
  wordmark = "Wooly",
  wordmarkImage,
  wordmarkHref = "#",
  columns = DEFAULT_COLUMNS,
  email = "hello@example.com",
  image = IMG_BASE + "creature.webp",
  imageSmall = IMG_BASE + "creature-960.webp",
  eyes = DEFAULT_EYES,
  crown = 0.161,
  background = "#90acf7",
  height = "100svh",
  className,
  style,
}: FuzzyGazeFooterProps) {
  const rootRef = useRef(null as HTMLElement | null)
  const artRef = useRef(null as HTMLDivElement | null)
  const imgRef = useRef(null as HTMLImageElement | null)
  const wordRef = useRef(null as HTMLSpanElement | null)
  const filterRef = useRef(null as SVGFilterElement | null)
  const [ready, setReady] = useState(false)
  const filterId = "fgf-mist-" + useId().replace(/[^a-zA-Z0-9]/g, "")

  // a cached picture can finish before React attaches onLoad
  useEffect(() => {
    const img = imgRef.current
    if (img && img.complete && img.naturalWidth > 0) setReady(true)
  }, [image])

  // ---- eyes: follow the pointer, wander when it is still, blink ----
  useEffect(() => {
    const root = rootRef.current
    const art = artRef.current
    if (!root || !art || !ready) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const eyeEls = Array.from(art.querySelectorAll(".fgf-eye")) as HTMLElement[]
    const pupils = eyeEls.map((el) => el.querySelector(".fgf-pupil") as HTMLElement)
    const look = eyeEls.map(() => ({ x: 0, y: 0.12 }))
    const pointer = { x: 0, y: 0, at: -1e9 }
    let wander = { x: 0, y: 0, until: 0 }
    let blinkStart = performance.now() + 1400 + Math.random() * 2200
    let onScreen = true
    let raf = 0
    let last = performance.now()

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.at = performance.now()
    }
    const wake = () => {
      if (onScreen && !document.hidden && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    function frame(now: number) {
      raf = 0
      if (!onScreen || document.hidden) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const box = art!.getBoundingClientRect()
      const idle = now - pointer.at > 2600
      if (idle && now > wander.until) {
        wander = {
          x: (Math.random() - 0.5) * box.width * 0.9,
          y: (Math.random() - 0.35) * box.height * 0.5,
          until: now + 1300 + Math.random() * 2200,
        }
      }
      if (now - blinkStart > 270) blinkStart = now + 2400 + Math.random() * 3800
      const blink = blinkAt(now - blinkStart)
      const k = 1 - Math.exp(-dt / GAZE.ease)
      for (let i = 0; i < eyeEls.length; i++) {
        const eye = eyes[i]
        if (!eye) continue
        const cx = box.left + eye.x * box.width
        const cy = box.top + eye.y * box.height
        const want = gazeFor((idle ? cx + wander.x : pointer.x) - cx, (idle ? cy + wander.y : pointer.y) - cy, eye.r * 2 * box.width)
        const s = look[i]
        s.x += (want.x - s.x) * k
        s.y += (want.y - s.y) * k
        const p = pupilPose(s.x, s.y)
        pupils[i].style.transform =
          "translate(" + p.x.toFixed(2) + "%," + p.y.toFixed(2) + "%) rotate(" + p.angle.toFixed(3) + "rad) scaleX(" + p.squash.toFixed(3) + ")"
        eyeEls[i].style.setProperty("--fgf-lid", (lidFor(s.y, blink) * 100).toFixed(2) + "%")
      }
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      wake()
    })
    io.observe(root)
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onMove, { passive: true })
    document.addEventListener("visibilitychange", wake)
    wake()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onMove)
      document.removeEventListener("visibilitychange", wake)
    }
  }, [ready, eyes])

  // ---- wordmark: hover or focus turns it to mist, then it re-forms ----
  useEffect(() => {
    const word = wordRef.current
    const filter = filterRef.current
    const link = word ? word.parentElement : null
    if (!word || !filter || !link) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const push = filter.querySelector("feDisplacementMap")!
    const blur = filter.querySelector("feGaussianBlur")!
    const mix = filter.querySelector("feComposite")!
    let amount = 0
    let goal = 0
    let holdUntil = 0
    let raf = 0
    let last = 0

    const paint = () => {
      if (amount <= 0.001) {
        word.style.filter = ""
        word.style.opacity = ""
        return
      }
      const m = mistAt(amount, parseFloat(getComputedStyle(word).fontSize) || 76)
      push.setAttribute("scale", m.push.toFixed(2))
      blur.setAttribute("stdDeviation", m.blur.toFixed(2))
      mix.setAttribute("k1", m.k1.toFixed(3))
      mix.setAttribute("k2", m.k2.toFixed(3))
      word.style.filter = "url(#" + filterId + ")"
      word.style.opacity = m.opacity.toFixed(3)
    }
    const frame = (now: number) => {
      const dt = Math.min(50, now - last)
      last = now
      if (goal === 1 && amount >= 1 && now >= holdUntil) goal = 0
      amount = goal === 1 ? Math.min(1, amount + dt / MIST.rise) : Math.max(0, amount - dt / MIST.fall)
      paint()
      raf = amount > 0 || goal === 1 ? requestAnimationFrame(frame) : 0
    }
    const start = () => {
      goal = 1
      holdUntil = performance.now() + MIST.hold
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    link.addEventListener("pointerenter", start)
    link.addEventListener("focus", start)
    return () => {
      cancelAnimationFrame(raf)
      link.removeEventListener("pointerenter", start)
      link.removeEventListener("focus", start)
      word.style.filter = ""
      word.style.opacity = ""
    }
  }, [filterId])

  const half = Math.ceil(columns.length / 2)
  const sides = [columns.slice(0, half), columns.slice(half)]

  return (
    <footer
      ref={rootRef}
      className={"fgf-root" + (className ? " " + className : "")}
      style={{
        minHeight: height,
        ["--fgf-bg" as string]: background,
        ["--fgf-crown" as string]: crown,
        ["--fgf-chin" as string]: eyeFloor(eyes, crown),
        ["--fgf-shift" as string]: eyeShift(eyes),
        ...style,
      }}
    >
      <style>{CSS}</style>
      <svg className="fgf-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <filter ref={filterRef} id={filterId} x="-30%" y="-70%" width="160%" height="240%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.05" numOctaves={2} seed={11} result="drift" />
          <feDisplacementMap in="SourceGraphic" in2="drift" scale={0} xChannelSelector="R" yChannelSelector="G" result="moved" />
          <feGaussianBlur in="moved" stdDeviation={0} result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves={2} seed={4} result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.05" result="grain" />
          <feComposite in="soft" in2="grain" operator="arithmetic" k1={0} k2={1} k3={0} k4={0} result="eroded" />
          <feGaussianBlur in="eroded" stdDeviation={0.5} />
        </filter>
      </svg>

      <div ref={artRef} className="fgf-art" aria-hidden="true" data-ready={ready ? "" : undefined}>
        <img
          ref={imgRef}
          className="fgf-img"
          src={image}
          srcSet={imageSmall ? imageSmall + " 960w, " + image + " 1536w" : undefined}
          sizes={imageSmall ? "max(100vw, 640px)" : undefined}
          width={1536}
          height={1024}
          alt=""
          decoding="async"
          draggable={false}
          onLoad={() => setReady(true)}
          style={{ maxWidth: "none" }}
        />
        {eyes.map((eye, i) => (
          <span
            key={i}
            className="fgf-eye"
            style={{ left: (eye.x - eye.r) * 100 + "%", top: (eye.y - eye.r * ASPECT) * 100 + "%", width: eye.r * 200 + "%" }}
          >
            <span className="fgf-rim" />
            <span className="fgf-ball">
              <span className="fgf-pupil" />
              <span className="fgf-shade" />
            </span>
          </span>
        ))}
      </div>

      <div className="fgf-in">
        <div className="fgf-top">
          {sides.map((side, s) => (
            <nav key={s} className={"fgf-nav " + (s === 0 ? "fgf-nav-a" : "fgf-nav-b")} aria-label={s === 0 ? "Footer" : "Footer, more"}>
              {side.map((column) => (
                <div key={column.title} className="fgf-col">
                  <h3 className="fgf-head">{column.title}</h3>
                  <ul className="fgf-list">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <a className="fgf-link" href={link.href}>
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          ))}
          <a className="fgf-logo" href={wordmarkHref} aria-label={wordmark}>
            <span ref={wordRef} className="fgf-word" aria-hidden="true">
              {wordmarkImage ? <img src={wordmarkImage} alt="" draggable={false} /> : wordmark}
            </span>
          </a>
        </div>

        <div className="fgf-gap" />

        <a className="fgf-mail" href={"mailto:" + email}>
          {email}
        </a>
      </div>
    </footer>
  )
}
