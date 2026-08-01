'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import NextImage from 'next/image'
import { ChevronDown } from 'lucide-react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  MotionValue,
  useSpring,
} from 'framer-motion'

// ─── Constants ────────────────────────────────────────────────────────────────

const TOTAL_FRAMES = 120
// const SEQUENCE_DIR = '/assets/hero-sequence'
const SEQUENCE_DIR = '/assets/hero-sample'
const CREW_BG      = '/assets/crew_lineup_bg.webp'

const frameSrc = (n: number): string =>
  `${SEQUENCE_DIR}/frame_${String(n).padStart(3, '0')}.webp`

// ─── Helpers ──────────────────────────────────────────────────────────────────

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
): void {
  const imgRatio    = img.naturalWidth / img.naturalHeight
  const canvasRatio = canvasW / canvasH
  let srcX = 0, srcY = 0
  let srcW = img.naturalWidth, srcH = img.naturalHeight

  if (imgRatio > canvasRatio) {
    srcW = img.naturalHeight * canvasRatio
    srcX = (img.naturalWidth - srcW) / 2
  } else {
    srcH = img.naturalWidth / canvasRatio
    srcY = (img.naturalHeight - srcH) / 2
  }
  ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvasW, canvasH)
}

// ─── Sub-component: Canvas Renderer ───────────────────────────────────────────

interface CanvasRendererProps {
  frames:        HTMLImageElement[]
  frameIndex:    MotionValue<number>
  canvasScale:   MotionValue<number>
  canvasOpacity: MotionValue<number>
}

function CanvasRenderer({ frames, frameIndex, canvasScale, canvasOpacity }: CanvasRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const lastDrawnIdx = useRef<number>(-1)

  const render = useCallback((force = false) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const raw = frameIndex.get()
    const idx = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(raw))) - 1
    
    if (!force && idx === lastDrawnIdx.current) return

    const img = frames[idx]
    if (!img?.complete) return
    drawCover(ctx, img, canvas.width, canvas.height)
    
    lastDrawnIdx.current = idx
  }, [frames, frameIndex])

  // Resize canvas to match viewport — only called on actual resize events
  const resize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight
    render(true)
  }, [render])

  useEffect(() => {
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [resize])

  // ─── FIX: Draw directly inside the motion event callback.
  //
  // Framer Motion fires `useMotionValueEvent` inside the browser's own
  // requestAnimationFrame loop (via its own scheduler). If we then schedule
  // ANOTHER rAF inside the callback, we add a full frame of lag (~16ms at 60fps),
  // making the canvas feel one frame behind the scroll position.
  //
  // Drawing directly here renders in the SAME frame as the scroll event → silky smooth.
  useMotionValueEvent(frameIndex, 'change', () => {
    render()
  })

  return (
    <motion.canvas
      ref={canvasRef}
      style={{
        scale:           canvasScale,
        opacity:         canvasOpacity,
        transformOrigin: 'center center',
      }}
      className="absolute inset-0 w-full h-full"
    />
  )
}

// ─── Sub-component: Cinematic Preloader ───────────────────────────────────────

interface PreloaderProps { progress: number }

