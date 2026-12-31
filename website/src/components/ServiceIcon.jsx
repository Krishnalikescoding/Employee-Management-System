import React from 'react'

// One outline style for all services: 24px, 1.8px lines, coloured by CSS.
const PATHS = {
  hardware: (
    <>
      <rect x="5" y="5" width="14" height="10" rx="1.8" />
      <path d="M2.5 19h19" />
    </>
  ),
  software: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <path d="m8 9-2 3 2 3m8-6 2 3-2 3m-3-7-2 8" />
    </>
  ),
  remote: (
    <>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8m-4-4v4M8.5 11a3.5 3.5 0 0 1 7 0M12 12.5v.01" />
    </>
  ),
  networking: (
    <>
      <rect x="3" y="13" width="18" height="8" rx="2" />
      <path d="M12 13V9m-5 0a7 7 0 0 1 10 0M4.5 6.5a11 11 0 0 1 15 0M8 17h.01M12 17h.01" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="4" width="18" height="7" rx="1.8" />
      <rect x="3" y="13" width="18" height="7" rx="1.8" />
      <path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" />
    </>
  ),
  security: (
    <>
      <path d="m6.2 4.5 14.3 4.2-1.8 5.8L4.4 10.3z" />
      <path d="M9.5 12 8 17H3m0-3v6M16 10.6v.01" />
    </>
  ),
}

const ServiceIcon = ({ id }) => (
  <svg className="service-icon" viewBox="0 0 24 24" aria-hidden="true">
    {PATHS[id]}
  </svg>
)

export default ServiceIcon
