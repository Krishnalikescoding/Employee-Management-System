import React from 'react'
import { Link } from 'react-router-dom'
import { SITE } from '../constants/siteContent.js'
import ThemeBulb from './ThemeBulb.jsx'

// Has a light and a dark version; the CSS shows the one that suits the current theme.
const ThemedImage = ({ name, className, ...props }) => (
  <>
    <img src={`/company/${name}-light.webp`} className={`${className} only-light`} {...props} />
    <img src={`/company/${name}-dark.webp`} className={`${className} only-dark`} {...props} />
  </>
)

// Header and footer shared by both pages. Each page passes its own links as children.
export const SiteHeader = ({ children }) => (
  <header className="site-header">
    <div className="site-wrap site-header__row">
      <Link to="/" className="site-brand">
        <ThemedImage name="mark" alt="" className="site-brand__mark" width="42" height="40" />
        <span>{SITE.name}</span>
      </Link>
      {children}
      <ThemeBulb />
    </div>
  </header>
)

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className="site-wrap site-footer__row">
      <ThemedImage name="logo" alt={SITE.name} className="site-footer__logo" width="160" height="112" />
      <span>© {new Date().getFullYear()} {SITE.name}</span>
      <nav aria-label="Social media">
        {SITE.social.map((item) => (
          <a key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.label}</a>
        ))}
      </nav>
    </div>
  </footer>
)
