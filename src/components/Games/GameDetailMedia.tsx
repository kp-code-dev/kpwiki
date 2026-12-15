'use client'

import { CldImage } from 'next-cloudinary'
import Image from 'next/image'
import { useState } from 'react'
import { FiChevronLeft, FiChevronRight, FiImage, FiMaximize2, FiX } from 'react-icons/fi'
import { FaGamepad } from 'react-icons/fa'

export function GameBannerHeroImage({
  bannerUrl,
  cloudinaryPublicId,
  title,
}: {
  bannerUrl?: string | null
  cloudinaryPublicId?: string | null
  title: string
}) {
  if (bannerUrl) {
    return (
      <Image
        src={bannerUrl}
        alt={`${title} cover banner`}
        fill
        priority
        loading="eager"
        quality={100}
        sizes="100vw"
        className="object-cover object-center"
      />
    )
  }

  if (cloudinaryPublicId) {
    return (
      <CldImage
        src={cloudinaryPublicId}
        alt={`${title} cover banner`}
        fill
        priority
        sizes="100vw"
        crop="fill"
        gravity="auto"
        className="object-cover object-center"
      />
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1b0c10] via-[#0d121c] to-[#080a0f]">
      <FaGamepad className="text-7xl text-white/10" />
    </div>
  )
}

export function GameSidebarThumbnail({
  thumbnailUrl,
  cloudinaryPublicId,
  title,
}: {
  thumbnailUrl?: string | null
  cloudinaryPublicId?: string | null
  title: string
}) {
  if (cloudinaryPublicId && !thumbnailUrl) {
    return (
      <CldImage
        src={cloudinaryPublicId}
        alt={title}
        fill
        sizes="320px"
        crop="fill"
        gravity="auto"
        className="object-cover"
      />
    )
  }

  if (thumbnailUrl) {
    return (
      <Image
        src={thumbnailUrl}
        alt={title}
        fill
        sizes="320px"
        className="object-cover"
      />
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-white/5">
      <FaGamepad className="text-3xl text-white/20" />
    </div>
  )
}

export function GameScreenshotsGallery({
  screenshots,
  title,
}: {
  screenshots: string[]
  title: string
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (!screenshots.length) return null

  const showPrev = () => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + screenshots.length) % screenshots.length,
    )
  }

  const showNext = () => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % screenshots.length))
  }

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
            <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
            <FiImage className="text-red-500" />
            Media &amp; Screenshots
          </h2>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-gray-400">
            {screenshots.length} {screenshots.length === 1 ? 'Screenshot' : 'Screenshots'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {screenshots.map((url, idx) => (
            <button
              key={`${url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-black/60 text-left transition hover:border-red-500/70"
            >
              <Image
                src={url}
                alt={`${title} screenshot ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                className="object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <FiMaximize2 size={12} />
                  View
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {activeIndex !== null && screenshots[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close screenshot viewer"
            className="absolute right-5 top-5 z-10 rounded-full border border-white/15 bg-white/10 p-2.5 text-white transition hover:bg-red-500"
          >
            <FiX size={22} />
          </button>

          {screenshots.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  showPrev()
                }}
                aria-label="Previous screenshot"
                className="absolute left-4 z-10 rounded-full border border-white/15 bg-white/10 p-3 text-white transition hover:bg-red-500 sm:left-8"
              >
                <FiChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  showNext()
                }}
                aria-label="Next screenshot"
                className="absolute right-4 z-10 rounded-full border border-white/15 bg-white/10 p-3 text-white transition hover:bg-red-500 sm:right-8"
              >
                <FiChevronRight size={24} />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl"
          >
            <Image
              src={screenshots[activeIndex]}
              alt={`${title} screenshot ${activeIndex + 1}`}
              fill
              sizes="100vw"
              className="object-contain"
            />
            <div className="absolute bottom-3 right-4 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-gray-200">
              {activeIndex + 1} / {screenshots.length}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
