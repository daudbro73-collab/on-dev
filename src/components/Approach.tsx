import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Reveal, TitleLine } from './effects'
import { smooth } from '../motion'

const steps = [
  { label: 'Знакомство', title: 'Разбираюсь в задаче', text: 'Обсуждаем, как работает ваш бизнес и что хочется изменить. Определяем, для кого создаём решение и как поймём, что оно принесло пользу.' },
  { label: 'Проектирование', title: 'Собираю план проекта', text: 'Описываю ключевые сценарии, подбираю технологии и показываю прототип. Согласуем объём работ, сроки и стоимость каждого этапа.' },
  { label: 'Разработка', title: 'Создаю решение', text: 'Двигаюсь короткими этапами. Показываю рабочие версии, подключаю нужные сервисы и учитываю обратную связь по ходу разработки.' },
  { label: 'Проверка', title: 'Проверяю на практике', text: 'Тестирую основные сценарии, нагрузку и поведение системы при ошибках. Вместе с командой проходим реальные задачи и уточняем детали.' },
  { label: 'Запуск', title: 'Запускаю и поддерживаю', text: 'Переношу решение в рабочую среду, передаю документацию и обучаю команду. После запуска отслеживаю работу системы и помогаю с развитием.' },
]

function Wave({ step }: { step: number }) {
  return (
    <svg className="step-wave" viewBox="0 0 600 340" fill="none" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 38 }, (_, i) => {
        const amplitude = Math.cos(step * 1.25) * 100
        return <path key={i} d={`M -10 ${267 + i * 3} C 158 ${245 - i * 5.2} 170 ${80 + amplitude + 6.8 * i} 313 ${171 + amplitude * 0.48 + i * 2} S 459 ${8 + i * 5 - amplitude} 635 ${85 + i * 5}`} stroke="currentColor" strokeWidth="0.85" />
      })}
    </svg>
  )
}

export default function Approach() {
  const [step, setStep] = useState(0)
  const reduced = useReducedMotion()
  const touchStart = useRef<[number, number] | null>(null)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const change = (next: number, focus = false) => {
    const selected = Math.max(0, Math.min(steps.length - 1, next))
    setStep(selected)
    if (focus) tabs.current[selected]?.focus()
  }
  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowLeft: step - 1, ArrowRight: step + 1, Home: 0, End: steps.length - 1 }
    if (keys[e.key] !== undefined) { e.preventDefault(); change(keys[e.key], true) }
  }
  return (
    <section className="approach-section section-frame" id="approach" aria-labelledby="approach-title">
      <div className="approach-header flex items-center justify-between">
        <h2 className="section-title" id="approach-title"><TitleLine>МОЙ ПОДХОД</TitleLine></h2>
        <div className="step-arrows flex items-center">
          <button className="round-control" aria-label="Предыдущий этап" disabled={step === 0} onClick={() => change(step - 1)}><ArrowLeft /></button>
          <button className="round-control" aria-label="Следующий этап" disabled={step === steps.length - 1} onClick={() => change(step + 1)}><ArrowRight /></button>
        </div>
      </div>
      <Reveal>
        <div className="step-tabs relative grid grid-cols-5" role="tablist" aria-label="Этапы проекта" onKeyDown={onKey}>
          <div className="step-track" aria-hidden="true"><span style={{ width: `${step * 25}%` }} /></div>
          {steps.map(({ label }, i) => (
            <button key={label} type="button" className={i <= step ? 'is-passed' : ''} role="tab" id={`tab-${i}`}
              aria-controls="step-info" aria-selected={step === i} aria-label={`Этап ${i + 1}. ${label}`} tabIndex={step === i ? 0 : -1}
              onClick={() => change(i)} ref={(button) => { tabs.current[i] = button }}>
              <span className="step-marker" aria-hidden="true" />
              <span className="step-title">{label}</span><span className="step-count">0{i + 1}</span>
            </button>
          ))}
        </div>
        <div className="step-info relative overflow-hidden" role="tabpanel" id="step-info" aria-labelledby={`tab-${step}`} tabIndex={0}
          onTouchStart={(e) => { touchStart.current = [e.touches[0].clientX, e.touches[0].clientY] }}
          onTouchEnd={(e) => {
            if (!touchStart.current) return
            const [x, y] = touchStart.current
            const dx = x - e.changedTouches[0].clientX
            if (Math.abs(dx) > 52 && Math.abs(dx) > 1.25 * Math.abs(y - e.changedTouches[0].clientY)) change(step + Math.sign(dx))
            touchStart.current = null
          }}>
          <motion.div key={step} className="step-inner flex items-center" initial={reduced ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: smooth }}>
            <Wave step={step} />
            <span className="step-number" aria-hidden="true">0{step + 1}</span>
            <div className="step-text relative" aria-live="polite">
              <h3>{steps[step].title}</h3>
              <p>{steps[step].text}</p>
            </div>
          </motion.div>
        </div>
      </Reveal>
    </section>
  )
}
