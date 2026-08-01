'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import NextImage from 'next/image'
import Link from 'next/link'

const LOGO_SRC = '/assets/logo.png'
const SCROLL_DISTANCE = 150

export default function Navbar() {
  const { scrollY } = useScroll()

  // ── Logo Transformations ─────────────────────────────────────────────────
  // We use pure percentage/pixel positioning so it is 100% responsive and requires no JS math.
  // Start (scrollY = 0):
  //   left: 50%, x: -160px -> Centers the 320px logo exactly in the middle of the screen.
  //   y: 350 -> Pushes it down 350px (raw number guarantees perfect Framer Motion interpolation).
  //   scale: 1.0
  // End (scrollY = 150):
  //   left: 0%, x: 32px -> Docks the left edge exactly 32px inside the pill container (matching px-8 padding).
  //   y: 0 -> Rests vertically inside the pill.
  //   scale: 0.25 -> Shrinks to fit. We use originX: 0 so the left edge stays anchored!
  
  const logoY = useTransform(scrollY, [0, SCROLL_DISTANCE], [350, 0])
  const logoScale = useTransform(scrollY, [0, SCROLL_DISTANCE], [1, 0.25])
  const logoLeft = useTransform(scrollY, [0, SCROLL_DISTANCE], ['50%', '0%'])
  const logoX = useTransform(scrollY, [0, SCROLL_DISTANCE], ['-160px', '48px'])
  
  // ── Navbar Fade In ───────────────────────────────────────────────────────
  // Fade in the pill background and links *after* the logo starts moving (100 -> 150px)
  const navOpacity = useTransform(scrollY, [100, SCROLL_DISTANCE], [0, 1])

  return (
    <header className="fixed top-[27px] left-0 w-full z-[100] flex justify-center px-4 md:px-0 pointer-events-none">
      
      {/* ── The Unified Glass Pill Container ── */}
      <motion.div 
        style={{ opacity: navOpacity }}
        className="
          pointer-events-auto w-[90vw] max-w-5xl h-16 px-12 relative
          flex items-center justify-between rounded-full z-[100]
          bg-black/30 backdrop-blur-2xl 
          border border-white/10 border-t-white/20 border-b-black/60
          shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_8px_32px_rgba(0,0,0,0.5)]
          bg-gradient-to-b from-white/5 to-transparent
        "
      >
        {/* Left Slot: Empty placeholder for the traveling logo to dock into */}
        <div className="w-[120px]" /> 
        
        {/* Center Slot: Navigation Links (Absolutely centered in the pill) */}
        <nav className="hidden md:flex gap-10 items-center absolute left-1/2 -translate-x-1/2">
          <Link href="#log-pose" className="text-xs font-bold text-zinc-300 hover:text-white transition-colors uppercase tracking-[0.2em] drop-shadow-md">Log Pose</Link>
          <Link href="#crew" className="text-xs font-bold text-zinc-300 hover:text-white transition-colors uppercase tracking-[0.2em] drop-shadow-md">The Crew</Link>
          <Link href="#bounties" className="text-xs font-bold text-zinc-300 hover:text-white transition-colors uppercase tracking-[0.2em] drop-shadow-md">Bounties</Link>
        </nav>
        
        {/* Right Slot: CTA Button */}
        {/* <div className="hidden md:flex w-[120px] justify-end">
          <button className="
            bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 
            border border-red-400/30 text-white font-bold text-[10px] px-6 py-2 rounded-full 
            uppercase tracking-[0.2em] transition-all 
            shadow-[0_0_15px_rgba(220,38,38,0.5),inset_0_1px_1px_rgba(255,255,255,0.3)]
          ">
            Embark
          </button>
        </div> */}
      </motion.div>

      {/* ── Floating Centered Logo (Travels Diagonally) ── */}
      {/* 
        We place the logo in a tracking wrapper that has the EXACT same dimensions 
        as the pill (w-[90vw] max-w-5xl). This allows us to use `left: 50%` to center 
        it, and `left: 0%` to dock it, completely avoiding complex JS math!
      */}
      <div className="absolute top-0 left-0 w-full h-16 pointer-events-none flex justify-center items-center z-[110]">
        <div className="w-[90vw] max-w-5xl h-16 relative">
          <motion.div
            style={{ 
              y: logoY, 
              left: logoLeft, 
              x: logoX, 
              scale: logoScale,
              originX: 0,
              originY: 0.5
            }}
            className="absolute top-0 h-16 pointer-events-auto flex items-center"
          >
            <div className="relative w-80 h-40">
              <NextImage
                src={LOGO_SRC}
                alt="One Piece"
                fill
                sizes="320px"
                className="object-contain drop-shadow-[0_0_35px_rgba(234,179,8,0.3)]"
                priority
              />
            </div>
          </motion.div>
        </div>
      </div>

    </header>
  )
}
