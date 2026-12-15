'use client'

import React, { useEffect, useRef, useState } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

type Props = {
  currentPage: number
  totalPages: number
  disabled?: boolean
  onPageChange: (page: number) => void
}

const ITEM_WIDTH = 72 // px spacing between wheel numbers

export function PageWheelPagination({
  currentPage,
  totalPages,
  disabled = false,
  onPageChange,
}: Props) {
  const clampPage = (p: number) => Math.max(1, Math.min(totalPages, p))
  const safeCurrent = clampPage(currentPage)

  const [pendingPage, setPendingPage] = useState<number | null>(null)
  const effectiveBasePage = pendingPage ?? safeCurrent

  const [previewPage, setPreviewPage] = useState(effectiveBasePage)
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [editingJump, setEditingJump] = useState(false)
  const [jumpValue, setJumpValue] = useState(String(effectiveBasePage))

  const startXRef = useRef<number | null>(null)
  const didDragRef = useRef(false)
  const wheelAccumRef = useRef(0)
  const wheelCommitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const wheelContainerRef = useRef<HTMLDivElement>(null)

  // Clear pending state once parent currentPage reaches target
  useEffect(() => {
    if (pendingPage !== null && safeCurrent === pendingPage) {
      setPendingPage(null)
    }
  }, [safeCurrent, pendingPage])

  // Safety unlock if parent fetch fails or doesn't update currentPage
  useEffect(() => {
    if (pendingPage === null) return
    const timer = setTimeout(() => {
      setPendingPage(null)
      setPreviewPage(safeCurrent)
      setJumpValue(String(safeCurrent))
    }, 4000)
    return () => clearTimeout(timer)
  }, [pendingPage, safeCurrent])

  // Sync preview & jump input when not dragging and not waiting on a pending page
  useEffect(() => {
    if (!isDragging && pendingPage === null) {
      setPreviewPage(safeCurrent)
      setJumpValue(String(safeCurrent))
    }
  }, [safeCurrent, isDragging, pendingPage])

  const commitPage = (rawTarget: number) => {
    const target = clampPage(rawTarget)
    setPreviewPage(target)
    setJumpValue(String(target))

    if (target !== safeCurrent && target !== pendingPage && !disabled) {
      setPendingPage(target)
      onPageChange(target)
    }
  }

  // Handle pointer drag (touch & mouse)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || totalPages <= 1) return
    startXRef.current = e.clientX
    didDragRef.current = false
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return
    const deltaX = e.clientX - startXRef.current

    if (!didDragRef.current) {
      if (Math.abs(deltaX) <= 6) return
      didDragRef.current = true
      setIsDragging(true)
      e.currentTarget.setPointerCapture(e.pointerId)
    }

    const rawShiftPages = -deltaX / ITEM_WIDTH
    const candidate = effectiveBasePage + rawShiftPages

    if (candidate < 1) {
      setDragOffset((1 - effectiveBasePage) * -ITEM_WIDTH + deltaX * 0.2)
      setPreviewPage(1)
      return
    }
    if (candidate > totalPages) {
      setDragOffset((totalPages - effectiveBasePage) * -ITEM_WIDTH + deltaX * 0.2)
      setPreviewPage(totalPages)
      return
    }

    setDragOffset(deltaX)
    setPreviewPage(clampPage(Math.round(candidate)))
  }

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return
    const wasDragging = didDragRef.current

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    startXRef.current = null
    didDragRef.current = false

    if (!wasDragging) return

    const target = clampPage(previewPage)
    setIsDragging(false)
    setDragOffset(0)
    commitPage(target)
  }

  // Handle ONLY horizontal (X-axis) trackpad/mouse-wheel scrolling
  useEffect(() => {
    const el = wheelContainerRef.current
    if (!el || totalPages <= 1) return

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 2) {
        return
      }

      e.preventDefault()
      if (disabled) return

      wheelAccumRef.current += e.deltaX

      const stepThreshold = 36
      if (Math.abs(wheelAccumRef.current) >= stepThreshold) {
        const steps = Math.trunc(wheelAccumRef.current / stepThreshold)
        wheelAccumRef.current -= steps * stepThreshold

        setPreviewPage((prev) => {
          const next = clampPage(prev + steps)
          setJumpValue(String(next))
          if (wheelCommitTimerRef.current) clearTimeout(wheelCommitTimerRef.current)
          wheelCommitTimerRef.current = setTimeout(() => {
            if (next !== safeCurrent && next !== pendingPage) {
              setPendingPage(next)
              onPageChange(next)
            }
          }, 220)
          return next
        })
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      if (wheelCommitTimerRef.current) clearTimeout(wheelCommitTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPages, safeCurrent, pendingPage, disabled])

  if (totalPages <= 1) return null

  const fractionalShift = isDragging
    ? -dragOffset / ITEM_WIDTH
    : previewPage - effectiveBasePage
  const centerFloat = effectiveBasePage + fractionalShift
  const centerInt = clampPage(Math.round(centerFloat))

  const offsets = [-3, -2, -1, 0, 1, 2, 3]

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setEditingJump(false)
    const parsed = Number(jumpValue)
    if (Number.isFinite(parsed)) {
      commitPage(Math.floor(parsed))
    }
  }

  return (
    <div className="mt-12 flex flex-col items-center select-none">
      {/* Header Label */}
      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-gray-400">
        SELECT PAGE
      </p>

      {/* Wheel Strip + Subtle Prev/Next Controls */}
      <div className="flex w-full max-w-xl items-center justify-center gap-2 sm:gap-4">
        <button
          type="button"
          disabled={effectiveBasePage <= 1 || disabled}
          onClick={() => commitPage(effectiveBasePage - 1)}
          aria-label="Previous page"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0d1118] text-gray-400 transition hover:border-red-500/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <FiChevronLeft size={16} />
        </button>

        {/* Scrollable / Draggable iOS-Style Wheel */}
        <div
          ref={wheelContainerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="relative h-14 w-full max-w-[400px] cursor-grab overflow-hidden touch-pan-y active:cursor-grabbing"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          }}
        >
          {/* Active Center Underline */}
          <div className="pointer-events-none absolute bottom-1 left-1/2 h-[2.5px] w-14 -translate-x-1/2 rounded-full bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.55)]" />

          {/* Positioned Wheel Items */}
          {offsets.map((offset) => {
            const pageNum = centerInt + offset
            if (pageNum < 1 || pageNum > totalPages) return null

            const distance = pageNum - centerFloat
            const absDist = Math.abs(distance)
            const xPx = distance * ITEM_WIDTH

            const isCenter = absDist < 0.45
            const isFirstNeighbor = absDist >= 0.45 && absDist < 1.5
            const scale = isCenter ? 1 : Math.max(0.78, 1 - absDist * 0.08)
            const opacity = isCenter ? 1 : Math.max(0, 0.92 - absDist * 0.26)

            return (
              <button
                key={pageNum}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (!didDragRef.current && pageNum !== effectiveBasePage) {
                    commitPage(pageNum)
                  }
                }}
                style={{
                  transform: `translate(-50%, -50%) translateX(${xPx}px) scale(${scale})`,
                  opacity,
                }}
                className={`absolute left-1/2 top-[44%] min-w-[56px] text-center transition-colors duration-150 ${
                  isDragging ? '' : 'transition-transform duration-200 ease-out'
                } ${
                  isCenter
                    ? `text-xl font-bold text-red-500 sm:text-2xl ${
                        pendingPage === pageNum ? 'opacity-90' : ''
                      }`
                    : isFirstNeighbor
                      ? 'text-base font-semibold text-gray-300 hover:text-white sm:text-lg'
                      : 'text-xs font-medium text-gray-400 hover:text-gray-200 sm:text-sm'
                }`}
              >
                {pageNum}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          disabled={effectiveBasePage >= totalPages || disabled}
          onClick={() => commitPage(effectiveBasePage + 1)}
          aria-label="Next page"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0d1118] text-gray-400 transition hover:border-red-500/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <FiChevronRight size={16} />
        </button>
      </div>

      {/* Bottom Caption: "Page X of Y" */}
      <div className="mt-2.5 text-xs font-medium text-gray-400">
        {editingJump ? (
          <form onSubmit={handleJumpSubmit} className="inline-flex items-center gap-1.5">
            <span>Page</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              autoFocus
              value={jumpValue}
              onChange={(e) => setJumpValue(e.target.value)}
              onBlur={handleJumpSubmit}
              className="w-16 rounded border border-red-500/60 bg-[#0d1118] px-2 py-0.5 text-center text-xs font-bold text-white outline-none"
            />
            <span>of {totalPages.toLocaleString()}</span>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setJumpValue(String(previewPage))
              setEditingJump(true)
            }}
            title="Click to jump to a specific page"
            className="rounded px-2 py-0.5 transition hover:bg-white/5 hover:text-gray-200"
          >
            Page <span className="font-bold text-gray-200">{previewPage}</span> of{' '}
            {totalPages.toLocaleString()}
          </button>
        )}
      </div>
    </div>
  )
}