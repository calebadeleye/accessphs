'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import { Check, CheckCheck, Loader2, MessageCircle, RotateCcw, Send, X } from 'lucide-react'
import { sendSupportMessage } from '@/lib/actions'
import { site } from '@/lib/site'

/**
 * A conversational support panel (audit §6). The visitor asks their question first, in their own words;
 * contact details are asked for only once, when we need somewhere to send the reply.
 * It says plainly that people answer (not AI), when, and how.
 */

type Msg = {
  id: string
  from: 'team' | 'me'
  text: string
  status?: 'sending' | 'sent' | 'failed'
}

type Stored = { messages: Msg[]; conversationId?: string; name?: string; email?: string; topic?: string }

const KEY = 'aphs-support-chat'
const topics = ['Book a demo', 'Pricing', 'Help with my facility’s system', 'An invoice or payment', 'Careers', 'Something else']

const greeting: Msg = {
  id: 'hello',
  from: 'team',
  text: 'Hi, this is the Access PHS team. Ask us anything about our products, pricing, or your facility’s system.'
}

/** Office hours: Monday to Friday, 09:00 to 18:00 West Africa Time (UTC+1). */
function isOfficeOpen(now = new Date()) {
  const wat = new Date(now.getTime() + (now.getTimezoneOffset() + 60) * 60000)
  const d = wat.getDay()
  const h = wat.getHours()
  return d >= 1 && d <= 5 && h >= 9 && h < 18
}

