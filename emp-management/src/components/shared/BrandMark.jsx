import React from 'react'

// The CSS shows only the version that suits the current theme.
const BrandMark = () => (
  <span className="brand-mark" aria-hidden="true">
    <img className="brand-mark__light" src="/company/mark-light.webp" alt="" />
    <img className="brand-mark__dark" src="/company/mark-dark.webp" alt="" />
  </span>
)

export default BrandMark
