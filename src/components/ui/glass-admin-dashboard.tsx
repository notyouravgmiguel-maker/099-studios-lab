"use client";

/**
 * GlassAdminDashboard — the 099 Studios admin, built on the glass smart-home dashboard's look:
 * a frosted window over a soft backdrop, a browser-style top bar, a vertical pill nav, a bottom dock
 * and toasts. Rooms became admin views: overview, inquiries, builds, testimonials, site content and AI.
 *
 * Talks to /api/admin.php (session cookie + X-Lab-Admin header on writes).
 */

import { useEffect, useMemo, useState, type ChangeEvent, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Check,
  CircleAlert,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Inbox,
  KeyRound,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquareQuote,
  Moon,
  Plus,
  Send,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { ApiError, getJson, postJson, uploadAdminFile } from "@/lib/api";
import type { Build, LandingPageMode, SiteContent, Testimonial } from "@/lib/content";
import { Logo, SwirlMark } from "@/components/site/brand";

/* ------------------------------------------------------------------ types */
type Theme = "light" | "dark";
type View = "overview" | "inquiries" | "builds" | "testimonials" | "content" | "ai";
type RGB = [number, number, number];

export interface Inquiry {
  id: string;
  at: string;
  name: string;
  contact: string;
  channel: "email" | "whatsapp";
  type: string;
  message: string;
  read: boolean;
  emailed: boolean;
}
export interface AiSettings {
  enabled: boolean;
  botName: string;
  openrouterModel: string;
  geminiModel: string;
  /** masked, e.g. ••••a1b2, or empty */
  openrouterKey: string;
  geminiKey: string;
}
interface AdminData {
  content: SiteContent;
  inquiries: Inquiry[];
  settings: AiSettings;
  knowledge: string;
  stats: { chats?: number; byProvider?: Record<string, number>; lastError?: { at: string; message: string } };
  mail: { configured: boolean; to: string };
}

export interface GlassAdminDashboardProps {
  /** The one action colour (hex). */
  accent?: string;
  theme?: Theme;
  glassBlur?: number;
  /** Extra glass tint, 0–40 (%). */
  glassTint?: number;
  /** Landing pages linked from the dock. */
  pages?: { label: string; href: string }[];
  className?: string;
}

const VIEWS: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "inquiries", label: "Inquiries", icon: Inbox },
  { id: "builds", label: "Builds", icon: FolderKanban },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "content", label: "Site content", icon: Type },
  { id: "ai", label: "AI assistant", icon: Bot },
];

const TONES = {
  green: { bg: "#63cc87", ink: "#0b2415" },
  coral: { bg: "#f39a7c", ink: "#3b150a" },
  amber: { bg: "#f3c35c", ink: "#33230a" },
};

/* --------------------------------------------------------------- colour */
const hexRgb = (hex: string): RGB | null => {
  const m = hex.trim().replace("#", "");
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
};
const lum = ([r, g, b]: RGB) => {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as RGB;
const css = (c: RGB, a = 1) => (a === 1 ? `rgb(${c[0]}, ${c[1]}, ${c[2]})` : `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`);

function accentTokens(hex: string, theme: Theme) {
  const base = hexRgb(hex) ?? [79, 124, 255];
  let fill: RGB = base;
  for (let i = 0; i < 6 && ratio(lum(fill), 1) < 4.5; i++) fill = mix(fill, [0, 0, 0], 0.1);
  const white = ratio(lum(fill), 1) >= 4.5;
  if (!white) fill = base;
  const text = theme === "dark" ? mix(base, [255, 255, 255], 0.45) : mix(base, [0, 0, 0], 0.3);
  return { base, fill, on: white ? "#ffffff" : "#0d0f14", text };
}

function themeVars(theme: Theme, accent: string, blur: number, tint: number): CSSProperties {
  const a = accentTokens(accent, theme);
  const g: RGB = theme === "dark" ? [27, 25, 31] : [250, 247, 242];
  const alpha = Math.min(0.92, 0.48 + Math.max(0, Math.min(40, tint)) / 100);
  const shared = {
    "--hv-accent": css(a.base),
    "--hv-accent-soft": css(a.base, theme === "dark" ? 0.24 : 0.14),
    "--hv-accent-fill": css(a.fill),
    "--hv-on-accent": a.on,
    "--hv-accent-text": css(a.text),
    "--hv-glass": css(g, alpha),
    "--hv-glass-solid": css(g),
    "--hv-dock": css(g, Math.min(0.94, alpha + 0.24)),
    "--hv-blur": `blur(${Math.max(0, blur)}px) saturate(1.35)`,
  };
  const v: Record<string, string> =
    theme === "dark"
      ? {
          ...shared,
          "--hv-ground": "#141217", "--hv-chrome": "rgba(24, 24, 27, 0.7)", "--hv-addr": "rgba(8, 8, 10, 0.58)",
          "--hv-card": "rgba(255, 255, 255, 0.075)", "--hv-card2": "rgba(255, 255, 255, 0.11)", "--hv-well": "rgba(0, 0, 0, 0.26)",
          "--hv-ink": "#f5f5f7", "--hv-ink2": "#e1e1e6", "--hv-muted": "#b2b2ba",
          "--hv-line": "rgba(255, 255, 255, 0.1)", "--hv-line2": "rgba(255, 255, 255, 0.18)", "--hv-edge": "rgba(255, 255, 255, 0.16)",
          "--hv-shadow": "0 1px 2px rgba(0, 0, 0, 0.25), 0 18px 40px -24px rgba(0, 0, 0, 0.7)",
          "--hv-shadow-lg": "0 2px 8px rgba(0, 0, 0, 0.35), 0 40px 90px -30px rgba(0, 0, 0, 0.85)",
        }
      : {
          ...shared,
          "--hv-ground": "#e8e2d9", "--hv-chrome": "rgba(250, 250, 252, 0.74)", "--hv-addr": "rgba(255, 255, 255, 0.82)",
          "--hv-card": "rgba(255, 255, 255, 0.62)", "--hv-card2": "rgba(255, 255, 255, 0.9)", "--hv-well": "rgba(20, 20, 30, 0.06)",
          "--hv-ink": "#17171a", "--hv-ink2": "#2c2c33", "--hv-muted": "#55555e",
          "--hv-line": "rgba(20, 20, 30, 0.09)", "--hv-line2": "rgba(20, 20, 30, 0.18)", "--hv-edge": "rgba(255, 255, 255, 0.7)",
          "--hv-shadow": "0 1px 2px rgba(60, 50, 40, 0.08), 0 18px 40px -24px rgba(60, 50, 40, 0.35)",
          "--hv-shadow-lg": "0 2px 8px rgba(60, 50, 40, 0.12), 0 40px 90px -30px rgba(60, 50, 40, 0.45)",
        };
  return { ...v, colorScheme: theme } as CSSProperties;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 420, damping: 30 } as const;
const cardIn = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

const STYLES = `
.hv-root{font-family:"Inter Tight",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--hv-ink);font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;background:var(--hv-ground)}
.hv-root :focus-visible{outline:2px solid var(--hv-accent-text);outline-offset:2px}
.hv-card{background:var(--hv-card);box-shadow:inset 0 0 0 1px var(--hv-line);border-radius:22px}
.hv-chrome{background:var(--hv-chrome);box-shadow:inset 0 0 0 1px var(--hv-edge),var(--hv-shadow);-webkit-backdrop-filter:var(--hv-blur);backdrop-filter:var(--hv-blur)}
.hv-glass{background:var(--hv-glass);box-shadow:inset 0 0 0 1px var(--hv-edge),var(--hv-shadow-lg);-webkit-backdrop-filter:var(--hv-blur);backdrop-filter:var(--hv-blur)}
.hv-dock{background:var(--hv-dock);box-shadow:inset 0 0 0 1px var(--hv-edge),var(--hv-shadow-lg);-webkit-backdrop-filter:var(--hv-blur);backdrop-filter:var(--hv-blur)}
.hv-muted{color:var(--hv-muted)}
.hv-hover:hover{background:var(--hv-card2)}
.hv-input{width:100%;border-radius:14px;background:var(--hv-well);box-shadow:inset 0 0 0 1px var(--hv-line);padding:10px 14px;color:var(--hv-ink);font-size:14px;line-height:1.45;outline:none;transition:box-shadow .2s}
.hv-input::placeholder{color:var(--hv-muted);opacity:.75}
.hv-input:focus{box-shadow:inset 0 0 0 1.5px var(--hv-accent-text)}
.hv-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:999px;font-size:13.5px;font-weight:600;transition:transform .15s,background .2s,opacity .2s}
.hv-btn:active{transform:scale(.97)}
.hv-btn:disabled{opacity:.5;pointer-events:none}
.hv-pri{background:var(--hv-accent-fill);color:var(--hv-on-accent)}
.hv-sec{background:var(--hv-card2);box-shadow:inset 0 0 0 1px var(--hv-line2)}
.hv-live{animation:hv-live 1.8s ease-in-out infinite}
@keyframes hv-live{50%{opacity:.3}}
.hv-drift{animation:hv-drift 26s ease-in-out infinite alternate}
@keyframes hv-drift{to{transform:translate(6%,-5%) scale(1.08)}}
.hv-scroll{scrollbar-width:thin;scrollbar-color:var(--hv-line2) transparent}.hv-scroll::-webkit-scrollbar{width:6px}.hv-scroll::-webkit-scrollbar-thumb{background:var(--hv-line2);border-radius:6px}
.hv-noscroll{scrollbar-width:none}.hv-noscroll::-webkit-scrollbar{display:none}
@media (prefers-reduced-motion:reduce){.hv-root *,.hv-root *::before,.hv-root *::after{animation:none!important;transition-duration:.01ms!important}}
`;

/* ================================================================= atoms */
function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" aria-pressed={on} aria-label={label} onClick={onToggle} className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300" style={{ background: on ? "var(--hv-accent-fill)" : "var(--hv-line2)" }}>
      <motion.span className="block size-6 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.3)]" initial={false} animate={{ x: on ? 20 : 0 }} transition={SPRING} />
    </button>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", hint, autoComplete }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; hint?: ReactNode; autoComplete?: string }) {
  return (
    <label className="block min-w-0">
      <span className="hv-muted mb-1.5 block text-[12.5px] font-semibold">{label}</span>
      <input className="hv-input" type={type} value={value} placeholder={placeholder} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="hv-muted mt-1 block text-[11.5px]">{hint}</span>}
    </label>
  );
}

