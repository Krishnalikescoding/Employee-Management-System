import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { createServiceRequest } from '../api/api.js'
import { OTHER_SERVICE, SERVICES, SITE } from '../constants/siteContent.js'
import { toDateInputValue } from '../utils/dates.js'
import { SiteFooter, SiteHeader } from './SiteParts.jsx'

const MAX_DESCRIPTION = 1000

// Service request form. After sending, the same page shows the reference number.
const RequestPage = () => {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState(() => ({
    customerName: '',
    phoneNumber: '',
    email: '',
    // "Request this" links open /request?service=hardware, which selects that service.
    service: SERVICES.find((item) => item.id === searchParams.get('service'))?.name || '',
    description: '',
    address: '',
    preferredDate: '',
    // Hidden trap for spam bots. People never see it, and the backend refuses it if filled in.
    companyFax: '',
  }))
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')

  useEffect(() => {
    // Start at the top when the page opens and when the confirmation appears.
    window.scrollTo(0, 0)
  }, [reference])

  const setField = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      const data = await createServiceRequest(form)
      setReference(data.reference)
    } catch (err) {
      setError(err.message || 'Your request could not be sent')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="site">
      <SiteHeader>
        <Link to="/" className="site-back">Back to website</Link>
      </SiteHeader>

      <main className="site-wrap site-request">
        {reference ? (
          <section className="site-sent" role="status">
            <h1>Request sent</h1>
            <p>Your reference number is</p>
            <strong>{reference}</strong>
            <p>
              Please note it down. We will contact you on {form.phoneNumber}
              , or you can call us on {SITE.contact.phones[0]}.
            </p>
            <Link to="/" className="site-btn">Back to website</Link>
          </section>
        ) : (
          <>
            <h1>Request a service</h1>
            <p className="site-lead">Tell us what is wrong and how to reach you.</p>

            <form className="site-form" onSubmit={handleSubmit}>
              <div className="site-field">
                <label htmlFor="req-name">Your name</label>
                <input id="req-name" name="customerName" autoComplete="name" maxLength={100} value={form.customerName} onChange={setField} required />
              </div>
              <div className="site-field">
                <label htmlFor="req-phone">Phone number</label>
                <input id="req-phone" name="phoneNumber" type="tel" autoComplete="tel" maxLength={30} value={form.phoneNumber} onChange={setField} required />
              </div>
              <div className="site-field">
                <label htmlFor="req-email">Email (optional)</label>
                <input id="req-email" name="email" type="email" autoComplete="email" maxLength={255} value={form.email} onChange={setField} />
              </div>
              <div className="site-field">
                <label htmlFor="req-date">Preferred date (optional)</label>
                <input id="req-date" name="preferredDate" type="date" min={toDateInputValue(new Date())} value={form.preferredDate} onChange={setField} />
              </div>
              <div className="site-field site-field--full">
                <label htmlFor="req-service">Service</label>
                <select id="req-service" name="service" value={form.service} onChange={setField} required>
                  <option value="" disabled>Choose a service</option>
                  {SERVICES.map((item) => (
                    <option key={item.id} value={item.name}>{item.name}</option>
                  ))}
                  <option value={OTHER_SERVICE}>{OTHER_SERVICE}</option>
                </select>
              </div>
              <div className="site-field site-field--full">
                <label htmlFor="req-description">
                  What is the problem? <span>{form.description.length}/{MAX_DESCRIPTION}</span>
                </label>
                <textarea id="req-description" name="description" rows={5} maxLength={MAX_DESCRIPTION} value={form.description} onChange={setField} required />
              </div>
              <div className="site-field site-field--full">
                <label htmlFor="req-address">Address</label>
                <input id="req-address" name="address" autoComplete="street-address" maxLength={300} value={form.address} onChange={setField} required />
              </div>

              {/* Hidden trap for spam bots. People never see or fill this in. */}
              <div className="site-trap" aria-hidden="true">
                <label htmlFor="req-fax">Leave this empty</label>
                <input id="req-fax" name="companyFax" tabIndex={-1} autoComplete="off" value={form.companyFax} onChange={setField} />
              </div>

              {error && <p className="site-error" role="alert">{error}</p>}

              <button type="submit" className="site-btn" disabled={sending}>
                {sending ? 'Sending…' : 'Send request'}
              </button>
              <p className="site-form__note">We use these details only to handle your request.</p>
            </form>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

export default RequestPage
