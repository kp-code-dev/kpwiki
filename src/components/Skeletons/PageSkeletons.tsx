import React from 'react'

export function SkeletonBox({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gradient-to-r from-white/[0.04] via-white/[0.08] to-white/[0.04] ${className}`}
    />
  )
}

export function HomeSkeleton() {
  return (
    <div className="min-h-screen bg-[#05080c] text-white">
      {/* Hero Skeleton */}
      <section className="border-b border-white/10 bg-[#080b12]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid min-h-[520px] grid-cols-1 items-center gap-8 py-16 md:grid-cols-[1.2fr_0.8fr] lg:min-h-[580px]">
            <div className="space-y-5">
              <SkeletonBox className="h-3.5 w-48" />
              <div className="space-y-3">
                <SkeletonBox className="h-12 w-3/4 max-w-md" />
                <SkeletonBox className="h-12 w-2/3 max-w-sm bg-red-500/15" />
              </div>
              <div className="space-y-2 pt-1">
                <SkeletonBox className="h-4 w-full max-w-md" />
                <SkeletonBox className="h-4 w-4/5 max-w-sm" />
              </div>
              <div className="flex gap-3 pt-2">
                <SkeletonBox className="h-11 w-40 rounded-md bg-red-600/25" />
                <SkeletonBox className="h-11 w-36 rounded-md" />
              </div>
            </div>

            <div className="flex md:justify-end">
              <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-[#0d1118] p-4">
                <SkeletonBox className="mb-3 h-3.5 w-32 bg-red-500/20" />
                <SkeletonBox className="mb-3.5 aspect-video w-full rounded-xl" />
                <SkeletonBox className="h-5 w-3/4" />
                <SkeletonBox className="mt-2 h-3.5 w-1/2" />
                <SkeletonBox className="mt-3 h-4 w-20" />
                <SkeletonBox className="mt-4 h-3.5 w-28 bg-red-500/20" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Platform Skeleton */}
      <section className="border-b border-white/10 py-10">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <SkeletonBox className="h-5 w-44" />
            <SkeletonBox className="h-4 w-20" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] py-5"
              >
                <SkeletonBox className="h-7 w-7 rounded-md" />
                <SkeletonBox className="h-3.5 w-24" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Games Row Skeleton */}
      <section className="py-12">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <SkeletonBox className="h-5 w-36" />
            <SkeletonBox className="h-4 w-20" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="space-y-2.5">
                <SkeletonBox className="aspect-[3/4] w-full rounded-xl" />
                <SkeletonBox className="h-3.5 w-4/5" />
                <SkeletonBox className="h-3 w-10" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Rated Masterpieces Skeleton */}
      <section className="border-t border-white/10 bg-[#070a10] py-12">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <SkeletonBox className="h-5 w-48" />
            <SkeletonBox className="h-4 w-24" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1118]"
              >
                <SkeletonBox className="aspect-video w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <SkeletonBox className="h-4 w-3/4" />
                  <SkeletonBox className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export function GamesCatalogSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Left Sidebar Skeleton */}
          <aside className="order-2 space-y-7 lg:order-1">
            <div className="space-y-2">
              <SkeletonBox className="mb-3 h-4 w-28" />
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonBox key={i} className="h-10 w-full rounded-lg" />
              ))}
            </div>
            <div className="space-y-2.5">
              <SkeletonBox className="mb-3 h-4 w-24" />
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonBox key={i} className="h-5 w-4/5" />
              ))}
            </div>
            <div className="space-y-2.5">
              <SkeletonBox className="mb-3 h-4 w-20" />
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonBox key={i} className="h-5 w-3/4" />
              ))}
            </div>
          </aside>

          {/* Main Content Skeleton */}
          <section className="order-1 min-w-0 lg:order-2">
            {/* Hero Banner */}
            <div className="mb-6 rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-8 sm:px-8 sm:py-10">
              <SkeletonBox className="mb-2 h-3 w-40 bg-red-500/20" />
              <SkeletonBox className="h-9 w-56" />
              <SkeletonBox className="mt-3 h-4 w-full max-w-lg" />
            </div>

            {/* Search & Controls */}
            <div className="flex flex-col gap-3 xl:flex-row">
              <SkeletonBox className="h-12 flex-1 rounded-xl" />
              <div className="flex gap-2">
                <SkeletonBox className="h-12 w-24 rounded-xl" />
                <SkeletonBox className="h-12 w-40 rounded-xl" />
                <SkeletonBox className="h-12 w-20 rounded-xl" />
              </div>
            </div>

            <div className="mb-5 mt-6">
              <SkeletonBox className="h-4 w-44" />
            </div>

            {/* 5x10 Portrait Grid (50 Cards) */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1118]"
                >
                  <SkeletonBox className="aspect-[3/4] w-full rounded-none" />
                  <div className="space-y-2.5 p-4">
                    <SkeletonBox className="h-4 w-4/5" />
                    <SkeletonBox className="h-3 w-1/2" />
                    <div className="flex items-center justify-between border-t border-white/5 pt-2.5">
                      <SkeletonBox className="h-3 w-10" />
                      <SkeletonBox className="h-3 w-10" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Skeleton */}
            <div className="mt-10 flex justify-center gap-2">
              {Array.from({ length: 9 }).map((_, i) => (
                <SkeletonBox key={i} className="h-9 w-9 rounded-lg" />
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export function GameDetailsSkeleton() {
  return (
    <main className="min-h-screen bg-[#06080d] pb-20 text-white">
      {/* Wide 16:9 Hero Banner Skeleton */}
      <section className="relative w-full border-b border-white/10 bg-[#090c13]">
        <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[540px]">
          <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-between px-4 py-8 sm:px-6 lg:px-10">
            <div className="flex items-center justify-between">
              <SkeletonBox className="h-9 w-28 rounded-lg" />
              <SkeletonBox className="h-9 w-36 rounded-lg" />
            </div>

            <div className="max-w-3xl space-y-4">
              <div className="flex gap-2">
                <SkeletonBox className="h-6 w-28 rounded-md bg-red-600/25" />
                <SkeletonBox className="h-6 w-20 rounded-md" />
                <SkeletonBox className="h-6 w-24 rounded-md" />
              </div>
              <SkeletonBox className="h-12 w-3/4 max-w-xl" />
              <div className="flex flex-wrap gap-3">
                <SkeletonBox className="h-9 w-24 rounded-lg" />
                <SkeletonBox className="h-9 w-36 rounded-lg" />
                <SkeletonBox className="h-9 w-32 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Ribbon Skeleton */}
      <div className="border-b border-white/10 bg-[#0b0f17] py-3.5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2.5 px-4 sm:px-6 lg:px-10">
          <SkeletonBox className="h-4 w-20" />
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBox key={i} className="h-8 w-28 rounded-lg" />
          ))}
        </div>
      </div>

      {/* Content + Sidebar Skeleton */}
      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-10">
        <div className="space-y-8">
          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
            <SkeletonBox className="mb-4 h-6 w-36" />
            <div className="space-y-2.5">
              <SkeletonBox className="h-4 w-full" />
              <SkeletonBox className="h-4 w-full" />
              <SkeletonBox className="h-4 w-4/5" />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
            <SkeletonBox className="mb-4 h-6 w-32" />
            <div className="space-y-2.5">
              <SkeletonBox className="h-4 w-full" />
              <SkeletonBox className="h-4 w-5/6" />
              <SkeletonBox className="h-4 w-3/4" />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
            <SkeletonBox className="mb-6 h-6 w-48" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonBox key={i} className="aspect-video w-full rounded-xl" />
              ))}
            </div>
          </div>
        </div>

        <aside className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118]">
          <SkeletonBox className="aspect-video w-full rounded-none" />
          <div className="space-y-4 p-6">
            <SkeletonBox className="h-5 w-36" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex justify-between border-t border-white/10 pt-3">
                <SkeletonBox className="h-4 w-24" />
                <SkeletonBox className="h-4 w-28" />
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  )
}

export function AboutSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="max-w-xl space-y-4">
            <SkeletonBox className="h-3.5 w-32 bg-red-500/20" />
            <SkeletonBox className="h-12 w-3/4" />
            <SkeletonBox className="h-12 w-2/3 bg-red-500/15" />
            <SkeletonBox className="h-4 w-full" />
            <SkeletonBox className="h-4 w-5/6" />
            <div className="flex gap-3 pt-4">
              <SkeletonBox className="h-11 w-40 rounded-md bg-red-600/25" />
              <SkeletonBox className="h-11 w-32 rounded-md" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto mb-12 flex max-w-xl flex-col items-center space-y-3">
          <SkeletonBox className="h-8 w-44" />
          <SkeletonBox className="h-1 w-14 bg-red-500/40" />
          <SkeletonBox className="h-4 w-full" />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 space-y-3">
              <SkeletonBox className="h-12 w-12 rounded-xl bg-red-500/15" />
              <SkeletonBox className="h-5 w-32" />
              <SkeletonBox className="h-3.5 w-full" />
              <SkeletonBox className="h-3.5 w-4/5" />
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-7 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 md:justify-center">
              <SkeletonBox className="h-12 w-12 rounded-xl" />
              <div className="space-y-2">
                <SkeletonBox className="h-6 w-16" />
                <SkeletonBox className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export function PlatformsSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-16 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-3 px-6 text-center">
          <SkeletonBox className="h-3.5 w-44 bg-red-500/20" />
          <SkeletonBox className="h-11 w-72" />
          <SkeletonBox className="h-4 w-full" />
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="space-y-4 rounded-2xl border border-white/10 bg-[#0d1118] p-6"
            >
              <div className="flex items-center justify-between">
                <SkeletonBox className="h-12 w-12 rounded-xl bg-red-500/15" />
                <SkeletonBox className="h-6 w-20 rounded-full" />
              </div>
              <SkeletonBox className="h-5 w-36" />
              <SkeletonBox className="h-3.5 w-44" />
              <SkeletonBox className="h-3.5 w-full" />
              <SkeletonBox className="h-3.5 w-3/4" />
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export function GuidesSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-16 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-4 px-6 text-center">
          <SkeletonBox className="h-3.5 w-48 bg-red-500/20" />
          <SkeletonBox className="h-11 w-80" />
          <SkeletonBox className="h-4 w-full" />
          <SkeletonBox className="mt-2 h-12 w-full max-w-xl rounded-xl" />
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 gap-8 px-6 md:px-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="space-y-3 rounded-2xl border border-white/10 bg-[#0d1118] p-5">
          <SkeletonBox className="mb-4 h-4 w-40" />
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonBox key={i} className="h-10 w-full rounded-xl" />
          ))}
        </aside>

        <div className="space-y-10">
          <div>
            <SkeletonBox className="mb-5 h-6 w-44" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118]"
                >
                  <SkeletonBox className="aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-2.5 p-4">
                    <SkeletonBox className="h-3 w-20 bg-red-500/20" />
                    <SkeletonBox className="h-4 w-full" />
                    <SkeletonBox className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SkeletonBox className="mb-5 h-6 w-40" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-[#0d1118] p-3.5"
                >
                  <SkeletonBox className="h-24 w-36 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2 py-1">
                    <SkeletonBox className="h-3 w-24 bg-red-500/20" />
                    <SkeletonBox className="h-4 w-4/5" />
                    <SkeletonBox className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export function FAQsSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-16 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-4 px-6 text-center">
          <SkeletonBox className="h-3.5 w-48 bg-red-500/20" />
          <SkeletonBox className="h-11 w-80" />
          <SkeletonBox className="h-4 w-full" />
          <SkeletonBox className="mt-2 h-12 w-full max-w-xl rounded-xl" />
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-[#0d1118] p-5"
            >
              <SkeletonBox className="h-12 w-12 rounded-xl bg-red-500/15" />
              <SkeletonBox className="h-4 w-24" />
              <SkeletonBox className="h-3 w-16" />
            </div>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <SkeletonBox key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
          <div className="space-y-6">
            <SkeletonBox className="h-56 w-full rounded-2xl" />
            <SkeletonBox className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </section>
    </main>
  )
}

export function SitemapSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-16">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-3 px-6">
          <SkeletonBox className="h-11 w-48" />
          <SkeletonBox className="h-4 w-32" />
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="mx-auto mb-10 flex max-w-md flex-col items-center space-y-4">
          <SkeletonBox className="h-4 w-36 bg-red-500/20" />
          <SkeletonBox className="h-11 w-32 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2.5">
              <SkeletonBox className="h-12 w-full rounded-xl" />
              {Array.from({ length: 5 }).map((_, j) => (
                <SkeletonBox key={j} className="h-9 w-full rounded-lg" />
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

export function LegalSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-16">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-3 px-6">
          <SkeletonBox className="h-11 w-64" />
          <SkeletonBox className="h-4 w-36" />
        </div>
      </section>

      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 gap-8 px-6 md:px-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="hidden space-y-4 rounded-2xl border border-white/10 bg-[#0d1118] p-5 lg:block">
          <SkeletonBox className="h-4 w-28" />
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonBox key={i} className="h-8 w-full rounded-lg" />
          ))}
        </aside>

        <div className="space-y-4">
          <SkeletonBox className="h-28 w-full rounded-2xl" />
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonBox key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </main>
  )
}

export function SupportSkeleton() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      <section className="border-b border-white/10 bg-[#0a0d14] py-16 sm:py-20">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-3 px-6">
          <SkeletonBox className="h-3.5 w-36 bg-red-500/20" />
          <SkeletonBox className="h-11 w-64" />
          <SkeletonBox className="h-4 w-full" />
        </div>
      </section>

      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="space-y-4 rounded-2xl border border-white/10 bg-[#0d1118] p-6"
            >
              <SkeletonBox className="h-12 w-12 rounded-xl bg-red-500/15" />
              <SkeletonBox className="h-5 w-44" />
              <SkeletonBox className="h-3.5 w-full" />
              <SkeletonBox className="h-3.5 w-4/5" />
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