function Area({ label, value, onChange, placeholder, rows = 4, hint }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number; hint?: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="hv-muted mb-1.5 block text-[12.5px] font-semibold">{label}</span>
      <textarea className="hv-input resize-y" rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="hv-muted mt-1 block text-[11.5px]">{hint}</span>}
    </label>
  );
}

function Card({ title, sub, children, action, className = "" }: { title: string; sub?: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <motion.section variants={cardIn} className={`hv-card flex flex-col p-[18px] ${className}`}>
      <div className="mb-4 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em]">{title}</h3>
          {sub && <p className="hv-muted mt-0.5 text-[12.5px]">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </motion.section>
  );
}

function Kpi({ icon: Icon, label, value, foot, bg, ink, onClick }: { icon: LucideIcon; label: string; value: string; foot: string; bg: string; ink: string; onClick?: () => void }) {
  return (
    <motion.button type="button" variants={cardIn} onClick={onClick} whileHover={{ y: -2 }} className="flex min-h-[116px] flex-col rounded-[22px] p-4 text-left" style={{ background: bg, color: ink }}>
      <span className="flex items-center gap-2 text-[12.5px] font-semibold"><Icon className="size-[17px]" aria-hidden="true" />{label}</span>
      <span className="mt-2.5 text-[26px] leading-tight font-semibold tracking-[-0.02em]">{value}</span>
      <span className="mt-auto pt-2 text-xs font-semibold opacity-90">{foot}</span>
    </motion.button>
  );
}

function Segment<T extends string>({ value, options, onChange, uid }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; uid: string }) {
  return (
    <div role="group" className="flex rounded-full p-1" style={{ background: "var(--hv-well)" }}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)} className="relative h-8 rounded-full px-3.5 text-[12.5px] font-semibold" style={{ color: value === o.id ? "var(--hv-ink)" : "var(--hv-muted)" }}>
          {value === o.id && <motion.span layoutId={`${uid}-seg`} className="absolute inset-0 rounded-full" style={{ background: "var(--hv-card2)", boxShadow: "inset 0 0 0 1px var(--hv-line2)" }} transition={SPRING} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString();
};
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const replyHref = (q: Inquiry) =>
  q.channel === "email"
    ? `mailto:${q.contact}?subject=${encodeURIComponent(`Re: your ${q.type} project`)}`
    : `https://wa.me/${q.contact.replace(/\D+/g, "")}?text=${encodeURIComponent(`Hi ${q.name}, thanks for reaching out about your ${q.type.toLowerCase()} project.`)}`;

/* ============================================================== login */
function Login({ configured, onDone }: { configured: boolean; onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await postJson("/api/admin.php?action=login", { password: pw });
      onDone();
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid min-h-[100dvh] place-items-center px-4">
      <motion.form initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: EASE }} onSubmit={submit} className="hv-glass w-full max-w-sm rounded-[32px] p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl" style={{ background: "var(--hv-accent-fill)" }}><SwirlMark variant="light" size={28} /></span>
          <div>
            <p className="text-[17px] font-semibold">099 Studios admin</p>
            <p className="hv-muted text-xs">Sign in to manage the site</p>
          </div>
        </div>
        {configured ? (
          <>
            <label className="block">
              <span className="hv-muted mb-1.5 block text-[12.5px] font-semibold">Password</span>
              <span className="relative block">
                <input className="hv-input pr-11" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" autoFocus />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="hv-muted absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>
            {error && <p className="mt-3 text-sm font-medium text-[#ff6b5f]">{error}</p>}
            <button type="submit" disabled={busy || !pw} className="hv-btn hv-pri mt-5 h-11 w-full">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} Sign in
            </button>
          </>
        ) : (
          <div className="hv-card p-4 text-[13.5px] leading-relaxed">
            <p className="font-semibold">Set an admin password first</p>
            <p className="hv-muted mt-1.5">
              Copy <code>api/config.example.php</code> to <code>099-data/config.php</code> (one folder above <code>public_html</code>) and fill in <code>admin_password_hash</code>.
            </p>
          </div>
        )}
      </motion.form>
    </div>
  );
}

