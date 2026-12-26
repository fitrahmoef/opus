'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { TigerLogo } from '@/components/TigerLogo'
import type { AskReply } from '@/lib/ask'

/** Di halaman ini sudut bawah layar dipakai joystick dan panel 3D, atau khusus kurator. */
const HIDDEN_ON = ['/jelajah', '/perpustakaan', '/kurator']
const EXAMPLES = ['Apa itu Dalihan Na Tolu?', 'Cerita rakyat dari Papua', 'Opus ini untuk apa?']
const HISTORY_LENGTH = 6

interface Message {
  role: 'user' | 'assistant'
  text: string
  sources?: AskReply['sources']
}

async function requestReply(question: string, useAi: boolean, currentPath: string, messages: Message[]) {
  const history = messages.slice(-HISTORY_LENGTH).map(({ role, text }) => ({ role, text: text.slice(0, 2000) }))
  const response = await fetch('/api/tanya', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, useAi, currentPath, history }),
  })
  if (!response.ok) throw new Error(`Tanya jawab gagal: ${response.status}`)
  return (await response.json()) as AskReply
}

export function AskTiger() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [useAi, setUseAi] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)
  const launcher = useRef<HTMLButtonElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) input.current?.focus()
  }, [isOpen])

  useEffect(() => {
    // Pertanyaan terakhir ditaruh di atas supaya jawaban panjang terbaca dari awal.
    const box = log.current
    const question = [...(box?.querySelectorAll('.ask-user') ?? [])].at(-1)
    if (!box || !question) return
    box.scrollTop += question.getBoundingClientRect().top - box.getBoundingClientRect().top - 16
  }, [messages, isWaiting])

  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null

  const close = () => {
    setIsOpen(false)
    launcher.current?.focus()
  }

  const ask = async (text: string) => {
    const question = text.trim()
    if (question.length < 2 || isWaiting) return
    setDraft('')
    setIsWaiting(true)
    setMessages([...messages, { role: 'user', text: question }])
    const reply = await requestReply(question, useAi, pathname, messages).catch(() => ({
      answer: 'Sambungannya terputus. Coba kirim lagi sebentar lagi.',
      sources: [],
    }))
    setMessages((current) => [...current, { role: 'assistant', text: reply.answer, sources: reply.sources }])
    setIsWaiting(false)
  }

  return (
    <div className="ask">
      {isOpen && (
        <section
          className="ask-panel"
          role="dialog"
          aria-label="Tanya Harimau Opus"
          onKeyDown={(event) => event.key === 'Escape' && close()}
        >
          <header>
            <TigerLogo />
            <h2>Tanya Harimau</h2>
            <button type="button" onClick={close}>
              Tutup
            </button>
          </header>

          <label className="ask-mode">
            <input type="checkbox" checked={useAi} onChange={(event) => setUseAi(event.target.checked)} />
            Jawab dengan AI Gemini (18 tahun ke atas)
          </label>
          <div className="ask-log" role="log" aria-live="polite" ref={log}>
            {messages.length === 0 && (
              <div className="ask-examples">
                <p>Halo, saya Harimau Opus. Tanya soal budaya daerah atau situs ini.</p>
                {EXAMPLES.map((example) => (
                  <button type="button" key={example} onClick={() => ask(example)}>
                    {example}
                  </button>
                ))}
              </div>
            )}
            {messages.map((message, index) => (
              <div key={index} className={`ask-message ask-${message.role}`}>
                <p>{message.text}</p>
                {message.sources && message.sources.length > 0 && (
                  <ul aria-label="Halaman terkait">
                    {message.sources.map(({ title, href }) => (
                      <li key={href}>
                        <Link href={href} onClick={() => setIsOpen(false)}>
                          {title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {isWaiting && <p className="ask-waiting">Harimau membuka catatan…</p>}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              void ask(draft)
            }}
          >
            <label htmlFor="pertanyaan">Pertanyaanmu</label>
            <div>
              <input
                id="pertanyaan"
                ref={input}
                value={draft}
                maxLength={300}
                autoComplete="off"
                onChange={(event) => setDraft(event.target.value)}
              />
              <button className="button" disabled={isWaiting}>
                Kirim
              </button>
            </div>
            {useAi && (
              <p className="ask-note">
                Pertanyaan dikirim ke Google dan jawabannya bisa keliru.{' '}
                <Link href="/privasi" onClick={() => setIsOpen(false)}>
                  Privasi
                </Link>
              </p>
            )}
          </form>
        </section>
      )}
      <button
        type="button"
        className="ask-launcher"
        ref={launcher}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <TigerLogo />
        <span>Tanya</span>
      </button>
    </div>
  )
}
