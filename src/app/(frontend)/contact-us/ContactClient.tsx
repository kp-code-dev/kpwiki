'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import gamesCollage from '@/assets/games-college.png'
import {
  FiCheckCircle,
  FiClock,
  FiCompass,
  FiHelpCircle,
  FiMail,
  FiMessageSquare,
  FiSend,
  FiShield,
} from 'react-icons/fi'

export function ContactClient() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState('Report Missing Game')
  const [missingGameTitle, setMissingGameTitle] = useState('')
  const [platform, setPlatform] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const paramTopic = new URLSearchParams(window.location.search).get('topic')
    if (paramTopic) {
      setTopic(paramTopic)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim() || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          missingGameTitle: missingGameTitle.trim(),
          platform: platform.trim(),
          message: message.trim(),
        }),
      })

      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Unable to send message right now.')
      }

      setSubmitted(true)
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-20">
        <Image
          src={gamesCollage}
          alt="Contact KPWiki"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            GET IN TOUCH
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tight sm:text-5xl">
            CONTACT <span className="text-red-500">KPWIKI</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Have a question, want to request a new game or walkthrough guide, or need to report a
            data correction? Send us a message below.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto mt-12 grid max-w-[1440px] grid-cols-1 items-start gap-8 px-6 md:px-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Contact Form Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-10">
          <h2 className="mb-2 flex items-center gap-2.5 text-lg font-black uppercase tracking-wider text-white">
            <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
            <FiMessageSquare className="text-red-500" />
            Send a Message
          </h2>
          <p className="mb-7 text-sm text-gray-400">
            Fill out the form below and our editorial or support team will get back to you within
            24–48 hours.
          </p>

          {submitted ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
              <FiCheckCircle className="mx-auto mb-4 text-4xl text-emerald-400" />
              <h3 className="text-xl font-black text-white">Message Received!</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-300">
                Thank you, <strong className="text-white">{name}</strong>. Our team has logged your{' '}
                <strong className="text-emerald-400">{topic}</strong> inquiry and will respond to{' '}
                <strong className="text-white">{email}</strong> shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setError(null)
                  setName('')
                  setEmail('')
                  setMissingGameTitle('')
                  setPlatform('')
                  setMessage('')
                }}
                className="mt-6 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-300">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Subject / Topic *
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm text-white outline-none transition focus:border-red-500"
                >
                  <option value="Report Missing Game">Report a Missing Game</option>
                  <option value="Request a Game / Guide">Request a Game or Walkthrough Guide</option>
                  <option value="Report an Issue / Correction">
                    Report a Database Correction or Bug
                  </option>
                  <option value="Contribute to KPWiki">Apply to Contribute Guides</option>
                  <option value="Copyright / DMCA Inquiry">Copyright / DMCA Inquiry</option>
                  <option value="General Inquiry">General Feedback &amp; Questions</option>
                </select>
              </div>

              {(topic === 'Report Missing Game' || topic === 'Request a Game / Guide') && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-300">
                      Game Title
                    </label>
                    <input
                      type="text"
                      value={missingGameTitle}
                      onChange={(e) => setMissingGameTitle(e.target.value)}
                      placeholder="e.g. GTA VI, Hollow Knight: Silksong"
                      className="w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-300">
                      Platform(s)
                    </label>
                    <input
                      type="text"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value)}
                      placeholder="e.g. PC, PS5, Switch"
                      className="w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Message / Details *
                </label>
                <textarea
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us the game title, guide request, or question in detail..."
                  className="w-full rounded-xl border border-white/10 bg-[#090c12] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-400">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2.5 rounded-xl bg-red-600 px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                <FiSend size={15} />
                {submitting ? 'SENDING...' : 'SEND MESSAGE'}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar Contact Channels */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6">
            <h3 className="mb-4 text-xs font-black uppercase tracking-widest text-white">
              DIRECT CHANNELS
            </h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                  <FiMail size={18} />
                </div>
                <div>
                  <p className="font-bold text-white">General &amp; Editorial</p>
                  <p className="text-xs text-gray-400">support@kpwiki.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                  <FiShield size={18} />
                </div>
                <div>
                  <p className="font-bold text-white">Privacy &amp; DMCA Agent</p>
                  <p className="text-xs text-gray-400">legal@kpwiki.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
                  <FiClock size={18} />
                </div>
                <div>
                  <p className="font-bold text-white">Response Time</p>
                  <p className="text-xs text-gray-400">Usually within 24–48 business hours</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white">
              <FiHelpCircle className="text-red-500" size={15} />
              LOOKING FOR QUICK ANSWERS?
            </h3>
            <p className="text-xs leading-6 text-gray-400">
              Check our FAQs or Help Center for instant answers about game data, IGDB ratings, and
              policies.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/faqs"
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/50 hover:text-white"
              >
                <span>Browse FAQs</span>
                <span className="text-red-500">→</span>
              </Link>
              <Link
                href="/help-center"
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/50 hover:text-white"
              >
                <span>Visit Help Center</span>
                <span className="text-red-500">→</span>
              </Link>
              <Link
                href="/guides"
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/50 hover:text-white"
              >
                <span className="flex items-center gap-1.5">
                  <FiCompass className="text-red-500" /> Explore Gaming Guides
                </span>
                <span className="text-red-500">→</span>
              </Link>
            </div>
          </div>
        </aside>
      </section>
    </main>
  )
}