/* ============================================================ overview */
function OverviewView({ data, draft, go }: { data: AdminData; draft: SiteContent; go: (v: View) => void }) {
  const unread = data.inquiries.filter((q) => !q.read).length;
  const published = draft.testimonials.filter((t) => t.published).length;
  const s = data.settings;
  const checks = [
    { ok: data.mail.configured, label: "Gmail SMTP for inquiry emails", fix: "Add smtp_user / smtp_pass in 099-data/config.php" },
    { ok: !!s.openrouterKey, label: "OpenRouter key", fix: "AI assistant → add your key", view: "ai" as View },
    { ok: !!s.geminiKey, label: "Gemini fallback key", fix: "AI assistant → add a Google AI Studio key", view: "ai" as View },
    { ok: data.knowledge.trim().length > 40, label: "Knowledge doc for the assistant", fix: "AI assistant → write the doc", view: "ai" as View },
    { ok: s.enabled, label: "Assistant switched on", fix: "AI assistant → turn it on", view: "ai" as View },
    { ok: !/XXXX|your-handle/.test(JSON.stringify(draft.links)), label: "Real WhatsApp / GitHub / X / LinkedIn links", fix: "Site content → Direct links", view: "content" as View },
    { ok: !draft.testimonials.some((t) => t.id.startsWith("sample")), label: "Sample testimonials replaced", fix: "Testimonials → edit or remove the samples", view: "testimonials" as View },
  ];
  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.06 }} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 @4xl/hvwin:grid-cols-4">
        <Kpi icon={Inbox} label="New inquiries" value={String(unread)} foot={`${data.inquiries.length} total`} bg="var(--hv-accent-fill)" ink="var(--hv-on-accent)" onClick={() => go("inquiries")} />
        <Kpi icon={FolderKanban} label="Builds" value={String(draft.builds.length)} foot="Shown on every landing page" bg={TONES.green.bg} ink={TONES.green.ink} onClick={() => go("builds")} />
        <Kpi icon={MessageSquareQuote} label="Testimonials" value={String(published)} foot={`${draft.testimonials.length - published} hidden`} bg={TONES.amber.bg} ink={TONES.amber.ink} onClick={() => go("testimonials")} />
        <Kpi icon={Bot} label="Assistant answers" value={String(data.stats.chats ?? 0)} foot={s.enabled ? "Assistant is on" : "Assistant is off"} bg={TONES.coral.bg} ink={TONES.coral.ink} onClick={() => go("ai")} />
      </div>
      <div className="grid grid-cols-1 gap-3 @4xl/hvwin:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card title="Latest inquiries" sub="From the contact form" action={<button type="button" onClick={() => go("inquiries")} className="hv-btn hv-sec h-8 px-3 text-xs">Open inbox</button>}>
          {data.inquiries.length === 0 ? (
            <p className="hv-muted text-sm">Nothing yet. New project inquiries land here and in your Gmail.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {data.inquiries.slice(0, 5).map((q) => (
                <li key={q.id}>
                  <button type="button" onClick={() => go("inquiries")} className="hv-hover flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold" style={{ background: "var(--hv-card2)" }}>{q.name.slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[13.5px] font-semibold">
                        <span className="truncate">{q.name}</span>
                        {!q.read && <i className="size-1.5 shrink-0 rounded-full bg-[#ff5a4f]" aria-label="new" />}
                      </span>
                      <span className="hv-muted block truncate text-xs">{q.type} · {q.message}</span>
                    </span>
                    <span className="hv-muted shrink-0 text-[11.5px] font-semibold">{ago(q.at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Setup checklist" sub="What's left before going live">
          <ul className="flex flex-col gap-2">
            {checks.map((c) => (
              <li key={c.label} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full" style={{ background: c.ok ? TONES.green.bg : "var(--hv-well)", color: c.ok ? TONES.green.ink : "var(--hv-muted)" }}>
                  {c.ok ? <Check className="size-3.5" /> : <i className="size-1.5 rounded-full bg-current" />}
                </span>
                <span className="min-w-0 text-[13px]">
                  <span className="font-semibold">{c.label}</span>
                  {!c.ok && (c.view ? <button type="button" onClick={() => go(c.view!)} className="hv-muted block text-left text-xs underline-offset-2 hover:underline">{c.fix}</button> : <span className="hv-muted block text-xs">{c.fix}</span>)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      {data.stats.lastError && (
        <Card title="Last assistant error" sub={ago(data.stats.lastError.at)}>
          <p className="hv-muted font-mono text-xs break-all">{data.stats.lastError.message}</p>
        </Card>
      )}
    </motion.div>
  );
}

/* ============================================================ inquiries */
function InquiriesView({ items, onUpdate, uid }: { items: Inquiry[]; onUpdate: (id: string, patch: { read?: boolean; delete?: boolean }) => void; uid: string }) {
  const [filter, setFilter] = useState<"all" | "new">("all");
  const list = filter === "new" ? items.filter((q) => !q.read) : items;
  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.05 }} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="hv-muted text-[13px]">Each inquiry is also emailed to you. Reply goes straight to email or WhatsApp.</p>
        <Segment value={filter} onChange={setFilter} uid={uid} options={[{ id: "all", label: `All ${items.length}` }, { id: "new", label: `New ${items.filter((q) => !q.read).length}` }]} />
      </div>
      {list.length === 0 && <div className="hv-card hv-muted p-8 text-center text-sm">No inquiries here.</div>}
      {list.map((q) => (
        <motion.article key={q.id} variants={cardIn} layout className="hv-card p-[18px]" style={{ boxShadow: q.read ? undefined : "inset 0 0 0 1.5px var(--hv-accent-text)" }}>
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-[16px] font-semibold">{q.name}</b>
            <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: "var(--hv-accent-soft)", color: "var(--hv-accent-text)" }}>{q.type}</span>
            {!q.read && <span className="text-xs font-bold text-[#ff5a4f]">New</span>}
            <span className="hv-muted ml-auto text-xs font-semibold">{ago(q.at)}</span>
          </div>
          <a href={replyHref(q)} target="_blank" rel="noreferrer" className="hv-muted mt-1 inline-flex items-center gap-1.5 text-[13px] hover:underline">
            {q.channel === "email" ? <Mail className="size-3.5" /> : <Send className="size-3.5" />}{q.contact}
          </a>
          <p className="mt-3 text-[14.5px] leading-relaxed whitespace-pre-wrap">{q.message}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a href={replyHref(q)} target="_blank" rel="noreferrer" className="hv-btn hv-pri h-9"><Send className="size-4" /> Reply on {q.channel === "email" ? "email" : "WhatsApp"}</a>
            <button type="button" onClick={() => onUpdate(q.id, { read: !q.read })} className="hv-btn hv-sec h-9">{q.read ? "Mark as new" : "Mark as read"}</button>
            <button type="button" onClick={() => confirm(`Delete the inquiry from ${q.name}? This can't be undone.`) && onUpdate(q.id, { delete: true })} className="hv-btn h-9 text-[#ff6b5f] hover:bg-[#ff5a4f]/10"><Trash2 className="size-4" /> Delete</button>
            <span className="hv-muted ml-auto text-[11.5px] font-semibold">{q.emailed ? "Emailed to you" : "Not emailed (check SMTP)"}</span>
          </div>
        </motion.article>
      ))}
    </motion.div>
  );
}

/* ======================================================= list + editor */
function ListEditor<T>({ items, titleOf, subOf, onAdd, addLabel, editor, onMove, onDelete }: {
  items: T[];
  titleOf: (t: T) => string;
  subOf: (t: T) => string;
  onAdd: () => void;
  addLabel: string;
  editor: (item: T, index: number) => ReactNode;
  onMove: (from: number, to: number) => void;
  onDelete: (index: number) => void;
}) {
  const [sel, setSel] = useState(0);
  const index = Math.min(sel, Math.max(0, items.length - 1));
  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.05 }} className="grid grid-cols-1 gap-3 @3xl/hvwin:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
      <motion.div variants={cardIn} className="hv-card flex h-fit flex-col gap-1 p-2">
        {items.map((t, i) => (
          <button key={i} type="button" onClick={() => setSel(i)} className={`flex flex-col rounded-2xl px-3 py-2.5 text-left ${i === index ? "" : "hv-hover"}`} style={i === index ? { background: "var(--hv-card2)", boxShadow: "inset 0 0 0 1px var(--hv-line2)" } : undefined}>
            <span className="truncate text-[14px] font-semibold">{titleOf(t) || "Untitled"}</span>
            <span className="hv-muted truncate text-xs">{subOf(t)}</span>
          </button>
        ))}
        <button type="button" onClick={() => { onAdd(); setSel(items.length); }} className="hv-btn hv-sec mt-1 w-full"><Plus className="size-4" /> {addLabel}</button>
      </motion.div>
      {items[index] !== undefined ? (
        <motion.div variants={cardIn} key={index} className="hv-card flex flex-col gap-4 p-[18px]">
          <div className="flex flex-wrap items-center gap-2">
            <b className="mr-auto truncate text-[16px] font-semibold">{titleOf(items[index]) || "Untitled"}</b>
            <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => { onMove(index, index - 1); setSel(index - 1); }} className="hv-btn hv-sec size-9 p-0"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label="Move down" disabled={index === items.length - 1} onClick={() => { onMove(index, index + 1); setSel(index + 1); }} className="hv-btn hv-sec size-9 p-0"><ArrowDown className="size-4" /></button>
            <button type="button" aria-label="Delete" onClick={() => { if (confirm(`Delete "${titleOf(items[index]) || "this item"}"? It disappears after you save.`)) { onDelete(index); setSel(Math.max(0, index - 1)); } }} className="hv-btn size-9 p-0 text-[#ff6b5f] hover:bg-[#ff5a4f]/10"><Trash2 className="size-4" /></button>
          </div>
          {editor(items[index], index)}
        </motion.div>
      ) : (
        <div className="hv-card hv-muted grid place-items-center p-10 text-sm">Nothing here yet — add one.</div>
      )}
    </motion.div>
  );
}

function ImageUploadButton({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      const res = await uploadAdminFile(file);
      onUploaded(res.url);
    } catch (ex) {
      setErr((ex as ApiError).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <label className="inline-flex h-9 w-fit cursor-pointer items-center gap-2 rounded-xl px-3 text-[12.5px] font-semibold transition" style={{ background: "var(--hv-well)", boxShadow: "inset 0 0 0 1px var(--hv-line)" }}>
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
        <span>{busy ? "Uploading…" : "Upload image"}</span>
        <input type="file" accept="image/*" onChange={pick} disabled={busy} className="hidden" />
      </label>
      {err && <span className="text-[11.5px] text-red-400">{err}</span>}
    </div>
  );
}

function BuildsView({ draft, edit }: { draft: SiteContent; edit: (fn: (c: SiteContent) => void) => void }) {
  const set = (i: number, patch: Partial<Build>) => edit((c) => { c.builds[i] = { ...c.builds[i], ...patch }; });
  const [note, setNote] = useState("");
  // Saved content hides defaults.json, so builds shipped with a deploy only appear once they are added here.
  const addShipped = async () => {
    try {
      const res = await fetch("/api/defaults.json", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const shipped = ((await res.json()) as SiteContent).builds;
      const missing = shipped.filter((b) => !draft.builds.some((d) => d.slug === b.slug));
      // Only shipped placeholder art (/work/*.svg) is replaced, never an uploaded image.
      const realImage = (d: Build) => (/^\/work\/.*\.svg$/.test(d.image) ? shipped.find((b) => b.slug === d.slug && b.image !== d.image)?.image : undefined);
      const swapped = draft.builds.filter(realImage);
      edit((c) => {
        c.builds.forEach((d) => { d.image = realImage(d) ?? d.image; });
        c.builds.push(...missing.filter((b) => !c.builds.some((d) => d.slug === b.slug)));
      });
      const done = [
        missing.length && `Added ${missing.map((b) => b.title).join(", ")}.`,
        swapped.length && `New images for ${swapped.map((b) => b.title).join(", ")}.`,
      ].filter(Boolean);
      setNote(done.length ? `${done.join(" ")} Click Save to publish.` : "Nothing to add: every shipped build is already here.");
    } catch {
      setNote("Could not load the shipped builds. Try again.");
    }
  };
  return (
    <>
    <div className="mb-3 flex flex-wrap items-center gap-3">
      <button type="button" onClick={addShipped} className="hv-btn hv-sec h-9"><Plus className="size-4" /> Add shipped builds</button>
      <span role="status" className="hv-muted text-xs">{note}</span>
    </div>
    <ListEditor<Build>
      items={draft.builds}
      titleOf={(b) => b.title}
      subOf={(b) => `${b.year} · ${b.tagline}`}
      addLabel="Add a build"
      onAdd={() => edit((c) => { c.builds.push({ slug: `build-${c.builds.length + 1}`, title: "New build", tagline: "", year: String(new Date().getFullYear()), role: "", stack: [], image: "/work/archive.svg", url: "", repo: "", featured: true, body: "" }); })}
      onMove={(a, b) => edit((c) => { const [x] = c.builds.splice(a, 1); c.builds.splice(b, 0, x); })}
      onDelete={(i) => edit((c) => { c.builds.splice(i, 1); })}
      editor={(b, i) => (
        <>
          <div className="grid gap-3 @xl/hvwin:grid-cols-2">
            <Field label="Title" value={b.title} onChange={(v) => set(i, { title: v })} />
            <Field label="URL slug" value={b.slug} onChange={(v) => set(i, { slug: slugify(v) })} hint={<>Page lives at <code>/builds/{b.slug || "…"}</code></>} />
          </div>
          <Field label="One-line tagline" value={b.tagline} onChange={(v) => set(i, { tagline: v })} />
          <div className="grid gap-3 @xl/hvwin:grid-cols-3">
            <Field label="Year" value={b.year} onChange={(v) => set(i, { year: v })} />
            <Field label="Your role" value={b.role} onChange={(v) => set(i, { role: v })} placeholder="Design & development" />
            <Field label="Stack (comma separated)" value={b.stack.join(", ")} onChange={(v) => set(i, { stack: v.split(",").map((s) => s.trim()).filter(Boolean) })} />
          </div>
          <div className="grid gap-3 @xl/hvwin:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Field label="Image URL" value={b.image} onChange={(v) => set(i, { image: v })} hint="3:2 screenshot or upload below" />
              <ImageUploadButton onUploaded={(url) => set(i, { image: url })} />
            </div>
            <Field label="Live link" value={b.url} onChange={(v) => set(i, { url: v })} placeholder="https://" />
            <Field label="Code link" value={b.repo} onChange={(v) => set(i, { repo: v })} placeholder="https://github.com/…" />
          </div>
          <Area label="The story" rows={10} value={b.body} onChange={(v) => set(i, { body: v })} placeholder="The problem, what you built, what you learned, the result. Blank lines start new paragraphs." hint="First paragraph is shown larger, as the intro." />
          {b.image && <img src={b.image} alt="" className="aspect-[3/2] w-full max-w-sm rounded-2xl object-cover" style={{ boxShadow: "inset 0 0 0 1px var(--hv-line)" }} />}
        </>
      )}
    />
    </>
  );
}

function TestimonialsView({ draft, edit }: { draft: SiteContent; edit: (fn: (c: SiteContent) => void) => void }) {
  const set = (i: number, patch: Partial<Testimonial>) => edit((c) => { c.testimonials[i] = { ...c.testimonials[i], ...patch }; });
  return (
    <ListEditor<Testimonial>
      items={draft.testimonials}
      titleOf={(t) => t.name}
      subOf={(t) => `${t.published ? "Published" : "Hidden"} · ${t.quote}`}
      addLabel="Add a testimonial"
      onAdd={() => edit((c) => { c.testimonials.push({ id: Math.random().toString(36).slice(2, 10), quote: "", name: "", role: "", company: "", published: false }); })}
      onMove={(a, b) => edit((c) => { const [x] = c.testimonials.splice(a, 1); c.testimonials.splice(b, 0, x); })}
      onDelete={(i) => edit((c) => { c.testimonials.splice(i, 1); })}
      editor={(t, i) => (
        <>
          <div className="flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5" style={{ background: "var(--hv-well)" }}>
            <span className="text-[13.5px] font-semibold">{t.published ? "Published on the site" : "Hidden from the site"}</span>
            <Switch on={t.published} onToggle={() => set(i, { published: !t.published })} label="Published" />
          </div>
          {/* editing a shipped sample turns it into a real entry (new id), which clears the checklist item */}
          <Area label="Quote" rows={5} value={t.quote} onChange={(v) => set(i, { quote: v, id: t.id.startsWith("sample") ? Math.random().toString(36).slice(2, 10) : t.id })} hint="Short and specific about the result works best." />
          <div className="grid gap-3 @xl/hvwin:grid-cols-3">
            <Field label="Name" value={t.name} onChange={(v) => set(i, { name: v })} />
            <Field label="Role" value={t.role} onChange={(v) => set(i, { role: v })} />
            <Field label="Company" value={t.company} onChange={(v) => set(i, { company: v })} />
          </div>
        </>
      )}
    />
  );
}

/* ============================================================ content */
function ContentView({ draft, edit }: { draft: SiteContent; edit: (fn: (c: SiteContent) => void) => void }) {
  const v = draft.vendl;
  const landing: LandingPageMode = draft.landingPage ?? "picker";
  const landingOptions: { id: LandingPageMode; label: string; desc: string }[] = [
    { id: "helix", label: "Helix ribbon", desc: "Always open on /helix" },
    { id: "studio", label: "Illustrated meadow", desc: "Always open on /studio" },
    { id: "crowd", label: "Crowd", desc: "Always open on /crowd" },
    { id: "random", label: "Random", desc: "Show visitors a random hero each visit" },
    { id: "picker", label: "Picker", desc: "Show the 3-card hero chooser" },
  ];
  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.05 }} className="grid grid-cols-1 gap-3 @4xl/hvwin:grid-cols-2">
      <Card title="Default landing page" sub="Controls what visitors see at / (remember to click Save)" className="@4xl/hvwin:col-span-2">
        <div className="grid gap-2 @lg/hvwin:grid-cols-3 @4xl/hvwin:grid-cols-5">
          {landingOptions.map((opt) => {
            const active = landing === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => edit((c) => { c.landingPage = opt.id; })}
                className="flex flex-col items-start gap-1 rounded-2xl p-3 text-left transition cursor-pointer"
                style={{
                  background: active ? "var(--hv-accent-soft)" : "var(--hv-well)",
                  boxShadow: active ? "inset 0 0 0 1.5px var(--hv-accent)" : undefined,
                }}
              >
                <span className="text-[13.5px] font-semibold" style={{ color: active ? "var(--hv-accent-text)" : undefined }}>
                  {opt.label}
                </span>
                <span className="hv-muted text-[11.5px] leading-snug">{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </Card>
      <Card title="About you" sub="Three lines in the About section">
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <Field key={i} label={i === 0 ? "Line 1 (shown large)" : `Line ${i + 1}`} value={draft.profile.lines[i] ?? ""} onChange={(val) => edit((c) => { c.profile.lines[i] = val; c.profile.lines = c.profile.lines.map((l) => l ?? ""); })} />
          ))}
          <Field label="Location" value={draft.profile.location} onChange={(val) => edit((c) => { c.profile.location = val; })} />
        </div>
      </Card>
      <Card title="Direct links" sub="The WhatsApp, Email, GitHub, X and LinkedIn buttons">
        <div className="flex flex-col gap-3">
          <Field label="WhatsApp" value={draft.links.whatsapp} onChange={(val) => edit((c) => { c.links.whatsapp = val; })} hint="https://wa.me/234… (country code, no + or spaces)" />
          <Field label="Email" value={draft.links.email} onChange={(val) => edit((c) => { c.links.email = val; })} />
          <Field label="GitHub" value={draft.links.github} onChange={(val) => edit((c) => { c.links.github = val; })} />
          <Field label="X" value={draft.links.x} onChange={(val) => edit((c) => { c.links.x = val; })} />
          <Field label="LinkedIn" value={draft.links.linkedin} onChange={(val) => edit((c) => { c.links.linkedin = val; })} hint="Leave any link empty to hide its button." />
        </div>
      </Card>
      <Card title="Vendl showcase" sub="The big Vendl section" className="@4xl/hvwin:col-span-2">
        <div className="grid gap-3 @xl/hvwin:grid-cols-3">
          <Field label="Name" value={v.name} onChange={(val) => edit((c) => { c.vendl.name = val; })} />
          <Field label="Status pill" value={v.status} onChange={(val) => edit((c) => { c.vendl.status = val; })} />
          <Field label="Website" value={v.url} onChange={(val) => edit((c) => { c.vendl.url = val; })} placeholder="https://" hint="Empty hides the Visit button." />
        </div>
        <div className="mt-3 grid gap-3">
          <Field label="Tagline" value={v.tagline} onChange={(val) => edit((c) => { c.vendl.tagline = val; })} />
          <Area label="Description" value={v.description} onChange={(val) => edit((c) => { c.vendl.description = val; })} />
          <div className="flex flex-col gap-2">
            <Field label="Screenshot URL" value={v.image} onChange={(val) => edit((c) => { c.vendl.image = val; })} hint="3:2 image, e.g. /work/vendl-real.png or upload below" />
            <ImageUploadButton onUploaded={(url) => edit((c) => { c.vendl.image = url; })} />
          </div>
        </div>
        <p className="hv-muted mt-5 mb-2 text-[12.5px] font-semibold">Features</p>
        <div className="grid gap-3 @xl/hvwin:grid-cols-2">
          {v.features.map((f, i) => (
            <div key={i} className="grid gap-2 rounded-2xl p-3" style={{ background: "var(--hv-well)" }}>
              <Field label={`Feature ${i + 1}`} value={f.title} onChange={(val) => edit((c) => { c.vendl.features[i].title = val; })} />
              <Field label="Detail" value={f.text} onChange={(val) => edit((c) => { c.vendl.features[i].text = val; })} />
            </div>
          ))}
        </div>
        <p className="hv-muted mt-5 mb-2 text-[12.5px] font-semibold">Stats</p>
        <div className="grid gap-3 @xl/hvwin:grid-cols-3">
          {v.stats.map((s, i) => (
            <div key={i} className="grid gap-2 rounded-2xl p-3" style={{ background: "var(--hv-well)" }}>
              <Field label="Value" value={s.value} onChange={(val) => edit((c) => { c.vendl.stats[i].value = val; })} />
              <Field label="Label" value={s.label} onChange={(val) => edit((c) => { c.vendl.stats[i].label = val; })} />
            </div>
          ))}
        </div>
      </Card>
      <Card title="Call to action" sub="The block above the footer" className="@4xl/hvwin:col-span-2">
        <div className="grid gap-3 @xl/hvwin:grid-cols-2">
          <Field label="Title" value={draft.cta.title} onChange={(val) => edit((c) => { c.cta.title = val; })} />
          <Field label="Text" value={draft.cta.text} onChange={(val) => edit((c) => { c.cta.text = val; })} />
          <Field label="Main button" value={draft.cta.primaryLabel} onChange={(val) => edit((c) => { c.cta.primaryLabel = val; })} />
          <Field label="Main button link" value={draft.cta.primaryHref} onChange={(val) => edit((c) => { c.cta.primaryHref = val; })} hint='Use #contact, a URL, or "whatsapp" / "email" for your saved links.' />
          <Field label="Second button" value={draft.cta.secondaryLabel} onChange={(val) => edit((c) => { c.cta.secondaryLabel = val; })} hint="Empty hides it." />
          <Field label="Second button link" value={draft.cta.secondaryHref} onChange={(val) => edit((c) => { c.cta.secondaryHref = val; })} />
        </div>
      </Card>
    </motion.div>
  );
}

