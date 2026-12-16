import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string
      email?: string
      topic?: string
      missingGameTitle?: string
      platform?: string
      message?: string
    }

    const name = (body.name || '').trim()
    const email = (body.email || '').trim()
    const topic = (body.topic || 'Report Missing Game').trim()
    const missingGameTitle = (body.missingGameTitle || '').trim()
    const platform = (body.platform || '').trim()
    const message = (body.message || '').trim()

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: 'Name, email, and message are required.' },
        { status: 400 },
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config: configPromise })

    const submission = await payload.create({
      collection: 'contact-submissions',
      data: {
        name,
        email,
        topic,
        missingGameTitle: missingGameTitle || undefined,
        platform: platform || undefined,
        message,
        status: 'new',
      },
    })

    const toEmail = process.env.CONTACT_TO_EMAIL || process.env.ADMIN_EMAIL
    if (process.env.RESEND_API_KEY && toEmail) {
      const subject = missingGameTitle
        ? `[KPWiki] ${topic}: ${missingGameTitle}`
        : `[KPWiki] ${topic} from ${name}`

      const html = `
        <div style="font-family: system-ui, sans-serif; line-height: 1.6; color: #111827;">
          <h2 style="margin-bottom: 12px;">New KPWiki Contact Submission</h2>
          <p><strong>Topic:</strong> ${escapeHtml(topic)}</p>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          ${missingGameTitle ? `<p><strong>Missing Game:</strong> ${escapeHtml(missingGameTitle)}</p>` : ''}
          ${platform ? `<p><strong>Platform(s):</strong> ${escapeHtml(platform)}</p>` : ''}
          <hr style="margin: 16px 0; border: none; border-top: 1px solid #e5e7eb;" />
          <p><strong>Message / Details:</strong></p>
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `

      await payload.sendEmail({
        to: toEmail,
        replyTo: email,
        subject,
        html,
      })
    }

    return NextResponse.json({ ok: true, id: submission.id })
  } catch (err) {
    console.error('[/api/contact] submission failed:', err)
    return NextResponse.json(
      { ok: false, error: 'Failed to submit your message. Please try again.' },
      { status: 500 },
    )
  }
}
