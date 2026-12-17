import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Plus } from 'lucide-react'
import { Reveal, TitleLine } from './effects'
import { smooth } from '../motion'

const services = [
  { title: 'Корпоративные сайты', icon: 'web', text: 'Создаю сайты, которые показывают сильные стороны компании. Продумываю структуру, подключаю аналитику и передаю заявки в CRM.' },
  { title: 'Веб-приложения', icon: 'code', text: 'Разрабатываю личные кабинеты, онлайн-сервисы и внутренние инструменты. Связываю интерфейс, сервер и данные в одну систему.' },
  { title: 'CRM и ERP', icon: 'data', text: 'Настраиваю работу с клиентами, заказами и ресурсами. Переношу данные, разделяю права доступа и собираю отчёты для команды.' },
  { title: 'Автоматизация бизнеса', icon: 'gear', text: 'Нахожу повторяющиеся действия и автоматизирую их: от обработки заявок и выставления счетов до подготовки ежедневной сводки.' },
  { title: 'API-интеграции', icon: 'links', text: 'Соединяю сайты, CRM, платёжные системы и внешние сервисы. Настраиваю обмен данными и контроль ошибок.' },
  { title: 'ИИ-ассистенты и AI-агенты', icon: 'stars', text: 'Создаю помощников, которые отвечают по базе знаний, уточняют запрос и выполняют действия в ваших сервисах в рамках заданных полномочий.' },
  { title: 'Внедрение нейросетей', icon: 'nodes', text: 'Подбираю модели для работы с документами, контентом и данными. Проверяю качество на ваших примерах и встраиваю решение в рабочий процесс.' },
  { title: 'Блокчейн-решения', icon: 'cubes', text: 'Проектирую сервисы со смарт-контрактами, подключаю кошельки и настраиваю получение данных из блокчейна.' },
  { title: 'IT-консультации', icon: 'chat', text: 'Разбираю задачу или существующий продукт. Сравниваю варианты реализации, объясняю риски и помогаю составить план развития.' },
  { title: 'Обучение работе с нейросетями', icon: 'layers', text: 'Провожу индивидуальные и командные занятия. На ваших задачах учимся формулировать запросы, проверять ответы и собирать свои сценарии.' },
]

export default function Services({ onProject }: { onProject: (topic: string) => void }) {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [featured, setFeatured] = useState(0)
  const reduced = useReducedMotion()
  return (
    <section className="services-section section-frame relative" id="services" aria-labelledby="services-title">
      <div className="service-showcase">
        <h2 className="section-title" id="services-title"><TitleLine>МОИ УСЛУГИ</TitleLine></h2>
        <Reveal className="icon-stage" delay={0.08}>
          <div className="service-orbit orbit-one" /><div className="service-orbit orbit-two" />
          {services.map((item, i) => (
            <img key={item.icon} className={'service-sculpture ' + (i === featured ? 'is-featured' : '')}
              loading="lazy" decoding="async" src={`/media/icons/${item.icon}.webp`} alt="" width="376" height="376" />
          ))}
        </Reveal>
      </div>
      <div className="service-list">
        {services.map((item, i) => {
          const open = expanded === i
          return (
            <Reveal key={item.icon} className={'service-row' + (open ? ' is-open' : '')}>
              <h3>
                <button className="service-trigger flex w-full items-center text-left"
                  id={`service-${i}`} aria-expanded={open} aria-controls={`description-${i}`}
                  onPointerEnter={() => setFeatured(i)} onFocus={() => setFeatured(i)}
                  onClick={() => { setExpanded(open ? null : i); setFeatured(i) }}>
                  <span className="service-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <img loading="lazy" width="54" height="54" className="service-mobile-icon" src={`/media/icons/${item.icon}.webp`} alt="" />
                  <span className="service-name">{item.title}</span>
                  <Plus className="service-plus" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </h3>
              <motion.div id={`description-${i}`} role="region" aria-labelledby={`service-${i}`} inert={!open}
                className="overflow-hidden" initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                onAnimationComplete={() => {
                  if (!open) return
                  const row = document.getElementById(`service-${i}`)?.closest('.service-row')
                  if (!row) return
                  const { top, bottom } = row.getBoundingClientRect()
                  if (bottom > 70 && top < innerHeight && (top < 84 || bottom > innerHeight - 15)) {
                    row.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
                  }
                }}
                transition={{ duration: reduced ? 0 : 0.44, ease: smooth }}>
                <div className="service-details">
                  <p>{item.text}</p>
                  <button className="text-link inline-flex items-center" onClick={() => onProject(item.title)}>Обсудить проект <ArrowUpRight /></button>
                </div>
              </motion.div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