/* ================================================================= AI */
function AiView({ data, onSaved, say }: { data: AdminData; onSaved: (s: AiSettings, knowledge: string) => void; say: (t: string) => void }) {
  const [s, setS] = useState({ ...data.settings, openrouterKey: "", geminiKey: "" });
  const [clear, setClear] = useState({ clearOpenrouterKey: false, clearGeminiKey: false });
  const [doc, setDoc] = useState(data.knowledge);
  const [busy, setBusy] = useState<"" | "settings" | "doc" | "test">("");
  const [q, setQ] = useState("What is Vendl?");
  const [answer, setAnswer] = useState<{ text: string; provider?: string; error?: boolean } | null>(null);

  const saveSettings = async () => {
    setBusy("settings");
    try {
      const res = await postJson<{ settings: AiSettings }>("/api/admin.php?action=settings", { ...s, ...clear }, true);
      setS({ ...res.settings, openrouterKey: "", geminiKey: "" });
      setClear({ clearOpenrouterKey: false, clearGeminiKey: false });
      onSaved(res.settings, doc);
      say("Assistant settings saved");
    } catch (e) {
      say((e as ApiError).message);
    } finally {
      setBusy("");
    }
  };
  const saveDoc = async () => {
    setBusy("doc");
    try {
      await postJson("/api/admin.php?action=knowledge", { text: doc }, true);
      onSaved(data.settings, doc);
      say("Knowledge doc saved");
    } catch (e) {
      say((e as ApiError).message);
    } finally {
      setBusy("");
    }
  };
  const test = async () => {
    setBusy("test");
    setAnswer(null);
    try {
      const res = await postJson<{ reply: string; provider: string }>("/api/chat.php", { message: q, history: [] });
      setAnswer({ text: res.reply, provider: res.provider });
    } catch (e) {
      setAnswer({ text: (e as ApiError).message, error: true });
    } finally {
      setBusy("");
    }
  };
  const keyHint = (saved: string, cleared: boolean, onClear: () => void) =>
    saved ? (
      <span className="flex items-center gap-2">
        {cleared ? "Will be removed on save" : <>Saved key <code>{saved}</code> — leave empty to keep it.</>}
        {!cleared && <button type="button" onClick={onClear} className="font-semibold text-[#ff6b5f] hover:underline">Remove</button>}
      </span>
    ) : (
      "No key saved yet."
    );

  return (
    <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.05 }} className="grid grid-cols-1 gap-3 @4xl/hvwin:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card title="Assistant" sub="OpenRouter answers first; Gemini steps in if it fails" action={<Switch on={s.enabled} onToggle={() => setS((x) => ({ ...x, enabled: !x.enabled }))} label="Assistant on" />}>
        <div className="flex flex-col gap-3">
          <Field label="Name shown to visitors" value={s.botName} onChange={(v) => setS((x) => ({ ...x, botName: v }))} />
          <div className="grid gap-3 rounded-2xl p-3" style={{ background: "var(--hv-well)" }}>
            <p className="flex items-center gap-2 text-[13px] font-semibold"><KeyRound className="size-4" /> OpenRouter (primary)</p>
            <Field label="API key" type="password" autoComplete="off" value={s.openrouterKey} onChange={(v) => setS((x) => ({ ...x, openrouterKey: v }))} placeholder={data.settings.openrouterKey || "sk-or-…"} hint={keyHint(data.settings.openrouterKey, clear.clearOpenrouterKey, () => setClear((c) => ({ ...c, clearOpenrouterKey: true })))} />
            <Field label="Model" value={s.openrouterModel} onChange={(v) => setS((x) => ({ ...x, openrouterModel: v }))} hint={<>Any model id from <a className="underline" href="https://openrouter.ai/models" target="_blank" rel="noreferrer">openrouter.ai/models</a></>} />
          </div>
          <div className="grid gap-3 rounded-2xl p-3" style={{ background: "var(--hv-well)" }}>
            <p className="flex items-center gap-2 text-[13px] font-semibold"><Sparkles className="size-4" /> Google Gemini (fallback)</p>
            <Field label="API key" type="password" autoComplete="off" value={s.geminiKey} onChange={(v) => setS((x) => ({ ...x, geminiKey: v }))} placeholder={data.settings.geminiKey || "AIza…"} hint={keyHint(data.settings.geminiKey, clear.clearGeminiKey, () => setClear((c) => ({ ...c, clearGeminiKey: true })))} />
            <Field label="Model" value={s.geminiModel} onChange={(v) => setS((x) => ({ ...x, geminiModel: v }))} hint={<>Key from <a className="underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com</a></>} />
          </div>
          <p className="hv-muted text-[11.5px]">Keys are stored on the server outside public_html and never sent to the browser.</p>
          <button type="button" onClick={saveSettings} disabled={busy !== ""} className="hv-btn hv-pri self-start">{busy === "settings" ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save settings</button>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        <Card title="Knowledge doc" sub="What the assistant answers from, alongside your builds, Vendl copy and links" action={<span className="hv-muted text-xs font-semibold">{doc.length.toLocaleString()} / 60,000</span>}>
          <Area
            label="Markdown or plain text"
            rows={14}
            value={doc}
            onChange={setDoc}
            placeholder={"## Services\nWeb apps, mobile apps, landing pages, UI design…\n\n## How projects work\n…\n\n## Availability & pricing\n…\n\n## FAQ\n…"}
          />
          <button type="button" onClick={saveDoc} disabled={busy !== ""} className="hv-btn hv-pri mt-3 self-start">{busy === "doc" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} Save doc</button>
        </Card>
        <Card title="Try it" sub="Uses the saved settings and doc">
          <div className="flex gap-2">
            <input className="hv-input" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && test()} aria-label="Test question" />
            <button type="button" onClick={test} disabled={busy !== "" || !q.trim()} className="hv-btn hv-pri shrink-0">{busy === "test" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Ask</button>
          </div>
          {answer && (
            <div className="mt-3 rounded-2xl p-3 text-[14px] leading-relaxed whitespace-pre-wrap" style={{ background: answer.error ? "rgba(255,90,79,0.12)" : "var(--hv-well)" }}>
              {answer.error && <CircleAlert className="mr-1.5 inline size-4 text-[#ff6b5f]" />}
              {answer.text}
              {answer.provider && <span className="hv-muted mt-2 block text-[11.5px] font-semibold">Answered by {answer.provider === "gemini" ? "Gemini (fallback)" : "OpenRouter"}</span>}
            </div>
          )}
          <p className="hv-muted mt-3 text-[11.5px]">
            {data.stats.chats ?? 0} answers so far · OpenRouter {data.stats.byProvider?.openrouter ?? 0} · Gemini {data.stats.byProvider?.gemini ?? 0}
          </p>
        </Card>
      </div>
    </motion.div>
  );
}

