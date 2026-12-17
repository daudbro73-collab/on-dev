import { useRef, type PointerEvent } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Magnetic, Particles } from './effects'
import { smooth } from '../motion'

function Portal({ approach = false }: { approach?: boolean }) {
  const reduced = useReducedMotion()
  const spring = { stiffness: 145, damping: 21, mass: 0.9 }
  const angle = reduced ? 0 : (approach ? 13 : -13)
  const rx = useSpring(0, spring)
  const ry = useSpring(angle, spring)
  const lift = useSpring(0, spring)
  const pointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (reduced || event.pointerType !== 'mouse') return
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.x) / rect.width
    const y = (event.clientY - rect.y) / rect.height
    el.style.setProperty('--shine-x', `${100 * x}%`)
    el.style.setProperty('--shine-y', `${100 * y}%`)
    rx.set((0.5 - y) * 12)
    ry.set(angle * 0.5 + (x - 0.5) * 13)
    lift.set(-7)
  }
  return (
    <motion.div className={'portal-wrap ' + (approach ? 'portal-left' : 'portal-right')}
      initial={reduced ? false : { opacity: 0, x: approach ? -38 : 38, y: 14 }}
      animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.86, ease: smooth, delay: 0.26 }}>
      <motion.a href={approach ? '#approach' : '#services'} className="glass-portal relative block"
        style={{ rotateX: rx, rotateY: ry, y: lift }}
        onPointerMove={pointerMove} onPointerLeave={() => { rx.set(0); ry.set(angle); lift.set(0) }}>
        <span className="portal-shine" aria-hidden="true" />
        <span className="portal-icon" aria-hidden="true">
          <img width="376" height="376" src={`/media/icons/${approach ? 'layers' : 'cubes'}.webp`} alt="" draggable="false" />
        </span>
        <span className="portal-arrow" aria-hidden="true"><ArrowUpRight strokeWidth={1.6} /></span>
        <span className="portal-label">{approach ? 'МОЙ ПОДХОД' : 'МОИ УСЛУГИ'}</span>
      </motion.a>
    </motion.div>
  )
}

export default function Hero() {
  const container = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: container, offset: ['start start', 'end start'] })
  const headingY = useTransform(scrollYProgress, [0, 1], [0, -90])
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 105])
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.065])
  const waveY = useTransform(scrollYProgress, [0, 1], [0, 155])
  const fadeOut = useTransform(scrollYProgress, [0, 0.44], [1, 0])
  const x = useSpring(0, { stiffness: 56, damping: 18 })
  const y = useSpring(0, { stiffness: 56, damping: 18 })
  const glowX = useMotionValue(0)
  const glowY = useMotionValue(0)
  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== 'mouse') return
    const bounds = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX / bounds.width - 0.5) * 14)
    y.set(((e.clientY - bounds.top) / bounds.height - 0.5) * 9)
    glowX.set(e.clientX)
    glowY.set(e.clientY - bounds.top)
  }
  return (
    <section id="home" ref={container} className="hero relative isolate overflow-hidden" aria-labelledby="intro-title"
      onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }}>
      <div className="hero-stage absolute inset-0">
        <div className="hero-halo" aria-hidden="true" />
        <motion.img className="hero-wave" aria-hidden="true" style={reduced ? {} : { y: waveY }}
          src="/media/atmosphere.webp" srcSet="/media/atmosphere-sm.webp 840w, /media/atmosphere.webp 1536w" sizes="100vw" width="1536" height="1024" alt="" draggable="false" />
        <svg className="light-trails pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="trail">
              <stop stopColor="#baffdf" stopOpacity="0" /><stop offset=".09" stopColor="#a6ffdf" stopOpacity=".7" />
              <stop offset=".2" stopColor="#86f8ce" stopOpacity=".17" /><stop offset=".35" stopColor="#aaffdf" stopOpacity=".68" />
              <stop offset=".73" stopColor="#86f8ce" stopOpacity=".34" /><stop offset=".9" stopColor="#aaffef" stopOpacity=".84" />
              <stop offset="1" stopColor="#baffdf" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M-10 397Q700 1080 1452 430M-10 465Q700 1030 1452 366" stroke="url(#trail)" />
          <path d="M-10 552Q700 881 1452 507" stroke="url(#trail)" strokeWidth=".7" />
        </svg>
        <Particles count={82} />
        {!reduced && <motion.div aria-hidden="true" className="cursor-glow" style={{ x: glowX, y: glowY }} />}
        <motion.div className="hero-copy text-center" style={reduced ? {} : { y: headingY, opacity: fadeOut }}>
          <h1 id="intro-title" aria-label="IT-РЕШЕНИЯ ДЛЯ БИЗНЕСА">
            <span className="line-window"><span className="title-line">IT-РЕШЕНИЯ <span className="kern-d">Д</span>ЛЯ</span></span>{' '}
            <span className="line-window mint"><span className="title-line">БИЗНЕСА</span></span>
          </h1>
          <p className="hero-subtitle flex items-center justify-center">
            <span>Разработка</span><span className="caption-dot">·</span><span>Автоматизация</span><span className="caption-dot">·</span><span>Искусственный интеллект</span>
          </p>
        </motion.div>
        <div className="portrait-shell pointer-events-none">
          <motion.div style={reduced ? {} : { y: photoY, scale: photoScale }}>
            <motion.div className="relative" style={{ x, y }} initial={reduced ? false : { opacity: 0.24, scale: 1.045 }}
              animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.02, ease: smooth, delay: 0.05 }}>
              <img className="portrait" src="/media/on-dev.webp" srcSet="/media/on-dev-sm.webp 512w, /media/on-dev.webp 800w" sizes="(max-width: 580px) 106vw, (max-width: 1024px) 69vw, 55vh" fetchPriority="high" width="800" height="1200" alt="ON-Dev — IT-разработчик и интегратор" draggable="false" />
              <img className="absolute left-[28%] top-[43.333333%] h-auto w-[44%]" src="/media/on-dev-print.webp" width="352" height="160" fetchPriority="high" alt="" draggable="false" />
              <img className="rim-light" src="/media/edge.webp" width="640" height="960" alt="" aria-hidden="true" />
            </motion.div>
          </motion.div>
        </div>
        <div className="hero-ground" aria-hidden="true" />
        <div className="portal-shelf flex items-center justify-between">
          <Portal approach />
          <Portal />
        </div>
        <div className="hero-down">
          <Magnetic distance={6}>
            <a className="round-control" href="#services" aria-label="Прокрутить к услугам"><ArrowDown strokeWidth={1.65} /></a>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