export function SupportChat() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<Stored>({ messages: [greeting] })
  const [draft, setDraft] = useState('')
  const [askContact, setAskContact] = useState(false)
  const [pendingText, setPendingText] = useState<string | null>(null)
  const [contactError, setContactError] = useState<string | null>(null)
  const [online, setOnline] = useState<boolean | null>(null)
  const [isPending, startTransition] = useTransition()
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)

  const restored = useRef(false)

  // Restore this tab's conversation and check office hours when the panel opens (not on every page load).
  const openPanel = useCallback(() => {
    if (!restored.current) {
      restored.current = true
      try {
        const saved = sessionStorage.getItem(KEY)
        if (saved) setState(JSON.parse(saved))
      } catch {}
    }
    setOnline(isOfficeOpen())
    setOpen(true)
  }, [])

  useEffect(() => {
    window.addEventListener('aphs:open-chat', openPanel)
    return () => window.removeEventListener('aphs:open-chat', openPanel)
  }, [openPanel])

  useEffect(() => {
    if (!restored.current) return
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state))
    } catch {}
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [state, askContact])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        launcherRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const push = (m: Msg) => setState(s => ({ ...s, messages: [...s.messages, m] }))
  const patch = (id: string, p: Partial<Msg>) => setState(s => ({ ...s, messages: s.messages.map(m => (m.id === id ? { ...m, ...p } : m)) }))

  function deliver(id: string, text: string, who: { name: string; email: string }, website = '') {
    startTransition(async () => {
      const res = await sendSupportMessage({
        topic: state.topic ?? 'General',
        message: text,
        name: who.name,
        email: who.email,
        conversationId: state.conversationId,
        website
      })
      if (!res.ok) {
        patch(id, { status: 'failed' })
        push({ id: `err-${Date.now()}`, from: 'team', text: res.message })
        return
      }
      patch(id, { status: 'sent' })
      const firstDelivery = !state.conversationId
      setState(s => ({ ...s, conversationId: res.conversationId ?? s.conversationId }))
      if (firstDelivery) {
        push({
          id: `ack-${Date.now()}`,
          from: 'team',
          text: `Got it, ${who.name.split(' ')[0]}. ${
            isOfficeOpen() ? 'Someone from the team will reply shortly' : 'Our office is closed now, so we’ll reply first thing next business day'
          }, by email to ${who.email}. You can keep adding details here.`
        })
      }
    })
  }

  function onSend(e?: React.FormEvent) {
    e?.preventDefault()
    const text = draft.trim()
    if (!text || isPending) return
    setDraft('')
    if (!state.email) {
      // First message: show it, then ask where to reply. Nothing is sent until we have an address.
      push({ id: `me-${Date.now()}`, from: 'me', text, status: 'sending' })
      setPendingText(text)
      setAskContact(true)
      return
    }
    const id = `me-${Date.now()}`
    push({ id, from: 'me', text, status: 'sending' })
    deliver(id, text, { name: state.name ?? '', email: state.email })
  }

  function onContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const name = String(fd.get('name') ?? '').trim()
    const email = String(fd.get('email') ?? '').trim()
    if (name.length < 2) return setContactError('Add your name so we know who we’re talking to.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setContactError('That email doesn’t look right.')
    setContactError(null)
    setAskContact(false)
    setState(s => ({ ...s, name, email }))
    const pendingMsg = [...state.messages].reverse().find(m => m.from === 'me' && m.status === 'sending')
    if (pendingMsg && pendingText) deliver(pendingMsg.id, pendingText, { name, email }, String(fd.get('hp_field_x9') ?? ''))
    setPendingText(null)
  }

  function retry(m: Msg) {
    if (!state.email) return
    patch(m.id, { status: 'sending' })
    deliver(m.id, m.text, { name: state.name ?? '', email: state.email })
  }

  const hasConversation = state.messages.some(m => m.from === 'me')

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openPanel())}
        aria-expanded={open}
        aria-controls="support-chat"
        className={`fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-50 inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-navy font-semibold max-sm:w-14 sm:pl-4 sm:pr-5 text-white shadow-[var(--shadow-float)] transition-transform hover:-translate-y-0.5 sm:right-6 lg:bottom-6 ${
          open ? 'max-sm:hidden' : ''
        }`}
      >
        {open ? <X className="size-5" aria-hidden /> : <MessageCircle className="size-5" aria-hidden />}
        <span className="max-sm:sr-only">{open ? 'Close' : 'Questions? Ask us'}</span>
      </button>

      <section
        id="support-chat"
        role="dialog"
        aria-modal="false"
        aria-label="Message the Access PHS team"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 z-[60] flex h-[min(88dvh,40rem)] flex-col overflow-hidden rounded-t-[1.75rem] bg-surface shadow-[var(--shadow-float)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[24rem] sm:rounded-[1.75rem]"
      >
        <header className="bg-navy px-5 pb-4 pt-5 text-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold">Message our team</p>
              <p className="mt-1 flex items-center gap-2 text-[0.82rem] text-white/75">
                <span className={`size-2 rounded-full ${online ? 'bg-accent-bright' : 'bg-white/40'}`} aria-hidden />
                {online === null ? 'Checking hours…' : online ? 'Team online now' : 'Office closed, we reply next business day'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                launcherRef.current?.focus()
              }}
              className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              aria-label="Close chat"
            >
              <X className="size-5" />
            </button>
          </div>
          <p className="mt-3 rounded-xl bg-white/8 px-3 py-2 text-[0.78rem] leading-relaxed text-white/80">
            Answered by people at Access PHS, not AI. {site.hours}. Replies come by email {site.responseTime}.
          </p>
        </header>

        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
          {state.messages.map(m => (
            <div key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[85%]">
                <p
                  className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[0.93rem] leading-relaxed ${
                    m.from === 'me' ? 'rounded-br-md bg-navy text-white' : 'rounded-bl-md bg-white text-ink shadow-[0_1px_2px_rgb(0_0_0/0.06)]'
                  }`}
                >
                  {m.text}
                </p>
                {m.from === 'me' && m.status ? (
                  <p className="mt-1 flex items-center justify-end gap-1 text-[0.72rem] text-muted">
                    {m.status === 'sending' && (askContact ? 'Waiting for your email' : <><Loader2 className="size-3 animate-spin" aria-hidden /> Sending</>)}
                    {m.status === 'sent' && (
                      <>
                        <CheckCheck className="size-3.5 text-ok" aria-hidden /> Delivered to our team
                      </>
                    )}
                    {m.status === 'failed' && (
                      <button type="button" onClick={() => retry(m)} className="inline-flex items-center gap-1 font-semibold text-alert underline">
                        <RotateCcw className="size-3" aria-hidden /> Not sent. Retry
                      </button>
                    )}
                  </p>
                ) : null}
              </div>
            </div>
          ))}

          {!hasConversation && (
            <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Suggested topics">
              {topics.map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setState(s => ({ ...s, topic: t }))
                    inputRef.current?.focus()
                  }}
                  className={`rounded-full border px-3 py-1.5 text-[0.82rem] font-medium transition-colors ${
                    state.topic === t ? 'border-navy bg-navy text-white' : 'border-line bg-white hover:border-ink/40'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          {askContact && (
            <div className="flex justify-start">
              <form onSubmit={onContact} className="w-[85%] space-y-2.5 rounded-2xl rounded-bl-md bg-white p-4 shadow-[0_1px_2px_rgb(0_0_0/0.06)]" noValidate>
                <p className="text-[0.93rem] leading-relaxed">Thanks! Where should we send our reply?</p>
                <input name="name" autoComplete="name" placeholder="Your name" aria-label="Your name" className="h-11 w-full rounded-xl border border-line px-3 text-base focus:border-ink focus:outline-none" />
                <input name="email" type="email" inputMode="email" autoComplete="email" placeholder="Email address" aria-label="Email address" className="h-11 w-full rounded-xl border border-line px-3 text-base focus:border-ink focus:outline-none" />
                <input name="hp_field_x9" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" aria-hidden className="hidden" />
                {contactError ? <p className="text-sm font-medium text-alert">{contactError}</p> : null}
                <button type="submit" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy text-sm font-semibold text-white">
                  <Check className="size-4" aria-hidden /> Send my message
                </button>
                <p className="text-[0.72rem] text-muted">Used only to reply to you. See our privacy notice.</p>
              </form>
            </div>
          )}
        </div>

        <form onSubmit={onSend} className="border-t border-line bg-white p-3">
          <div className="flex items-end gap-2">
            <label htmlFor="chat-input" className="sr-only">
              Your message
            </label>
            <textarea
              id="chat-input"
              ref={inputRef}
              rows={1}
              value={draft}
              disabled={askContact}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  onSend()
                }
              }}
              placeholder={askContact ? 'Add your email above first' : state.topic ? `${state.topic}: tell us a little more…` : 'Type your question…'}
              className="max-h-32 min-h-12 flex-1 resize-none rounded-2xl border border-line bg-canvas/50 px-4 py-3 text-base focus:border-ink focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isPending || askContact}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-navy text-white disabled:opacity-40"
              aria-label="Send message"
            >
              {isPending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
            </button>
          </div>
          <p className="mt-2 px-1 text-[0.72rem] text-muted">
            Prefer to call? <a href={site.phoneHref} className="font-semibold text-ink underline">{site.phone}</a> or{' '}
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline">
              WhatsApp
            </a>
          </p>
        </form>
      </section>
    </>
  )
}