/* ============================================================= chrome */
function ViewNav({ view, setView, uid, vertical, badges }: { view: View; setView: (v: View) => void; uid: string; vertical: boolean; badges: Partial<Record<View, number>> }) {
  return (
    <nav aria-label="Admin sections" className={`flex items-center ${vertical ? "flex-col gap-2" : "gap-1"}`}>
      {VIEWS.map((v) => {
        const active = view === v.id;
        return (
          <button key={v.id} type="button" aria-label={v.label} aria-current={active ? "page" : undefined} onClick={() => setView(v.id)}
            className={`group relative grid shrink-0 place-items-center rounded-full ${vertical ? "size-[52px]" : "size-10"} ${active ? "" : "hv-hover"}`} style={{ color: active ? "var(--hv-on-accent)" : "var(--hv-ink2)" }}>
            {active && <motion.span layoutId={`${uid}-nav-${vertical ? "v" : "h"}`} className="absolute inset-0 rounded-full" style={{ background: "var(--hv-accent-fill)" }} transition={SPRING} />}
            <v.icon className={`relative ${vertical ? "size-[22px]" : "size-5"}`} strokeWidth={1.9} aria-hidden="true" />
            {!!badges[v.id] && <span className="absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#ff5a4f] px-1 text-[10px] font-bold text-white">{badges[v.id]}</span>}
            {vertical && <span className="pointer-events-none absolute left-full ml-3 rounded-[9px] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" style={{ background: "var(--hv-glass-solid)", color: "var(--hv-ink)", boxShadow: "var(--hv-shadow)" }}>{v.label}</span>}
          </button>
        );
      })}
    </nav>
  );
}

