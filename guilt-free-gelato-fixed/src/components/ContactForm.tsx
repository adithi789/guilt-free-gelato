import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { SHOP } from '../data'

type Values = {
  name: string
  email: string
  phone: string
  reason: string
  eventDate: string
  message: string
}

type Errors = Partial<Record<keyof Values, string>>

const EMPTY: Values = { name: '', email: '', phone: '', reason: 'question', eventDate: '', message: '' }

const REASON_LABELS: Record<string, string> = {
  question: 'A question',
  catering: 'Party or catering order',
  feedback: 'Feedback',
}

function todayString(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// Returns an error message for each field that isn't valid
function validate(values: Values): Errors {
  const errors: Errors = {}
  if (values.name.trim().length < 2) errors.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email, like you@example.com.'
  if (values.phone.trim() && !/^\+?[\d\s-]{10,}$/.test(values.phone.trim())) {
    errors.phone = 'Enter a phone number with at least 10 digits, or leave it blank.'
  }
  if (values.reason === 'catering') {
    if (!values.eventDate) errors.eventDate = 'Pick the date of your event.'
    else if (values.eventDate < todayString()) errors.eventDate = 'Choose a date that hasn’t passed yet.'
  }
  if (values.message.trim().length < 10) errors.message = 'Write a message of at least 10 characters.'
  return errors
}

// Sends the message to SHOP.formEmail through FormSubmit (a free form service, no account or server needed).
// If no email is set in data.ts, it checks the fields and shows the thank-you message without sending.
async function sendMessage(values: Values): Promise<void> {
  if (!SHOP.formEmail) return
  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(SHOP.formEmail)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `Website message: ${REASON_LABELS[values.reason] ?? 'Message'}`,
      _template: 'table',
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || 'Not given',
      reason: REASON_LABELS[values.reason] ?? values.reason,
      'event date': values.eventDate || 'Not given',
      message: values.message.trim(),
    }),
  })
  if (!response.ok) throw new Error(`FormSubmit answered ${response.status}`)
}

export default function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  function update(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const field = event.target.name as keyof Values
    const next = { ...values, [field]: event.target.value }
    setValues(next)
    // Clear an error as soon as the field becomes valid
    if (errors[field]) setErrors((current) => ({ ...current, [field]: validate(next)[field] }))
  }

  function checkOne(field: keyof Values) {
    if (!values[field]) return
    setErrors((current) => ({ ...current, [field]: validate(values)[field] }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    const found = validate(values)
    setErrors(found)
    setSendError('')
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }
    setSending(true)
    try {
      await sendMessage(values)
      setSentTo(values.name.trim().split(' ')[0])
      setValues(EMPTY)
    } catch {
      setSendError('Your message couldn’t be sent. Check your connection and try again.')
    } finally {
      setSending(false)
    }
  }

  if (sentTo) {
    return (
      <div className="form-success" role="status">
        <span className="kicker">Thank you</span>
        <h3>Grazie, {sentTo}!</h3>
        <p>We'll get back to you within two days.</p>
        <button type="button" className="button button-light" onClick={() => setSentTo(null)}>
          Send another message
        </button>
      </div>
    )
  }

  const fieldProps = (field: keyof Values) => ({
    id: `contact-${field}`,
    name: field,
    value: values[field],
    onChange: update,
    onBlur: () => checkOne(field),
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `contact-${field}-error` : undefined,
  })

  const errorText = (field: keyof Values) =>
    errors[field] ? (
      <p className="field-error" id={`contact-${field}-error`}>
        {errors[field]}
      </p>
    ) : null

  return (
    <form className="contact-form" ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">Name</label>
          <input type="text" autoComplete="name" {...fieldProps('name')} />
          {errorText('name')}
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input type="email" autoComplete="email" placeholder="you@example.com" {...fieldProps('email')} />
          {errorText('email')}
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-phone">
            Phone <span className="optional">(optional)</span>
          </label>
          <input type="tel" autoComplete="tel" {...fieldProps('phone')} />
          {errorText('phone')}
        </div>
        <div className="field">
          <label htmlFor="contact-reason">What's it about?</label>
          <select {...fieldProps('reason')}>
            <option value="question">A question</option>
            <option value="catering">Party or catering order</option>
            <option value="feedback">Feedback</option>
          </select>
        </div>
      </div>

      {values.reason === 'catering' && (
        <div className="field">
          <label htmlFor="contact-eventDate">Event date</label>
          <input type="date" min={todayString()} {...fieldProps('eventDate')} />
          {errorText('eventDate')}
        </div>
      )}

      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea rows={5} {...fieldProps('message')} />
        {errorText('message')}
      </div>

      {sendError && (
        <p className="form-error" role="alert">
          {sendError}
        </p>
      )}
      <button type="submit" className="button button-dark" disabled={sending} aria-busy={sending}>
        {sending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
