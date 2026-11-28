import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import AiMascotInput from '@/components/ui/ai-mascot-input'
import { postJson, ApiError } from '@/lib/api'
import { SwirlMark } from './brand'

type Turn = { role: 'user' | 'assistant'; content: string; error?: boolean }

/**
 * Floating assistant. Answers come from /api/chat.php (knowledge doc + site content,
 * OpenRouter with Gemini as fallback), configured in /admin → AI.
 */
export default function ChatWidget({ botName = '099 Assistant', accent }: { botName?: string; accent: string }) {
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [turns])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const ask = async (prompt: string) => {
    const history = turns.filter(t => !t.error).map(({ role, content }) => ({ role, content }))
    setTurns(t => [...t, { role: 'user', content: prompt }])
    try {
      const res = await postJson<{ reply: string }>('/api/chat.php', { message: prompt, history })
      setTurns(t => [...t, { role: 'assistant', content: res.reply }])
    } catch (err) {
      setTurns(t => [...t, { role: 'assistant', content: (err as ApiError).message, error: true }])
    }
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role='dialog'
            aria-label={`Chat with ${botName}`}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className='fixed right-3 bottom-24 z-[90] flex max-h-[min(640px,calc(100svh-120px))] w-[min(400px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] border border-black/10 bg-[#f7f6f3] text-zinc-900 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.55)] sm:right-6'
            style={{ fontFamily: "'Inter Tight', ui-sans-serif, system-ui, sans-serif" }}
          >
            <header className='flex items-center gap-3 border-b border-black/5 px-4 py-3'>
              <span className='grid size-9 place-items-center rounded-xl bg-white shadow-sm'>
                <SwirlMark size={22} />
              </span>
              <div className='min-w-0 flex-1'>
                <p className='truncate text-[15px] font-semibold'>{botName}</p>
                <p className='text-xs text-zinc-500'>Answers from Miguel's notes · may be imperfect</p>
              </div>
              <button type='button' onClick={() => setOpen(false)} aria-label='Close chat' className='grid size-9 place-items-center rounded-full hover:bg-black/5'>
                <X className='size-5' />
              </button>
            </header>

            <div ref={listRef} className='flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4' aria-live='polite'>
              {turns.length === 0 && (
                <div className='flex flex-col gap-2'>
                  {['What is Vendl?', 'What kind of projects do you take on?', 'How do I start a project?'].map(q => (
                    <button key={q} type='button' onClick={() => ask(q)} className='self-start rounded-full border border-black/10 bg-white px-3.5 py-2 text-left text-[13.5px] font-medium hover:border-black/25'>
                      {q}
                    </button>
                  ))}
                </div>
              )}
              {turns.map((t, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap ${
                    t.role === 'user' ? 'self-end text-white' : t.error ? 'self-start border border-red-200 bg-red-50 text-red-800' : 'self-start bg-white shadow-sm'
                  }`}
                  style={t.role === 'user' ? { background: accent } : undefined}
                >
                  {t.content}
                </div>
              ))}
            </div>

            <div className='border-t border-black/5 p-3'>
              <AiMascotInput
                title={`Ask ${botName}`}
                subtitle='About Miguel, Vendl or a project'
                showWelcome={turns.length === 0}
                placeholder='Ask about Vendl, builds, availability…'
                showModelPicker={false}
                enableAttachments={false}
                enableWebSearch={false}
                onSubmit={d => ask(d.prompt)}
                className='!rounded-2xl !p-3'
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type='button'
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Close chat' : `Chat with ${botName}`}
        aria-expanded={open}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.94 }}
        className='fixed right-3 bottom-5 z-[90] flex h-14 items-center gap-2.5 rounded-full bg-white py-2 pr-5 pl-2 text-[15px] font-semibold text-zinc-900 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.5)] ring-1 ring-black/10 sm:right-6'
        style={{ fontFamily: "'Inter Tight', ui-sans-serif, system-ui, sans-serif" }}
      >
        <span className='grid size-10 place-items-center rounded-full' style={{ background: accent }}>
          {open ? <X className='size-5 text-white' /> : <SwirlMark variant='light' size={24} />}
        </span>
        {open ? 'Close' : 'Ask me'}
      </motion.button>
    </>
  )
}
