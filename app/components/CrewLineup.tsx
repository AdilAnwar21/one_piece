'use client'

import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const CREW_BG = '/assets/crew_lineup_bg.webp'

const CHARACTERS = [
  { id: 'jinbe', slug: 'jinbe', nameEN: 'Jinbe', nameJP: 'ジンベエ', role: 'Helmsman', bounty: '฿ 1,100,000,000', hitbox: { left: '7%', top: '25%', width: '15%', height: '65%' } },
  { id: 'brook', slug: 'brook', nameEN: 'Brook', nameJP: 'ブルック', role: 'Musician', bounty: '฿ 383,000,000', hitbox: { left: '20%', top: '15%', width: '10%', height: '75%' } },
  { id: 'franky', slug: 'franky', nameEN: 'Franky', nameJP: 'フランキー', role: 'Shipwright', bounty: '฿ 394,000,000', hitbox: { left: '30%', top: '20%', width: '11%', height: '70%' } },
  { id: 'robin', slug: 'robin', nameEN: 'Nico Robin', nameJP: 'ニコ・ロビン', role: 'Archaeologist', bounty: '฿ 930,000,000', hitbox: { left: '41%', top: '35%', width: '6%', height: '55%' } },
  { id: 'chopper', slug: 'chopper', nameEN: 'Tony Tony Chopper', nameJP: 'トニートニー・チョッパー', role: 'Doctor', bounty: '฿ 1,000', hitbox: { left: '45%', top: '65%', width: '6%', height: '25%' } },
  { id: 'sanji', slug: 'sanji', nameEN: 'Sanji', nameJP: 'サンジ', role: 'Cook', bounty: '฿ 1,032,000,000', hitbox: { left: '49%', top: '35%', width: '8%', height: '55%' } },
  { id: 'zoro', slug: 'zoro', nameEN: 'Roronoa Zoro', nameJP: 'ロロノア・ゾロ', role: 'Combatant', bounty: '฿ 1,111,000,000', hitbox: { left: '57%', top: '35%', width: '8%', height: '55%' } },
  { id: 'luffy', slug: 'luffy', nameEN: 'Monkey D. Luffy', nameJP: 'モンキー・D・ルフィ', role: 'Captain', bounty: '฿ 3,000,000,000', hitbox: { left: '64%', top: '38%', width: '9%', height: '52%' } },
  { id: 'nami', slug: 'nami', nameEN: 'Nami', nameJP: 'ナミ', role: 'Navigator', bounty: '฿ 366,000,000', hitbox: { left: '73%', top: '40%', width: '6%', height: '50%' } },
  { id: 'usopp', slug: 'usopp', nameEN: 'Usopp', nameJP: 'ウソップ', role: 'Sniper', bounty: '฿ 500,000,000', hitbox: { left: '79%', top: '38%', width: '9%', height: '52%' } },
]

export default function CrewLineup() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const [hoveredChar, setHoveredChar] = useState<string | null>(null)
  const [isNavigating, setIsNavigating] = useState(false)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  // 1. Establishing Shot (0%): scale 0.625 fits the 160vw container exactly into 100vw width, looking like a cinematic full-width letterbox.
  // 2. Zoom In (0.0 -> 0.3): scale from 0.625 to 1.0, focusing on the left side (transformOrigin: left center).
  // 3. Horizontal Pan (0.3 -> 1.0): translate X from 0vw to -60vw across the remaining image.
  const scale = useTransform(scrollYProgress, [0, 0.3], [0.625, 1])
  const xPercent = useTransform(scrollYProgress, [0.3, 1], ['0vw', '-60vw'])

  const handleCharacterClick = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault()
    if (isNavigating) return
    setIsNavigating(true)
    // Quick exit animation delay before routing
    setTimeout(() => {
      router.push(`/characters/${slug}`)
    }, 400)
  }

  return (
    <section
      ref={sectionRef}
      className="relative h-[300vh] w-full bg-zinc-950 -mt-[100vh] z-0"
      aria-label="Crew lineup interactive scroll section"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        
        {/* ── Cinematic Letterbox Filler (Visible Behind the Zoomed-Out Image) ── */}
        <div className="absolute inset-0 z-0 flex flex-col justify-between py-8 px-6 md:py-12 md:px-12 pointer-events-none">
          {/* Blurred Backdrop */}
          <div className="absolute inset-0 z-0">
             <img src="/assets/crew_lineup_bg.webp" className="w-full h-full object-cover blur-3xl opacity-30 scale-110" alt="" />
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
        </div>

        <motion.div
          style={{ x: xPercent, scale, transformOrigin: 'left center' }}
          className="relative h-full w-[160vw] will-change-transform flex items-center z-10"
        >
          {/* Background Layer */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={CREW_BG}
            alt="One Piece crew lineup"
            className="h-screen w-[160vw] max-w-none object-cover object-left"
            draggable={false}
            onError={(e) => {
              ;(e.currentTarget as HTMLImageElement).style.display = 'none'
            }}
          />

          {/* Interactive Hitbox Layer */}
          <div className="absolute inset-0">
            {CHARACTERS.map((char) => {
              const isHovered = hoveredChar === char.id

              return (
                <Link
                  key={char.id}
                  href={`/characters/${char.slug}`}
                  onClick={(e) => handleCharacterClick(e, char.slug)}
                  onMouseEnter={() => setHoveredChar(char.id)}
                  onMouseLeave={() => setHoveredChar(null)}
                  className="absolute cursor-pointer flex items-center justify-center group z-10 hover:scale-[1.02] transition-transform duration-300"
                  style={{
                    left: char.hitbox.left,
                    top: char.hitbox.top,
                    width: char.hitbox.width,
                    height: char.hitbox.height,
                  }}
                  aria-label={`View ${char.nameEN}`}
                >
                  {/* Radial Glow Aura on Hover */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 pointer-events-none"
                      >
                        <div className="absolute inset-0 bg-gradient-radial from-amber-500/20 via-red-500/5 to-transparent blur-xl rounded-full scale-[1.5]" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Glassmorphism Popover Badge */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className="
                          absolute bottom-1/4 pointer-events-none
                          backdrop-blur-xl bg-black/60
                          border border-amber-500/30 p-5
                          rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]
                          flex flex-col items-center justify-center min-w-[220px]
                          whitespace-nowrap z-20
                        "
                      >
                        {/* Japanese Name */}
                        <span className="text-amber-500/80 font-black text-xl tracking-[0.2em] mb-1">
                          {char.nameJP}
                        </span>
                        
                        {/* English Name */}
                        <span className="text-white font-black text-lg uppercase tracking-wider mb-2">
                          {char.nameEN}
                        </span>

                        {/* Divider */}
                        <div className="w-full h-px bg-gradient-to-r from-transparent via-zinc-500 to-transparent mb-3" />

                        {/* Role & Bounty */}
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
                            {char.role}
                          </span>
                          <span className="text-amber-400 font-mono font-bold tracking-tight text-lg drop-shadow-[0_0_10px_rgba(251,191,36,0.3)]">
                            {char.bounty}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Link>
              )
            })}
          </div>
        </motion.div>

        {/* Global Exit Transition Overlay */}
        <AnimatePresence>
          {isNavigating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-zinc-950 z-50 pointer-events-none"
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