function Preloader({ progress }: PreloaderProps) {
  return (
    <motion.div
      key="preloader"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950"
      initial={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="relative w-56 h-28 md:w-72 md:h-36 mb-10">
        {/* Logo removed */}
      </div>

      <div className="relative h-[2px] w-48 bg-zinc-800 overflow-hidden rounded-full">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 rounded-full"
          initial={{ width: '0%' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.12, ease: 'linear' }}
        />
      </div>

      <p className="text-xs tracking-widest text-zinc-500 font-mono mt-3 tabular-nums">
        {String(progress).padStart(3, '0')}%
      </p>
    </motion.div>
  )
}

// ─── Sub-component: Horizontal Crew Scroll (Phase 3) ──────────────────────────


export default function HeroSequence() {
  // ── Loading state ──────────────────────────────────────────────────────────
  const [loadProgress, setLoadProgress] = useState(0)
  const [isLoaded, setIsLoaded]         = useState(false)
  const framesRef = useRef<HTMLImageElement[]>([])

  useEffect(() => {
    const images: HTMLImageElement[] = []
    let loaded = 0
    const onOne = () => {
      loaded += 1
      setLoadProgress(Math.round((loaded / TOTAL_FRAMES) * 100))
      if (loaded === TOTAL_FRAMES) setIsLoaded(true)
    }
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image()
      img.src     = frameSrc(i)
      img.onload  = onOne
      img.onerror = onOne
      images.push(img)
    }
    framesRef.current = images
  }, [])

  // ── Scroll tracking ────────────────────────────────────────────────────────
  const sequenceWrapperRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress: rawSeqProgress } = useScroll({
    target: sequenceWrapperRef,
    offset: ['start start', 'end end'],
  })
  
  const seqProgress = useSpring(rawSeqProgress, {
    stiffness: 150,
    damping: 30,
    restDelta: 0.001
  })
  
  const { scrollY } = useScroll()

  // ── Canvas motion values ───────────────────────────────────────────────────
  const frameIndex    = useTransform(seqProgress, [0, 0.8],   [1, TOTAL_FRAMES])
  const canvasScale   = useTransform(seqProgress, [0.8, 1.0], [1, 4])
  const canvasOpacity = useTransform(seqProgress, [0.8, 1.0], [1, 0])
  const bgOpacity     = useTransform(seqProgress, [0.8, 1.0], [0, 1])

  // ── Intro opacity / position ───────────────────────────────────────────────
  const introOpacity   = useTransform(seqProgress, [0.08, 0.18],       [1, 0])
  const introY         = useTransform(seqProgress, [0.08, 0.18],       ['0%', '-30%'])
  const subtitleOpacity = useTransform(scrollY, [0, 50],               [1, 0])

  // ─── FIX: Unmount the intro block once the scroll has passed the fade window.
  //
  // Previously the intro div remained in the DOM (just invisible at opacity:0).
  // On some configurations the transparent element was still composited by the
  // GPU, AND its gradient text bled through via repaint artefacts.
  // We use `useMotionValueEvent` to track the live scroll value and flip a
  // React state flag — the intro is then wrapped in `AnimatePresence` so it
  // exits with the same scrubbed opacity/y before unmounting.
  const [showIntro, setShowIntro] = useState(true)

  useMotionValueEvent(seqProgress, 'change', (latest) => {
    // Unmount once comfortably past the fade window (progress > 0.18)
    // This avoids any visual artefact from a transparent but still-mounted element
    if (latest > 0.18 && showIntro)  setShowIntro(false)
    if (latest <= 0.18 && !showIntro) setShowIntro(true)  // restore when scrolling back up
  })

  // ── Phase text motion values ───────────────────────────────────────────────

  // Phase 1: Farewell Merry — slides in from left
  const p1Opacity = useTransform(seqProgress, [0.20, 0.25, 0.33, 0.38], [0, 1, 1, 0])
  const p1X       = useTransform(seqProgress, [0.20, 0.25, 0.33, 0.38], [-48, 0, 0, -24])

  // Phase 2: Ocean Mist — slides in from right
  const p2Opacity = useTransform(seqProgress, [0.45, 0.50, 0.55, 0.60], [0, 1, 1, 0])
  const p2X       = useTransform(seqProgress, [0.45, 0.50, 0.55, 0.60], [48, 0, 0, 24])

  // Phase 3: Thousand Sunny — floats up from below
  const p3Opacity = useTransform(seqProgress, [0.68, 0.73, 0.78, 0.82], [0, 1, 1, 0])
  const p3Y       = useTransform(seqProgress, [0.68, 0.73, 0.78, 0.82], [32, 0, 0, -24])

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Cinematic Preloader ───────────────────────────────────────────── */}
      <AnimatePresence>
        {!isLoaded && <Preloader progress={loadProgress} />}
      </AnimatePresence>

      {/* ── Phase 1 & 2: Scroll-Scrubbed Canvas Sequence (400vh) ─────────── */}
      <div
        ref={sequenceWrapperRef}
        className="relative h-[400vh] w-full z-10"
      >
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-zinc-950">
          
          {/* ── Cinematic Letterbox Filler (Visible Behind the Zoomed-Out Image) ── */}
          <motion.div
            style={{ opacity: bgOpacity }}
            className="absolute inset-0 z-0 flex flex-col justify-between py-8 px-6 md:py-12 md:px-12 pointer-events-none"
          >
            {/* Blurred Backdrop */}
            <div className="absolute inset-0 z-0">
               <img src={CREW_BG} className="w-full h-full object-cover blur-3xl opacity-30 scale-110" alt="" />
            </div>
            
            {/* Top Text Layer */}
            <div className="relative z-10 flex justify-between items-start opacity-90">
               <span className="text-red-500 font-sans font-bold tracking-[0.3em] text-xs md:text-base uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Straw Hat Crew</span>
               <span className="text-red-500 font-sans font-bold tracking-[0.3em] text-xs md:text-base uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">New World</span>
            </div>
            
            {/* Bottom Text Layer */}
            <div className="relative z-10 flex justify-between items-end opacity-90">
               <span className="text-amber-400 font-mono font-bold tracking-[0.2em] text-[10px] md:text-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">EST. 1997</span>
               <span className="text-amber-400 font-mono font-bold tracking-[0.2em] text-[10px] md:text-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">TOTAL BOUNTY: ฿ 8,816,001,000</span>
            </div>
          </motion.div>

          {/* Z-10: Crew background — fades in to match the unzoomed Establishing Shot */}
          <motion.div
            style={{ opacity: bgOpacity, scale: 0.625, transformOrigin: 'left center' }}
            className="absolute top-0 left-0 h-full w-[160vw] flex items-center z-10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={CREW_BG}
              alt=""
              aria-hidden="true"
              className="h-screen w-[160vw] max-w-none object-cover object-left"
              draggable={false}
              onError={(e) => {
                ;(e.currentTarget as HTMLImageElement).style.display = 'none'
              }}
            />
          </motion.div>

          {/* Z-10: Canvas frame sequence */}
          {isLoaded && (
            <div className="absolute inset-0 z-10 will-change-transform">
              <CanvasRenderer
                frames={framesRef.current}
                frameIndex={frameIndex}
                canvasScale={canvasScale}
                canvasOpacity={canvasOpacity}
              />
            </div>
          )}

          {/* Z-20: Fullscreen text overlay — never blocks scroll or pointer events */}
          <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">

            {/* ── INTRO: Logo + Headline + Scroll hint ─────────────────────── */}
            <AnimatePresence>
              {showIntro && (
                <motion.div
                  style={{ opacity: introOpacity, y: introY }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-4"
                >
                  {/* Spacer for where the logo sits (Logo is now managed globally by Navbar.tsx) */}
                  <div className="h-40 md:h-56" />

                  {/* Headline */}
                  <motion.h1 
                    style={{ opacity: subtitleOpacity }}
                    className="
                      font-black text-4xl md:text-7xl tracking-tighter text-center
                      text-transparent bg-clip-text
                      bg-gradient-to-b from-white via-zinc-200 to-zinc-500
                      select-none leading-none
                    "
                  >
                    THE GREAT PIRATE ERA
                  </motion.h1>

                  {/* Scroll hint pinned to bottom */}
                  <motion.div
                    style={{ opacity: subtitleOpacity }}
                    className="absolute bottom-10 flex flex-col items-center gap-2"
                  >
                    <motion.div
                      animate={{ opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      className="flex flex-col items-center gap-2"
                    >
                    <p className="text-xs tracking-[0.3em] font-semibold text-amber-400/80 uppercase select-none">
                      Set sail
                    </p>
                    <motion.div
                      animate={{ y: [0, 6, 0] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="text-amber-400/60"
                    >
                      <ChevronDown size={20} strokeWidth={2} />
                    </motion.div>
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── PHASE 1: Farewell Merry — left-aligned, slides from left ──── */}
            <motion.div
              style={{ opacity: p1Opacity, x: p1X }}
              className="
                absolute left-8 md:left-20 top-1/2 -translate-y-1/2
                max-w-2xl select-none
              "
            >
              <p className="
                text-2xl md:text-4xl font-black uppercase tracking-tight
                text-white/60 leading-none mb-2
              ">
                Inherited Will,
              </p>
              <p className="
                text-5xl md:text-8xl font-black uppercase tracking-tight leading-none
                text-red-600
                drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)]
              ">
                The Destiny<br />Of An Age
              </p>
            </motion.div>

            {/* ── PHASE 2: Ocean Mist — right-aligned, slides from right ───── */}
            <motion.div
              style={{ opacity: p2Opacity, x: p2X }}
              className="
                absolute right-8 md:right-20 top-1/2 -translate-y-1/2
                max-w-2xl text-right select-none
              "
            >
              <p className="
                text-5xl md:text-8xl font-black uppercase tracking-tight leading-none
                text-transparent bg-clip-text
                bg-gradient-to-r from-sky-200 via-blue-100 to-indigo-300
                drop-shadow-[0_10px_30px_rgba(0,0,0,0.9)]
              ">
                The Dreams<br />Of The<br />People
              </p>
            </motion.div>

            {/* ── PHASE 3: Thousand Sunny — centered, floats up ─────────────── */}
            <motion.div
              style={{ opacity: p3Opacity, y: p3Y }}
              className="
                absolute inset-x-0 top-1/2 -translate-y-1/2
                flex flex-col items-center select-none
              "
            >
              <p className="
                text-6xl md:text-9xl font-black uppercase tracking-tight leading-none
                text-transparent bg-clip-text
                bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600
                drop-shadow-[0_0_50px_rgba(245,158,11,0.5)]
              ">
                Will Never
              </p>
              <p className="
                text-6xl md:text-9xl font-black uppercase tracking-tight leading-none
                text-transparent bg-clip-text
                bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600
                drop-shadow-[0_0_50px_rgba(245,158,11,0.5)]
              ">
                Cease To Be!
              </p>
            </motion.div>

          </div>
          {/* End UI overlay */}

        </div>
      </div>
    </>
  )
}
