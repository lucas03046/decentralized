import { useEffect, useRef, useState } from 'react'
import { HERO_VIDEO, HERO_VIDEO_ALT, HERO_VIDEO_POSTER } from '../data/products'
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
const INTRO_MS = 2600

type Props = {
  onProgress: (progress: number) => void
  /** Bump to replay the logo intro and settle back on the landing view. */
  introNonce?: number
}

export function Hero({ onProgress, introNonce = 0 }: Props) {
  const runwayRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduce = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  ).current
  const [progress, setProgress] = useState(reduce ? 1 : 0)
  const [viewport, setViewport] = useState({ w: 1440, h: 900 })
  const onProgressRef = useRef(onProgress)
  onProgressRef.current = onProgress

  useEffect(() => {
    const readViewport = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    readViewport()
    window.addEventListener('resize', readViewport)

    if (reduce) {
      setProgress(1)
      onProgressRef.current(1)
      const runway = runwayRef.current
      if (runway) {
        const travel = Math.max(runway.offsetHeight - window.innerHeight, 0)
        window.scrollTo({ top: travel, behavior: 'auto' })
      }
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

    const measureFromScroll = () => {
      const runway = runwayRef.current
      if (!runway) return
      const travel = runway.offsetHeight - window.innerHeight
      const scrolled = Math.min(Math.max(-runway.getBoundingClientRect().top, 0), Math.max(travel, 0))
      const next = travel > 0 ? scrolled / travel : 1
      applyProgress(next)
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
      introFinished = true
      syncScrollToProgress(1)
      applyProgress(1)
      const video = videoRef.current
      if (video) {
        video.currentTime = 0
        void video.play().catch(() => undefined)
      }
    }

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
  const scaleMid = Math.min(0.88, (viewport.h * 0.78) / logoH)
  // End scale ≈ hoodie print block width on the center figure
  const scaleEnd = Math.min(viewport.w, viewport.h) * 0.28 / logoW
  const zoomT = clamp(progress / 0.4)
  const settleT = clamp((progress - 0.4) / 0.6)
  const scale =
    progress < 0.4 ? lerp(scale0, scaleMid, ease(zoomT)) : lerp(scaleMid, scaleEnd, ease(settleT))
  const frameT = clamp(progress / 0.36)
  const clipOpen = clamp(progress / 0.2)
  const clip = `inset(${CLIP.top * (1 - clipOpen)}% ${CLIP.right * (1 - clipOpen)}% ${CLIP.bottom * (1 - clipOpen)}% ${CLIP.left * (1 - clipOpen)}%)`

  // Video fades in as logo settles onto the hoodie backs
  const mediaOpacity = progress < 0.42 ? 0 : clamp((progress - 0.42) / 0.28)
  // Logo holds while overlapping the print, then dissolves into the hoodie mark
  const logoOpacity =
    progress < 0.62 ? 1 : 1 - clamp((progress - 0.62) / 0.22)
  const recenterX = -(0.5 - ORIGIN_X) * logoW * scale * frameT
  const recenterY = -(0.5 - ORIGIN_Y) * logoH * scale * frameT
  // Nudge logo into the hoodie print zone (slightly above vertical center)
  const printAlignY = progress < 0.4 ? 0 : viewport.h * -0.06 * ease(settleT)
  const barOpacity = reduce ? 1 : progress < 0.82 ? 0 : clamp((progress - 0.82) / 0.18)
  const cueOpacity = progress < 0.04 ? 1 : 0
  // Black on white → white on night video
  const logoTone = Math.round(lerp(5, 245, clamp(mediaOpacity / 0.55)))
  const logoColor = `rgb(${logoTone},${logoTone},${logoTone})`

  return (
    <section
      id="top"
      ref={runwayRef}
      data-testid="scroll-hero"
      data-progress={progress.toFixed(3)}
      className={reduce ? 'relative h-screen' : 'relative h-[270vh]'}
    >
      <div className="sticky top-0 h-screen overflow-hidden bg-white text-[#050505]">
        <h1 className="sr-only">DECENTRALIZE IT. Drop 001.</h1>

        <img
          src={HERO_VIDEO_POSTER}
          alt={HERO_VIDEO_ALT}
          width={1280}
          height={720}
          decoding="async"
          fetchPriority="high"
          className="hero-photo absolute inset-0 h-full w-full object-cover object-[50%_42%] max-md:scale-110"
          style={{ opacity: mediaOpacity }}
        />

        {!reduce && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-[50%_42%] max-md:scale-110"
            style={{ opacity: mediaOpacity }}
            poster={HERO_VIDEO_POSTER}
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            onEnded={(event) => {
              // Hold the last frame so the logo→hoodie settle stays continuous
              event.currentTarget.pause()
            }}
          >
            <source src={HERO_VIDEO} type="video/mp4" />
          </video>
        )}

        <div
          className="absolute will-change-transform"
          style={{
            width: '100vw',
            left: `calc(50% - ${ORIGIN_X * 100}vw)`,
            top: `calc(50% - ${ORIGIN_Y * logoH}px)`,
            transformOrigin: `${ORIGIN_X * 100}% ${ORIGIN_Y * 100}%`,
            transform: `translate3d(${recenterX}px, ${recenterY + printAlignY}px, 0) scale(${scale})`,
            opacity: logoOpacity,
            clipPath: clip,
            color: logoColor,
            filter: mediaOpacity > 0.45 ? 'drop-shadow(0 0 18px rgba(0,0,0,0.35))' : undefined,
          }}
        >
          <LogoMark className="block h-auto w-full" />
        </div>

        <p
          className="pointer-events-none absolute inset-x-0 bottom-8 text-center font-mono text-[10px] uppercase tracking-[0.28em] text-[#050505]/55"
          style={{ opacity: cueOpacity }}
        >
          Scroll
        </p>

        <div
          className="absolute inset-x-0 bottom-0 z-20 px-4 pb-4 md:px-8 md:pb-6"
          style={{ opacity: barOpacity, pointerEvents: barOpacity > 0.8 ? 'auto' : 'none' }}
        >
          <div className="flex flex-col gap-3 bg-[#050505]/88 px-4 py-3 text-bone backdrop-blur-sm md:flex-row md:items-center md:justify-between">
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
