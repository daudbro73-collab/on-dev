import nodemailer from 'nodemailer'
import { env } from 'node:process'

// The destination is server-controlled. A visitor can never choose an SMTP recipient.
const to = env.CONTACT_EMAIL || env.VITE_CONTACT_EMAIL
const ready = Boolean(env.SMTP_URL && env.CONTACT_FROM && to)
const recent = new Map()

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'GET') return res.status(200).json({ smtp: ready })
  if (req.method !== 'POST') return res.status(405).end()
  if (!ready) return res.status(503).json({ accepted: false })
  if (!req.headers['content-type']?.startsWith('application/json') || req.headers['sec-fetch-site'] === 'cross-site') return res.status(400).end()
  if (Number(req.headers['content-length'] || '0') > 12000) return res.status(413).end()
  const body = req.body || {}
  const read = key => typeof body[key] === 'string' ? body[key].trim() : ''
  const name = read('name'), contact = read('contact'), message = read('message'), subject = read('subject')
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
  const phone = /^\+?[\d ()-]+$/.test(contact) && /^\d{7,15}$/.test(contact.replace(/\D/g, ''))
  if (body.website || name.length < 2 || name.length > 80 || contact.length > 140 || message.length < 8 || message.length > 1600 || subject.length > 100 || /[\r\n]/.test(name + contact + subject) || !(email || phone || /^@[A-Za-z0-9_]{3,32}$/.test(contact))) return res.status(422).end()
  const key = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress
  const now = Date.now()
  for (const [id, time] of recent) if (now - time >= 20000) recent.delete(id)
  if (recent.has(key)) return res.status(429).end()
  recent.set(key, now)
  try {
    const transport = nodemailer.createTransport(env.SMTP_URL, { disableFileAccess: true, disableUrlAccess: true })
    const receipt = await transport.sendMail({
      from: env.CONTACT_FROM,
      to,
      ...(email ? { replyTo: { name, address: contact } } : {}),
      subject: 'ON-Dev: ' + (subject || 'обсуждение проекта'),
      text: `Имя: ${name}\nКонтакт: ${contact}\n\n${message}`,
    })
    if (!receipt.accepted?.length) return res.status(502).json({ accepted: false })
    return res.status(200).json({ accepted: true })
  } catch {
    return res.status(502).json({ accepted: false })
  }
}
