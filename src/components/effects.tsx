import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion, useSpring } from 'framer-motion'
import { smooth } from '../motion'

export function Spark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M12 0c1.32 8.34 3.66 10.67 12 12-8.34 1.33-10.68 3.66-12 12C10.67 15.66 8.34 13.33 0 12 8.34 10.67 10.67 8.34 12 0Z" />
    </svg>
  )
}

export function Magnetic({ children, distance = 5 }: { children: ReactNode; distance?: number }) {
  const reduced = useReducedMotion()
  const spring = { stiffness: 210, damping: 17, mass: 0.65 }
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  function track(e: PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    x.set(((e.clientX - rect.left) / rect.width - 0.5) * distance * 2.2)
    y.set(((e.clientY - rect.top) / rect.height - 0.5) * distance * 1.7)
  }
  return (
    <div className="magnet inline-flex" onPointerMove={track} onPointerLeave={() => { x.set(0); y.set(0) }}>
      <motion.div className="inline-flex" style={{ x, y }}>{children}</motion.div>
    </div>
  )
}

type RevealProps = { children: ReactNode; className?: string; delay?: number }

export function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const reduced = useReducedMotion()
  return (
    <motion.div className={className} initial={reduced ? false : { y: 28, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.12 }}
      transition={{ ease: smooth, duration: 0.78, delay: reduced ? 0 : delay }}>
      {children}
    </motion.div>
  )
}

export function TitleLine({ children, delay = 0, mint = false }: RevealProps & { mint?: boolean }) {
  const reduced = useReducedMotion()
  const windowRef = useRef<HTMLSpanElement>(null)
  const visible = useInView(windowRef, { once: true, amount: 0.1 })
  return (
    <span ref={windowRef} className={'line-window' + (mint ? ' mint' : '')}>
      <motion.span className="title-line" initial={false}
        animate={reduced || visible ? { y: 0, opacity: 1 } : { y: '112%', opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.86, ease: smooth, delay: reduced ? 0 : delay }}>
        {children}
      </motion.span>
    </span>
  )
}

// A small, deterministic dust layer. There is no animation loop when off screen.
export function Particles({ count = 65 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || reduced) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let seed = count + 11
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const dots = Array.from({ length: count }, () => ({
      x: random(), y: random(), size: random() ** 2 * 1.2 + 0.32,
      phase: random() * 6.28, speed: random() * 0.5 + 0.18,
    }))
    let width = 0
    let height = 0
    let last = -1
    let frame = 0
    let inView = false
    const updateSize = () => {
      const density = Math.min(devicePixelRatio, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * density
      canvas.height = height * density
      ctx.setTransform(density, 0, 0, density, 0, 0)
    }
    const paint = (time: number) => {
      frame = requestAnimationFrame(paint)
      if (time - last < 34) return
      last = time
      const t = time / 1000
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#aaffdf'
      for (const dot of dots) {
        const opacity = 0.42 + 0.36 * Math.sin(dot.phase + t * dot.speed * 1.42)
        const x = dot.x * width + 10 * Math.sin(dot.phase + t * dot.speed)
        const y = (dot.y * height - t * dot.speed * 8) % height
        ctx.globalAlpha = opacity
        ctx.beginPath()
        ctx.arc(x, y < 0 ? height + y : y, dot.size, 0, 2 * Math.PI)
        ctx.fill()
      }
    }
    const run = () => {
      cancelAnimationFrame(frame)
      if (inView && !document.hidden) frame = requestAnimationFrame(paint)
    }
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run() })
    const size = new ResizeObserver(updateSize)
    size.observe(canvas)
    visibility.observe(canvas)
    document.addEventListener('visibilitychange', run)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', run)
      size.disconnect()
      visibility.disconnect()
    }
  }, [count, reduced])
  return <canvas className="particles pointer-events-none absolute" aria-hidden="true" ref={ref} />
}
