import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import '@fontsource-variable/onest'
import Hero from './components/Hero'
import Services from './components/Services'
import Approach from './components/Approach'
import ContactDialog from './components/ContactDialog'
import { Magnetic, Particles, Reveal, Spark, TitleLine } from './components/effects'

type OpenProject = (topic?: string) => void

const navigation = [
  { label: 'Услуги', id: 'services' },
  { label: 'AI Future', id: 'ai-future' },
  { label: 'Мой подход', id: 'approach' },
  { label: 'Контакты', id: 'contact' },
]

function Logo({ header, onClick }: { header?: boolean; onClick?: () => void }) {
  return (
    <a href="#home" className="brand inline-flex items-center" aria-label="ON-Dev — на главную" onClick={onClick}>
      {header ? (
        <img src="/media/on-dev-mark.png" alt="ON-Dev" width="572" height="124" className="h-auto w-[4.35em]" />
      ) : (
        <>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M9.9 5.6A12.4 12.4 0 1 0 22.1 5.6" stroke="currentColor" strokeWidth="4.7" />
            <path d="M16 1.25V15.7" stroke="currentColor" strokeWidth="4.7" />
          </svg>
          <span>N<span className="brand-dash">-</span>Dev</span>
        </>
      )}
    </a>
  )
}

function Header({ onProject }: { onProject: OpenProject }) {
  const menu = useRef<HTMLDialogElement>(null)
  const burger = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    const sections = navigation.map(({ id }) => document.getElementById(id))
    const update = () => {
      setScrolled(window.scrollY > 32)
      let item = ''
      for (const target of sections) {
        if (target && target.getBoundingClientRect().top < window.innerHeight * 0.46) item = target.id
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) item = 'contact'
      setActive(item)
      if (menu.current?.open && !burger.current?.offsetWidth) menu.current.close()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const links = (mobile = false) => navigation.map(({ id, label }) => (
    <a href={'#' + id} key={id} aria-current={active === id ? 'location' : undefined} onClick={() => menu.current?.close()}>
      {label}{id === 'ai-future' && <Spark />}
      {mobile && <ArrowUpRight className="menu-arrow" strokeWidth={1.55} aria-hidden="true" />}
    </a>
  ))

  return (
    <>
      <header className={'site-header fixed inset-x-0 top-0 z-40 ' + (scrolled ? 'is-scrolled' : '')}>
        <div className="header-inner flex h-full items-center justify-between">
          <Logo header />
          <nav className="desktop-nav flex items-center" aria-label="Навигация по сайту">{links()}</nav>
          <div className="header-actions flex items-center">
            <Magnetic>
              <button className="outline-cta" onClick={() => onProject()}>
                <span>Обсудить<span className="project-word"> проект</span></span><ArrowUpRight aria-hidden="true" />
              </button>
            </Magnetic>
          </div>
          <button ref={burger} type="button" className="menu-toggle" aria-label="Открыть меню" aria-haspopup="dialog"
            aria-controls="mobile-menu" aria-expanded={menuOpen} onClick={() => { menu.current?.showModal(); setMenuOpen(true) }}>
            Меню <Menu size={24} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
        <motion.div aria-hidden="true" className="scroll-line" style={{ scaleX: scrollYProgress }} />
      </header>
      <dialog ref={menu} id="mobile-menu" className="mobile-menu" aria-label="Меню" onClose={() => setMenuOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) menu.current?.close() }}>
        <div className="header-inner flex items-center justify-between">
          <Logo header onClick={() => menu.current?.close()} />
          <button className="round-control" aria-label="Закрыть меню" onClick={() => menu.current?.close()}><X /></button>
        </div>
        <div className="menu-sheet">
          <nav className="flex flex-col" aria-label="Разделы сайта">{links(true)}</nav>
          <button className="solid-cta" onClick={() => { menu.current?.close(); onProject() }}>Обсудить проект <ArrowUpRight /></button>
        </div>
      </dialog>
    </>
  )
}

function AiFuture({ onProject }: { onProject: OpenProject }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [-18, 24])
  const y = useTransform(scrollYProgress, [0, 1], [60, -80])
  return (
    <section ref={ref} id="ai-future" className="future-section relative isolate overflow-hidden" aria-labelledby="future-title">
      <Particles count={45} />
      <div className="section-frame relative">
        <div className="future-copy relative z-10">
          <Reveal className="future-label flex items-center"><Spark /> AI FUTURE</Reveal>
          <h2 className="section-title" id="future-title">
            <TitleLine>БУДУЩЕЕ</TitleLine>{' '}
            <TitleLine delay={0.07}>УЖЕ МОЖНО</TitleLine>{' '}
            <TitleLine mint delay={0.14}>ИСПОЛЬЗОВАТЬ</TitleLine>
          </h2>
          <Reveal delay={0.18}>
            <p>Научу работать с нейросетями и&nbsp;внедрять искусственный интеллект в&nbsp;реальные задачи</p>
            <Magnetic>
              <button className="outline-cta" onClick={() => onProject('AI Future — обучение и внедрение ИИ')}>Обсудить задачу <ArrowUpRight /></button>
            </Magnetic>
          </Reveal>
        </div>
        <motion.div className="future-art" style={reduced ? {} : { y, rotate }} aria-hidden="true">
          <img loading="lazy" decoding="async" width="1024" height="1024" src="/media/future.webp" srcSet="/media/future-sm.webp 640w, /media/future.webp 1024w" sizes="(max-width: 760px) 92vw, 56vw" alt="" />
        </motion.div>
      </div>
    </section>
  )
}

function Contact({ onProject }: { onProject: OpenProject }) {
  return (
    <section className="final-section relative isolate flex flex-col overflow-hidden" id="contact" aria-labelledby="contact-title">
      <img className="closing-wave" loading="lazy" alt="" src="/media/atmosphere.webp" srcSet="/media/atmosphere-sm.webp 840w, /media/atmosphere.webp 1536w" sizes="100vw" />
      <Particles count={58} />
      <div className="final-content relative z-10 flex flex-1 flex-col items-center text-center">
        <h2 id="contact-title" className="section-title">
          <TitleLine>ЕСТЬ ИДЕЯ?</TitleLine>{' '}
          <TitleLine delay={0.09}>СОЗДАДИМ ЕЁ <span className="mint">ВМЕСТЕ</span></TitleLine>
        </h2>
        <Reveal delay={0.2}>
          <Magnetic distance={8}>
            <button className="solid-cta" onClick={() => onProject()}>ОБСУДИТЬ ПРОЕКТ <ArrowUpRight strokeWidth={2} /></button>
          </Magnetic>
        </Reveal>
      </div>
      <footer className="section-frame relative z-10 flex items-center justify-end">
        <small>© ON-Dev, {new Date().getFullYear()}</small>
        <a className="back-up inline-flex items-center" href="#home" aria-label="Наверх"><span>Наверх</span><ArrowUp /></a>
      </footer>
    </section>
  )
}

export default function App() {
  const [topic, setTopic] = useState<string | null>(null)
  const onProject: OpenProject = (subject = '') => setTopic(subject)
  return (
    <MotionConfig reducedMotion="user">
      <Header onProject={onProject} />
      <main>
        <Hero />
        <Services onProject={onProject} />
        <AiFuture onProject={onProject} />
        <Approach />
        <Contact onProject={onProject} />
      </main>
      {topic !== null && <ContactDialog topic={topic} onDismiss={() => setTopic(null)} />}
    </MotionConfig>
  )
}
