'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FiImage, FiMaximize2, FiPause, FiPlay, FiX } from 'react-icons/fi'

const SLIDE_DURATION_MS = 3500

export function GameScreenshotsGallery({
  screenshots,
  title,
}: {
  screenshots: string[]
  title: string
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragStartXRef = useRef<number | null>(null)
  const dragScrollLeftRef = useRef(0)
  const didDragRef = useRef(false)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!track || screenshots.length === 0) return
      const clamped = (index + screenshots.length) % screenshots.length
      const child = track.children[clamped] as HTMLElement | undefined
      if (child) {
        const targetLeft = child.offsetLeft - (track.clientWidth - child.clientWidth) / 2
        track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
      }
      setActiveIndex(clamped)
      setProgress(0)
    },
    [screenshots.length],
  )

  useEffect(() => {
    if (!isPlaying || screenshots.length <= 1 || lightboxIndex !== null) {
      setProgress(0)
      return
    }

    const start = performance.now()
    const interval = setInterval(() => {
      const elapsed = performance.now() - start
      const pct = Math.min(100, (elapsed / SLIDE_DURATION_MS) * 100)
      setProgress(pct)
      if (elapsed >= SLIDE_DURATION_MS) {
        clearInterval(interval)
        scrollToSlide((activeIndex + 1) % screenshots.length)
      }
    }, 30)

    return () => clearInterval(interval)
  }, [isPlaying, activeIndex, screenshots.length, lightboxIndex, scrollToSlide])

  if (!screenshots.length) return null

  const handleTrackScroll = () => {
    const track = trackRef.current
    if (!track) return
    const center = track.scrollLeft + track.clientWidth / 2
    let closestIdx = 0
    let closestDist = Infinity

    Array.from(track.children).forEach((el, idx) => {
      const child = el as HTMLElement
      const childCenter = child.offsetLeft + child.clientWidth / 2
      const dist = Math.abs(center - childCenter)
      if (dist < closestDist) {
        closestDist = dist
        closestIdx = idx
      }
    })

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx)
      setProgress(0)
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track) return
    dragStartXRef.current = e.clientX
    dragScrollLeftRef.current = track.scrollLeft
    didDragRef.current = false
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (!track || dragStartXRef.current === null) return
    const dx = e.clientX - dragStartXRef.current
    if (Math.abs(dx) > 5) didDragRef.current = true
    track.scrollLeft = dragScrollLeftRef.current - dx
  }

  const endDrag = () => {
    dragStartXRef.current = null
    setIsDragging(false)
  }

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-5 sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
            <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
            <FiImage className="text-red-500" />
            Media &amp; Screenshots
          </h2>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-gray-400">
            {activeIndex + 1} / {screenshots.length}
          </span>
        </div>

        {/* Apple-Style Horizontal Peek Carousel (X-Axis Swipe & Drag) */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onPointerCancel={endDrag}
          className={`flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-grab scroll-smooth'
          }`}
        >
          {screenshots.map((url, idx) => {
            const isActive = idx === activeIndex
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => {
                  if (didDragRef.current) return
                  setLightboxIndex(idx)
                }}
                aria-label={`Open screenshot ${idx + 1} in fullscreen`}
                className={`group relative aspect-video w-[88%] shrink-0 snap-center overflow-hidden rounded-2xl border bg-black transition-all duration-300 sm:w-[76%] lg:w-[70%] ${
                  isActive
                    ? 'border-white/25 opacity-100 shadow-2xl'
                    : 'border-white/10 opacity-65 hover:opacity-90'
                }`}
              >
                <Image
                  src={url}
                  alt={`${title} screenshot ${idx + 1}`}
                  fill
                  loading={idx <= 1 ? 'eager' : 'lazy'}
                  quality={75}
                  sizes="(max-width: 640px) 88vw, (max-width: 1024px) 76vw, 680px"
                  draggable={false}
                  className="pointer-events-none object-cover transition duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm transition group-hover:border-red-500 group-hover:bg-red-600">
                  <FiMaximize2 size={12} />
                  Expand
                </span>
              </button>
            )
          })}
        </div>

        {/* Bottom Apple-Style Pill Bar (Play/Pause + Progress-Fill Indicators) */}
        {screenshots.length > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white transition hover:border-red-500 hover:bg-red-600"
            >
              {isPlaying ? <FiPause size={14} /> : <FiPlay size={14} />}
            </button>

            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5">
              {screenshots.map((_, idx) => {
                const isActive = idx === activeIndex
                return (
                  <button
                    key={`pill-${idx}`}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Go to screenshot ${idx + 1}`}
                    className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                      isActive ? 'w-10 bg-white/25' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-white"
                        style={{
                          width: isPlaying ? `${progress}%` : '100%',
                          transition: isPlaying ? 'width 30ms linear' : 'width 200ms ease',
                        }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>

      {/* Fullscreen Lightbox Modal with Full Viewport Blur via Portal */}
      {lightboxIndex !== null &&
        screenshots[lightboxIndex] &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[9999] flex h-screen w-screen items-center justify-center bg-black/80 p-4 backdrop-blur-3xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close screenshot viewer"
              className="fixed right-5 top-5 z-10 rounded-full border border-white/20 bg-black/60 p-2.5 text-white backdrop-blur-md transition hover:border-red-500 hover:bg-red-600"
            >
              <FiX size={20} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative aspect-video w-full max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-black/90 shadow-2xl"
            >
              <Image
                src={screenshots[lightboxIndex]}
                alt={`${title} screenshot ${lightboxIndex + 1}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/75 px-4 py-1.5 text-xs font-bold text-gray-200 backdrop-blur-md">
              {lightboxIndex + 1} / {screenshots.length}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