/* ============================================================== main */
export default function GlassAdminDashboard({
  accent = "#f2140c",
  theme: themeProp = "dark",
  glassBlur = 24,
  glassTint = 18,
  pages = [
    { label: "Helix", href: "/helix" },
    { label: "Meadow", href: "/studio" },
    { label: "Crowd", href: "/crowd" },
  ],
  className = "",
}: GlassAdminDashboardProps) {
  const uid = "adm";
  const [theme, setTheme] = useState<Theme>(themeProp);
  const [auth, setAuth] = useState<"loading" | "out" | "in">("loading");
  const [configured, setConfigured] = useState(true);
  const [data, setData] = useState<AdminData | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [view, setView] = useState<View>("overview");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  const say = (text: string) => setToast({ id: Date.now(), text });
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const handle = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) setAuth("out");
    else say((e as Error).message);
  };

  const load = async () => {
    try {
      const d = await getJson<AdminData>("/api/admin.php?action=data");
      setData(d);
      setDraft(structuredClone(d.content));
      setAuth("in");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setAuth("out");
      else {
        setAuth("out");
        say((e as Error).message);
      }
    }
  };

  useEffect(() => {
    getJson<{ admin: boolean; configured: boolean }>("/api/admin.php?action=session")
      .then((s) => {
        setConfigured(s.configured);
        if (s.admin) load();
        else setAuth("out");
      })
      .catch(() => {
        setAuth("out");
        say("The PHP API isn't reachable. Is the server running?");
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => !!data && !!draft && JSON.stringify(data.content) !== JSON.stringify(draft), [data, draft]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const edit = (fn: (c: SiteContent) => void) =>
    setDraft((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      fn(next);
      return next;
    });

  const save = async () => {
    if (!draft || !data) return;
    const slugs = draft.builds.map((b) => b.slug);
    if (slugs.some((s) => !s) || new Set(slugs).size !== slugs.length) return say("Every build needs its own URL slug");
    setSaving(true);
    try {
      const res = await postJson<{ content: SiteContent }>("/api/admin.php?action=content", { content: draft }, true);
      setData({ ...data, content: res.content });
      say("Saved — the site is updated");
    } catch (e) {
      handle(e);
    } finally {
      setSaving(false);
    }
  };

  const updateInquiry = async (id: string, patch: { read?: boolean; delete?: boolean }) => {
    if (!data) return;
    try {
      const res = await postJson<{ inquiries: Inquiry[] }>("/api/admin.php?action=inquiry", { id, ...patch }, true);
      setData({ ...data, inquiries: res.inquiries });
      if (patch.delete) say("Inquiry deleted");
    } catch (e) {
      handle(e);
    }
  };

  const logout = async () => {
    if (dirty && !confirm("You have unsaved changes. Sign out anyway?")) return;
    await postJson("/api/admin.php?action=logout", {}).catch(() => null);
    setData(null);
    setDraft(null);
    setAuth("out");
  };

  const vars = useMemo(() => themeVars(theme, accent, glassBlur, glassTint), [theme, accent, glassBlur, glassTint]);
  const unread = data?.inquiries.filter((q) => !q.read).length ?? 0;
  const current = VIEWS.find((v) => v.id === view)!;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`hv-root relative isolate min-h-[100dvh] w-full overflow-x-clip lg:h-[100dvh] lg:overflow-hidden ${className}`} style={vars} data-theme={theme}>
        <style>{STYLES}</style>

        {/* the backdrop behind the glass */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="hv-drift absolute -top-[20%] -left-[10%] size-[60vmax] rounded-full opacity-40 blur-[110px]" style={{ background: "var(--hv-accent)" }} />
          <div className="hv-drift absolute -right-[15%] -bottom-[25%] size-[55vmax] rounded-full opacity-30 blur-[110px]" style={{ background: "#4f7cff", animationDelay: "-8s" }} />
          <div className="hv-drift absolute top-[30%] left-[35%] size-[30vmax] rounded-full opacity-25 blur-[100px]" style={{ background: "#63cc87", animationDelay: "-14s" }} />
          <div className="absolute right-[4%] bottom-[6%] opacity-[0.07]"><SwirlMark variant={theme === "dark" ? "light" : "dark"} size={420} /></div>
        </div>

        {auth === "loading" && <div className="grid min-h-[100dvh] place-items-center"><Loader2 className="size-7 animate-spin opacity-60" /></div>}
        {auth === "out" && <Login configured={configured} onDone={load} />}

        {auth === "in" && data && draft && (
          <div className="relative mx-auto flex w-full max-w-7xl flex-col px-3 pt-4 pb-5 sm:px-5 sm:pt-5 lg:h-full lg:pt-4 lg:pr-8 lg:pb-5 lg:pl-[112px] 2xl:max-w-[100rem]">
            {/* browser-style top bar */}
            <div className="relative z-20 mb-3 flex shrink-0 items-center justify-between gap-2 sm:gap-3.5 lg:justify-center">
              <div className="hv-chrome hv-noscroll flex max-w-full items-center overflow-x-auto rounded-full p-1.5 lg:hidden">
                <ViewNav view={view} setView={setView} uid={uid} vertical={false} badges={{ inquiries: unread }} />
              </div>
              <div className="hv-chrome hidden h-[52px] min-w-0 flex-[0_1_420px] items-center justify-center gap-1.5 rounded-full px-4 text-[13.5px] font-semibold sm:flex" style={{ background: "var(--hv-addr)" }}>
                <Lock className="hv-muted size-[13px] shrink-0" aria-hidden="true" />
                <span className="shrink-0">099studios</span>
                <span className="hv-muted truncate">/ admin / {slugify(current.label)}</span>
              </div>
              <div className="hv-chrome flex items-center gap-1 rounded-full p-1.5">
                <motion.button type="button" onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} whileTap={{ scale: 0.9 }} className="grid size-10 place-items-center overflow-hidden rounded-full" style={{ background: "var(--hv-card2)" }}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={theme} initial={{ y: 16, opacity: 0, rotate: -40 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -16, opacity: 0, rotate: 40 }} transition={{ duration: 0.25 }}>
                      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
                <button type="button" onClick={logout} aria-label="Sign out" className="hv-hover grid size-10 place-items-center rounded-full"><LogOut className="size-5" /></button>
              </div>
            </div>

            <div className="relative lg:min-h-0 lg:flex-1">
              {/* floating pill nav */}
              <aside className="absolute top-1/2 right-full z-20 mr-5 hidden -translate-y-1/2 flex-col gap-4 lg:flex">
                <div className="hv-chrome rounded-full p-2"><ViewNav view={view} setView={setView} uid={uid} vertical badges={{ inquiries: unread }} /></div>
              </aside>

              <main className="hv-glass relative rounded-[30px] p-2 pb-[70px] sm:rounded-[36px] sm:p-3 sm:pb-[70px] lg:flex lg:h-full lg:flex-col lg:pb-2.5">
                <h1 className="sr-only">099 Studios admin: {current.label}</h1>
                <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 top-3 z-40 flex justify-center px-4">
                  <AnimatePresence>
                    {toast && (
                      <motion.span key={toast.id} initial={{ opacity: 0, y: -12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}
                        className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[13.5px] font-semibold" style={{ background: "var(--hv-glass-solid)", boxShadow: "inset 0 0 0 1px var(--hv-line2), var(--hv-shadow-lg)" }}>
                        <Check className="size-4" style={{ color: "var(--hv-accent-text)" }} />{toast.text}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <header className="hv-card flex shrink-0 items-center gap-3 rounded-[24px] p-2 pr-3 sm:p-2.5 sm:pr-3.5">
                  <span className="relative grid h-14 w-16 shrink-0 place-items-center rounded-[15px] sm:h-16 sm:w-[74px]" style={{ background: "var(--hv-accent-fill)" }}>
                    <SwirlMark variant="light" size={34} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[17px] font-semibold tracking-[-0.01em]">{current.label}</p>
                    <p className="hv-muted flex items-center gap-1.5 truncate text-xs">
                      <i className={`size-1.5 shrink-0 rounded-full ${unread ? "hv-live bg-[#ff5a4f]" : "bg-[#63cc87]"}`} aria-hidden="true" />
                      <span className="truncate">{unread} new {unread === 1 ? "inquiry" : "inquiries"} · assistant {data.settings.enabled ? "on" : "off"} · email {data.mail.configured ? "ready" : "not set up"}</span>
                    </p>
                  </div>
                  <Logo variant={theme === "dark" ? "light" : "dark"} className="hidden md:block" style={{ height: 26, width: "auto" }} />
                </header>

                <div className="hv-scroll @container/hvwin px-0.5 pt-3 pb-1 lg:-mr-1.5 lg:min-h-0 lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto lg:pr-1.5 lg:pb-[84px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                      {view === "overview" && <OverviewView data={data} draft={draft} go={setView} />}
                      {view === "inquiries" && <InquiriesView items={data.inquiries} onUpdate={updateInquiry} uid={uid} />}
                      {view === "builds" && <BuildsView draft={draft} edit={edit} />}
                      {view === "testimonials" && <TestimonialsView draft={draft} edit={edit} />}
                      {view === "content" && <ContentView draft={draft} edit={edit} />}
                      {view === "ai" && <AiView data={data} say={say} onSaved={(settings, knowledge) => setData({ ...data, settings, knowledge })} />}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* unsaved changes bar */}
                <AnimatePresence>
                  {dirty && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={SPRING}
                      className="hv-dock absolute inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-full p-1.5 pl-5 sm:inset-x-auto sm:right-4 sm:bottom-4">
                      <span className="text-[13.5px] font-semibold">Unsaved changes</span>
                      <button type="button" onClick={() => setDraft(structuredClone(data.content))} className="hv-btn hv-sec ml-auto h-9">Discard</button>
                      <button type="button" onClick={save} disabled={saving} className="hv-btn hv-pri h-9">{saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>

              {/* dock: jump to the live landing pages */}
              {!dirty && (
                <nav aria-label="Live pages" className="hv-dock sticky bottom-3 z-30 mx-auto -mt-[58px] flex w-fit max-w-full items-center rounded-full p-1.5 sm:bottom-5 lg:absolute lg:bottom-4 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2">
                  <span className="hv-muted hidden px-3 text-[12.5px] font-semibold sm:inline">View site</span>
                  {pages.map((p) => (
                    <a key={p.href} href={p.href} target="_blank" rel="noreferrer" className="hv-hover inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold sm:h-[46px] sm:px-5">
                      {p.label} <ExternalLink className="hv-muted size-3.5" />
                    </a>
                  ))}
                </nav>
              )}
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
