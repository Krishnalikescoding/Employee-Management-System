import React from 'react'
import { Link } from 'react-router-dom'
import { SITE } from '../../constants/siteContent.js'

// Reminds you what to add to siteContent.js. Never shown on the live website.
export const Missing = ({ children }) =>
  import.meta.env.DEV ? <p className="site-missing">To add: {children}</p> : null

export const SiteHeader = ({ children }) => (
  <header className="site-header">
    <div className="site-wrap site-header__row">
      <Link to="/" className="site-brand">
        {SITE.logo ? (
          <img src={SITE.logo} alt="" className="site-brand__logo" />
        ) : (
          <span className="site-brand__mark" aria-hidden="true">{SITE.name.charAt(0)}</span>
        )}
        <span>{SITE.name}</span>
      </Link>
      {children}
    </div>
  </header>
)

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className="site-wrap site-footer__row">
      <span>© {new Date().getFullYear()} {SITE.name}</span>
      <nav aria-label="Footer">
        {SITE.social.map((item) => (
          <a key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.label}</a>
        ))}
        <Link to="/login">Staff login</Link>
      </nav>
    </div>
  </footer>
)
