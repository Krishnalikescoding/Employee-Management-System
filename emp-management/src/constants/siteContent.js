// All text on the public website. Edit this file to change the site.
//
// Anything left empty ('' or []) is hidden on the live website. While developing (npm run dev)
// a dashed box shows what is still missing.
//
// Images: put them in emp-management/public/company/ and write the path as '/company/logo.svg'.
// Everything in that folder is public.

import { COMPANY_NAME } from './branding.js'

export const SITE = {
  name: COMPANY_NAME,
  logo: '',
  tagline: '',
  headline: 'IT problems, handled by people you can call.',
  intro:
    'Tell us what is wrong and we will take it from there: computers, networks and software, for homes and businesses.',
  story: '',

  owner: {
    name: '',
    role: 'Owner',
    bio: '',
    photo: '',
  },

  contact: {
    phone: '', // e.g. '+91 98765 43210'
    whatsapp: '', // digits only with country code, e.g. '919876543210'
    email: '',
    address: '',
    mapUrl: '', // Google Maps share link
    hours: '', // e.g. 'Monday to Saturday, 10 am to 7 pm'
    areas: '', // e.g. 'Mumbai and Thane'
  },

  // e.g. [{ label: 'Instagram', url: 'https://instagram.com/...' }]
  social: [],
}

// `tag` is the task tag an admin sees when forwarding the request:
// pickup, servicing, hardware_issue, software_issue or other.
export const SERVICES = [
  {
    id: 'hardware-repair',
    name: 'Hardware repair',
    description: 'Computers, laptops and printers that will not start, run slowly or have damaged parts.',
    price: '',
    tag: 'hardware_issue',
  },
  {
    id: 'software-support',
    name: 'Software support',
    description: 'Installation, updates, errors and setup of the programs you use every day.',
    price: '',
    tag: 'software_issue',
  },
  {
    id: 'servicing',
    name: 'Servicing and maintenance',
    description: 'Regular checks and cleaning that keep your equipment working.',
    price: '',
    tag: 'servicing',
  },
  {
    id: 'pickup',
    name: 'Equipment pickup',
    description: 'We collect the equipment from you when it cannot be fixed on the spot.',
    price: '',
    tag: 'pickup',
  },
  {
    id: 'other',
    name: 'Something else',
    description: 'Not sure what you need? Describe the problem and we will tell you if we can help.',
    price: '',
    tag: 'other',
  },
]

export const REASONS = [
  {
    title: 'Every request gets a number',
    text: 'You receive a reference as soon as you send the form, so nothing gets lost in a chat.',
  },
  {
    title: 'One person is responsible',
    text: 'Your request is given to a named member of our team, with your details and a due date.',
  },
  {
    title: 'No account needed',
    text: 'Fill in one short form. There is nothing to install and no password to remember.',
  },
]

export const STEPS = [
  { title: 'You send a request', text: 'Choose a service and describe the problem.' },
  { title: 'We review it', text: 'We read it and contact you if we need more details.' },
  { title: 'We assign it', text: 'Someone from our team takes on the job.' },
  { title: 'We fix it', text: 'The work is done and your request is closed.' },
]

// Real client feedback only, used with their permission.
// e.g. [{ quote: '...', name: 'Client name', detail: 'Business or area' }]
export const TESTIMONIALS = []

export const FAQS = [
  {
    question: 'Do I need an account to request a service?',
    answer: 'No. Your name, phone number, address and a description of the problem are enough.',
  },
  {
    question: 'What happens after I send the form?',
    answer: 'You get a reference number, and we contact you on the phone number you gave us.',
  },
  {
    question: 'How much will it cost?',
    answer: 'It depends on the problem. Ask us for an estimate when we contact you.',
  },
  {
    question: 'Can I choose a date?',
    answer: 'You can tell us your preferred date in the form. We will confirm whether it is possible.',
  },
]
