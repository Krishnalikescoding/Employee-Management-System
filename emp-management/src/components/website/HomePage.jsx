import React from 'react'
import { Link } from 'react-router-dom'
import {
  FAQS,
  REASONS,
  SERVICES,
  SITE,
  STEPS,
  TESTIMONIALS,
} from '../../constants/siteContent.js'
import { Missing, SiteFooter, SiteHeader } from './SiteParts.jsx'
import '../../css/Website.css'

const { contact, owner } = SITE

// Builds the contact list from whatever has been filled in.
const contactRows = [
  contact.phone && { label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/[^+\d]/g, '')}` },
  contact.whatsapp && { label: 'WhatsApp', value: 'Send a message', href: `https://wa.me/${contact.whatsapp}` },
  contact.email && { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
  contact.address && { label: 'Address', value: contact.address, href: contact.mapUrl },
  contact.hours && { label: 'Hours', value: contact.hours },
  contact.areas && { label: 'Areas we serve', value: contact.areas },
].filter(Boolean)

const HomePage = () => (
  <div className="site">
    <SiteHeader>
      <nav className="site-nav" aria-label="Main">
        <a href="#services">Services</a>
        <a href="#how">How it works</a>
        <a href="#contact">Contact</a>
      </nav>
      <Link to="/request" className="site-btn site-btn--small">Request a service</Link>
    </SiteHeader>

    <main>
      <section className="site-hero">
        <div className="site-wrap site-hero__grid">
          <div>
            {SITE.tagline ? (
              <p className="site-tagline">{SITE.tagline}</p>
            ) : (
              <Missing>company tagline, logo</Missing>
            )}
            <h1>{SITE.headline}</h1>
            <p className="site-lead">{SITE.intro}</p>
            <div className="site-hero__actions">
              <Link to="/request" className="site-btn">Request a service</Link>
              <a href="#services" className="site-btn site-btn--ghost">See our services</a>
            </div>
          </div>

          <figure className="site-ticket">
            <figcaption>Example request</figcaption>
            <div className="site-ticket__head">
              <strong>REQ-0012</strong>
              <span>Hardware repair</span>
            </div>
            <p>The office printer stopped working this morning.</p>
            <ol>
              <li className="is-done">Request received</li>
              <li className="is-done">Assigned to our team</li>
              <li>Completed</li>
            </ol>
          </figure>
        </div>
      </section>

      <section className="site-section" id="services">
        <div className="site-wrap">
          <h2>What we help with</h2>
          <ul className="site-services">
            {SERVICES.map((service) => (
              <li key={service.id}>
                <h3>{service.name}</h3>
                <p>
                  {service.description}
                  {service.price && <strong className="site-price">{service.price}</strong>}
                </p>
                <Link to={`/request?service=${service.id}`} aria-label={`Request ${service.name}`}>
                  Request this
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="site-section site-section--raised" id="how">
        <div className="site-wrap">
          <h2>How it works</h2>
          <ol className="site-steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-section">
        <div className="site-wrap">
          <h2>Why choose us</h2>
          <dl className="site-reasons">
            {REASONS.map((reason) => (
              <div key={reason.title}>
                <dt>{reason.title}</dt>
                <dd>{reason.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {(owner.name || SITE.story || import.meta.env.DEV) && (
        <section className="site-section site-section--raised" id="about">
          <div className="site-wrap site-about">
            {owner.photo && <img src={owner.photo} alt={owner.name} />}
            <div>
              <h2>About {SITE.name}</h2>
              {SITE.story ? <p>{SITE.story}</p> : <Missing>short company story</Missing>}
              {owner.name ? (
                <>
                  <h3>{owner.name}, {owner.role}</h3>
                  {owner.bio && <p>{owner.bio}</p>}
                </>
              ) : (
                <Missing>owner&apos;s name, photo and short bio</Missing>
              )}
            </div>
          </div>
        </section>
      )}

      {(TESTIMONIALS.length > 0 || import.meta.env.DEV) && (
        <section className="site-section">
          <div className="site-wrap">
            <h2>What clients say</h2>
            {TESTIMONIALS.length === 0 && <Missing>real client feedback, with permission</Missing>}
            <div className="site-quotes">
              {TESTIMONIALS.map((item) => (
                <figure key={item.quote}>
                  <blockquote>{item.quote}</blockquote>
                  <figcaption>
                    <strong>{item.name}</strong>
                    {item.detail && <span>{item.detail}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="site-section">
        <div className="site-wrap site-faq">
          <h2>Common questions</h2>
          <div>
            {FAQS.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="site-section site-section--raised" id="contact">
        <div className="site-wrap site-contact">
          <div>
            <h2>Tell us what needs fixing</h2>
            <p>Send the details now and we will contact you.</p>
            <Link to="/request" className="site-btn">Request a service</Link>
          </div>
          {contactRows.length > 0 ? (
            <dl>
              {contactRows.map((row) => (
                <div key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>{row.href ? <a href={row.href}>{row.value}</a> : row.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <Missing>phone, WhatsApp, email, address, map link, opening hours, areas served</Missing>
          )}
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
)

export default HomePage
