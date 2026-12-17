import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, LoaderCircle, X } from 'lucide-react'

type Field = 'name' | 'contact' | 'message' | 'recipient'
type Errors = Partial<Record<Field, string>>
type Notice = { message: string; kind: 'info' | 'error' }

const defaultAddress = String(import.meta.env.VITE_CONTACT_EMAIL ?? '').trim()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isContactValid(value: string) {
  const length = value.replace(/\D/g, '').length
  return emailPattern.test(value) || /^@[a-zA-Z0-9_]{3,32}$/.test(value) || (/^\+?[\d ()-]+$/.test(value) && length >= 7 && length <= 15)
}

export default function ContactDialog({ topic, onDismiss }: { topic: string; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const [subject, setSubject] = useState(topic)
  const [delivery, setDelivery] = useState<'mail' | 'smtp'>('mail')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const [manualCopy, setManualCopy] = useState('')

  useLayoutEffect(() => {
    const el = dialog.current!
    el.showModal()
    const controller = new AbortController()
    // Local/static builds and unconfigured deployments always offer a real mail draft.
    fetch('/api/contact', { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
          const config = await res.json()
          if (!controller.signal.aborted && config.smtp === true) setDelivery('smtp')
        }
      }).catch(() => { /* A draft does not depend on a server. */ })
    return () => { controller.abort(); el.close() }
  }, [])

  useLayoutEffect(() => {
    const el = dialog.current
    if (notice && el) el.scrollTop = el.scrollHeight
  }, [notice, manualCopy])

  function getBrief(copy = false) {
    const element = form.current!
    const data = new FormData(element)
    const field = (key: string) => String(data.get(key) || '').trim()
    const name = field('name'), contact = field('contact'), message = field('message')
    const recipient = field('recipient') || defaultAddress
    const invalid: Errors = {}
    if (name.length < 2) invalid.name = 'Укажите имя (минимум 2 символа)'
    if (!isContactValid(contact)) invalid.contact = 'Введите e-mail, телефон или @ник'
    if (message.length < 8) invalid.message = 'Опишите задачу чуть подробнее (от 8 символов)'
    if (!copy && delivery === 'mail' && recipient && !emailPattern.test(recipient)) invalid.recipient = 'Проверьте адрес получателя'
    setErrors(invalid)
    setNotice(null)
    setManualCopy('')
    const first = Object.keys(invalid)[0]
    if (first) {
      element.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return null
    }
    const title = `ON-Dev: ${subject || 'обсуждение проекта'}`
    const body = `${subject ? `Направление: ${subject}\n\n` : ''}${message}\n\nИмя: ${name}\nКонтакт: ${contact}`
    return { title, body, recipient, fields: { name, contact, message, subject, website: field('website') } }
  }

  async function copyBrief() {
    const brief = getBrief(true)
    if (!brief) return
    const text = `${brief.title}\n\n${brief.body}`
    try {
      await navigator.clipboard.writeText(text)
      setNotice({ message: 'Текст заявки скопирован. Его можно отправить в почте или мессенджере.', kind: 'info' })
    } catch {
      setManualCopy(text)
      setNotice({ message: 'Выделите и скопируйте текст заявки ниже.', kind: 'info' })
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const brief = getBrief()
    if (!brief || sending) return
    if (delivery === 'mail') {
      const recipient = encodeURIComponent(brief.recipient).replace(/%40/g, '@')
      window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(brief.title)}&body=${encodeURIComponent(brief.body)}`
      setNotice({ message: 'Отправьте письмо в почтовом приложении. Если оно не открылось, скопируйте текст заявки.', kind: 'info' })
      return
    }
    setSending(true)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(brief.fields),
        signal: AbortSignal.timeout(22000),
      })
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('No receipt')
      setSent(true)
    } catch {
      setNotice({ message: 'Не удалось подтвердить отправку. Попробуйте ещё раз или скопируйте заявку.', kind: 'error' })
    } finally { setSending(false) }
  }

  function propsFor(id: Field) {
    return {
      id: `brief-${id}`, name: id, 'aria-invalid': !!errors[id], 'aria-describedby': errors[id] ? `${id}-error` : undefined,
      onChange: () => { setErrors((prev) => ({ ...prev, [id]: undefined })); setNotice(null); setManualCopy('') },
    }
  }
  function errorFor(id: Field) {
    return errors[id] ? <small className="field-error" role="alert" id={`${id}-error`}>{errors[id]}</small> : null
  }

  return (
    <dialog ref={dialog} className="contact-dialog" aria-labelledby="dialog-title"
      onCancel={(e) => { e.preventDefault(); if (!sending) onDismiss() }}
      onClick={(e) => { if (e.target === e.currentTarget && !sending) onDismiss() }}>
      <div className="dialog-body relative">
        <button type="button" aria-label="Закрыть форму" className="round-control dialog-close" onClick={onDismiss} disabled={sending}><X /></button>
        {sent ? (
          <div className="delivery-confirmation flex flex-col items-center text-center">
            <Check className="mint" size={42} />
            <h2 id="dialog-title">Заявка отправлена</h2>
            <p>Почтовый сервер принял ваше письмо.</p>
            <button type="button" onClick={onDismiss} className="outline-cta">Закрыть</button>
          </div>
        ) : (
          <>
            <h2 id="dialog-title">Обсудить проект</h2>
            {subject && <div className="topic-pill inline-flex items-center">{subject}<button type="button" aria-label="Убрать тему" onClick={() => setSubject('')}><X size={16} /></button></div>}
            <form ref={form} onSubmit={submit} noValidate>
              <div className="form-row grid gap-4 sm:grid-cols-2">
                <label>Имя<input {...propsFor('name')} placeholder="Ваше имя" required maxLength={80} autoComplete="name" />{errorFor('name')}</label>
                <label>Ваш контакт<input {...propsFor('contact')} placeholder="E-mail, телефон или @ник" required maxLength={140} autoComplete="email" />{errorFor('contact')}</label>
              </div>
              <label>О проекте<textarea {...propsFor('message')} rows={4} placeholder="Что хотите создать или улучшить?" required maxLength={1600} />{errorFor('message')}</label>
              <input aria-hidden="true" tabIndex={-1} autoComplete="off" className="hidden" name="website" />
              {delivery === 'mail' && (
                <div className="recipient-area">
                  {!defaultAddress && <label>Кому · ON-Dev<input {...propsFor('recipient')} type="email" autoComplete="off" placeholder="Укажите e-mail получателя" maxLength={180} />{errorFor('recipient')}</label>}
                  <p>{defaultAddress ? `Получатель: ${defaultAddress}. ` : 'Адрес ON-Dev не указан. Добавьте его здесь или в почте. '}Форма подготовит черновик, отправка — в почтовом приложении.</p>
                </div>
              )}
              <div className="dialog-actions flex items-center">
                <button type="submit" className="solid-cta" disabled={sending}>{sending ? <>Отправка <LoaderCircle className="animate-spin" /></> : <>{delivery === 'smtp' ? 'Отправить заявку' : 'Открыть почту'} <ArrowUpRight /></>}</button>
                <button type="button" className="copy-button inline-flex items-center" onClick={copyBrief} disabled={sending}><Copy size={18} />Скопировать</button>
              </div>
              {notice && <p role="status" className={'form-notice ' + notice.kind}>{notice.message}</p>}
              {manualCopy && <textarea aria-label="Текст заявки" rows={5} value={manualCopy} readOnly onFocus={(e) => e.target.select()} />}
            </form>
          </>
        )}
      </div>
    </dialog>
  )
}
