import { createTransport } from 'nodemailer'
import { env } from '../config/env.js'
import { logger } from './logger.js'

const transport = env.SMTP_HOST
  ? createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      // Port 465 is encrypted from the start. Other ports must upgrade before the password is sent.
      secure: env.SMTP_PORT === 465,
      requireTLS: true,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      connectionTimeout: 10_000,
    })
  : null

const from = env.MAIL_FROM || { name: 'Nioface', address: env.SMTP_USER }

// Callers do not wait for delivery. Waiting would make requests for real accounts
// slower, and so show which emails are members.
export function sendMail(to: string, subject: string, text: string) {
  if (!transport) {
    logger.info({ to, subject, text }, 'mail')
    return
  }

  // The text is never logged here, because it may hold a code.
  transport.sendMail({ from, to, subject, text }).then(
    () => logger.info({ subject }, 'mail sent'),
    (error) => logger.error({ subject, error: error.message }, 'mail failed'),
  )
}
