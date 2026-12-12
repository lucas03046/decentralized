import { useEffect, useRef, useState } from 'react'
import { SKYLINE_ALT, SKYLINE_PHOTO } from '../data/products'
import { WaitlistForm } from './WaitlistForm'
import { LogoMark } from './LogoMark'

const VB_W = 4233
const VB_H = 3786
const E_SLICE = { x0: 1043.29, y0: 1931.12, x1: 1280.46, y1: 2194.15 }
const ORIGIN_X = (E_SLICE.x0 + E_SLICE.x1) / 2 / VB_W
const ORIGIN_Y = (E_SLICE.y0 + E_SLICE.y1) / 2 / VB_H
const CLIP = {
  top: (E_SLICE.y0 / VB_H) * 100,
  right: ((VB_W - E_SLICE.x1) / VB_W) * 100,
  bottom: ((VB_H - E_SLICE.y1) / VB_H) * 100,
  left: (E_SLICE.x0 / VB_W) * 100,
}
const INTRO_MS = 2200

type Props = {
  onProgress: (progress: number) => void
  /** Bump to replay the logo intro and settle back on the landing view. */
  introNonce?: number
}

export function Hero({ onProgress, introNonce = 0 }: Props) {
  const runwayRef = useRef<HTMLElement>(null)
  const reduce = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  ).current
  const [progress, setProgress] = useState(reduce ? 1 : 0)
  const [pinned, setPinned] = useState(!reduce)
  const [viewport, setViewport] = useState({ w: 1440, h: 900 })
  const onProgressRef = useRef(onProgress)
  onProgressRef.current = onProgress

  useEffect(() => {
    const readViewport = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    readViewport()
    window.addEventListener('resize', readViewport)

    if (reduce) {
      setPinned(false)
      setProgress(1)
      onProgressRef.current(1)
      window.scrollTo({ top: 0, behavior: 'auto' })
      return () => window.removeEventListener('resize', readViewport)
    }

    let frame = 0
    let introFrame = 0
    let introFinished = false
    const startedAt = performance.now()

    const applyProgress = (next: number) => {
      setProgress(next)
      onProgressRef.current(next)
    }

    const syncScrollToProgress = (next: number) => {
      const runway = runwayRef.current
      if (!runway) return
      const travel = Math.max(runway.offsetHeight - window.innerHeight, 0)
      if (travel <= 0) return
      window.scrollTo({ top: travel * next, behavior: 'auto' })
    }

    const settleLanding = () => {
      introFinished = true
      applyProgress(1)
      setPinned(false)
      // Collapse the scroll runway so Shop sits right under the photo + waitlist.
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'auto' })
      })
    }

    const measureFromScroll = () => {
      const runway = runwayRef.current
      if (!runway) return
      const travel = runway.offsetHeight - window.innerHeight
      const scrolled = Math.min(Math.max(-runway.getBoundingClientRect().top, 0), Math.max(travel, 0))
      const next = travel > 0 ? scrolled / travel : 1
      applyProgress(next)
      if (next >= 0.995) settleLanding()
    }

    const onScroll = () => {
      if (!introFinished) return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measureFromScroll)
    }

    const runIntro = (now: number) => {
      const t = clamp((now - startedAt) / INTRO_MS)
      const next = ease(t)
      applyProgress(next)
      syncScrollToProgress(next)
      if (t < 1) {
        introFrame = requestAnimationFrame(runIntro)
        return
      }
      settleLanding()
    }

    setPinned(true)
    applyProgress(0)
    syncScrollToProgress(0)
    introFrame = requestAnimationFrame(runIntro)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(introFrame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('resize', readViewport)
    }
  }, [reduce, introNonce])

  const logoW = viewport.w
  const logoH = logoW * (VB_H / VB_W)
  const eWidth = logoW * ((E_SLICE.x1 - E_SLICE.x0) / VB_W)
  const scale0 = (viewport.w * 0.42) / eWidth
  const scaleMid = Math.min(0.82, (viewport.h * 0.72) / logoH)
  const scaleEnd = (viewport.w * 0.12) / logoW
  const zoomT = clamp(progress / 0.42)
  const settleT = clamp((progress - 0.42) / 0.58)
  const scale =
    progress < 0.42 ? lerp(scale0, scaleMid, ease(zoomT)) : lerp(scaleMid, scaleEnd, ease(settleT))
  const frameT = clamp(progress / 0.38)
  const clipOpen = clamp(progress / 0.22)
  const clip = `inset(${CLIP.top * (1 - clipOpen)}% ${CLIP.right * (1 - clipOpen)}% ${CLIP.bottom * (1 - clipOpen)}% ${CLIP.left * (1 - clipOpen)}%)`
  const photoOpacity = progress < 0.46 ? 0 : clamp((progress - 0.46) / 0.34)
  const logoOpacity = progress < 0.58 ? 1 : 1 - clamp((progress - 0.58) / 0.2)
  const recenterX = -(0.5 - ORIGIN_X) * logoW * scale * frameT
  const recenterY = -(0.5 - ORIGIN_Y) * logoH * scale * frameT
  const headerH = 52
  const photoH = Math.min(viewport.h * 0.5, viewport.w * (591 / 1280))
  const photoCenterY = headerH + photoH * 0.52
  const settleY =
    progress < 0.46 ? 0 : (photoCenterY - viewport.h / 2) * ease(settleT)
  const barOpacity = reduce || !pinned ? 1 : progress < 0.84 ? 0 : clamp((progress - 0.84) / 0.16)
  const cueOpacity = progress < 0.04 ? 1 : 0
  const fieldTone = Math.round(lerp(255, 5, ease(photoOpacity)))
  const logoTone = Math.round(lerp(5, 245, ease(photoOpacity)))

  return (
    <section
      id="top"
      ref={runwayRef}
      data-testid="scroll-hero"
      data-progress={progress.toFixed(3)}
      className={pinned ? 'relative h-[200vh]' : 'relative'}
    >
      <div
        className={pinned ? 'sticky top-0 h-screen overflow-hidden' : 'relative overflow-hidden'}
        style={{
          backgroundColor: `rgb(${fieldTone},${fieldTone},${fieldTone})`,
          color: `rgb(${logoTone},${logoTone},${logoTone})`,
        }}
      >
        <h1 className="sr-only">DECENTRALIZE IT. Drop 001.</h1>

        <div className="relative z-10 flex flex-col pt-[3.25rem]">
          <div className="flex justify-center" style={{ opacity: Math.max(photoOpacity, pinned ? 0 : 1) }}>
            <img
              src={SKYLINE_PHOTO}
              alt={SKYLINE_ALT}
              width={1280}
              height={591}
              decoding="async"
              fetchPriority="high"
              className="hero-photo max-h-[50vh] w-full object-contain object-top"
            />
          </div>
          <div
            className="z-20 px-4 pb-5 pt-4 md:px-8"
            style={{
              opacity: barOpacity,
              pointerEvents: barOpacity > 0.8 ? 'auto' : 'none',
            }}
          >
            <div className="flex flex-col gap-3 border border-bone/15 bg-ink px-4 py-3 text-bone md:flex-row md:items-center md:justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/70">
                Drop 001
              </p>
              <WaitlistForm
                source="hero"
                appearance="bar"
                inputId="waitlist-email"
                submitLabel="Join Drop 001"
                testId="hero-waitlist"
              />
            </div>
          </div>
        </div>

        {pinned && (
          <div
            className="pointer-events-none absolute will-change-transform"
            style={{
              width: '100vw',
              left: `calc(50% - ${ORIGIN_X * 100}vw)`,
              top: `calc(50% - ${ORIGIN_Y * logoH}px)`,
              transformOrigin: `${ORIGIN_X * 100}% ${ORIGIN_Y * 100}%`,
              transform: `translate3d(${recenterX}px, ${recenterY + settleY}px, 0) scale(${scale})`,
              opacity: logoOpacity,
              clipPath: clip,
              color: `rgb(${logoTone},${logoTone},${logoTone})`,
            }}
          >
            <LogoMark className="block h-auto w-full" />
          </div>
        )}

        <p
          className="pointer-events-none absolute inset-x-0 bottom-8 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-[#050505]/55"
          style={{ opacity: cueOpacity }}
        >
          Scroll
        </p>
      </div>
    </section>
  )
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value))
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t
}

function ease(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2
}
