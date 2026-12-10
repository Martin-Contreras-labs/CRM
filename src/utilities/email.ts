import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import type { EmailAdapter } from 'payload'

/**
 * Form notices are e-mailed only when SMTP is configured (works with Resend, SES, Google, etc.).
 * Without SMTP_HOST, Payload logs e-mails to the console instead of sending them.
 */
export const emailAdapter = (): EmailAdapter | Promise<EmailAdapter> | undefined => {
  if (!process.env.SMTP_HOST) return undefined
  return nodemailerAdapter({
    defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'no-reply@inqsol.cl',
    defaultFromName: process.env.EMAIL_FROM_NAME || 'INQSOL',
    transportOptions: {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    },
  })
}
