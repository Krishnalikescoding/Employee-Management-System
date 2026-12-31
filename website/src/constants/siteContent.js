// All text on the customer website. Edit this file to change the site.
//
// Dummy text is written as  import.meta.env.DEV ? 'Sample...' : ''
// It shows only with `npm run dev` and is left out of the published site, so visitors cannot
// mistake it for real information. When you have the real text, replace the whole thing with
// plain '...'.
//
// Images go in website/public/company/ and are written as '/company/name.webp'.

export const SITE = {
  name: 'Manthan Infotech',
  tagline: 'Way to IT solutions',
  headline: 'IT problems, handled by people you can call.',
  intro:
    'Repair, setup and support for computers, printers, networks, servers and CCTV. Tell us what is wrong and we will take it from there.',
  story:
    'Manthan Infotech is based in Mira Road (East), Thane. We look after hardware, software, networks, servers and security systems, on site and remotely.',

  owner: {
    name: 'Dhananjay Gupta',
    role: 'Owner',
    bio: import.meta.env.DEV ? 'Sample bio: two or three lines about experience and skills go here.' : '',
    photo: '', // e.g. '/company/owner.webp'
  },

  contact: {
    phones: ['+91 91679 69932', '+91 98333 58814'],
    whatsapp: '', // digits only with country code, e.g. '919876543210'
    email: 'info@manthaninfotech.com',
    address:
      'B/009, Shreeji Tower CHS Ltd, opp. Geeta Nagar Phase 3, behind Old Petrol Pump, near Balaji Mandir, Mira Road (E), Thane 401107, Maharashtra',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Shreeji+Tower+CHS+Geeta+Nagar+Phase+3+Mira+Road+East+Thane+401107',
    hours: import.meta.env.DEV ? 'Sample: Monday to Saturday, 10 am to 7 pm' : '',
    areas: import.meta.env.DEV ? 'Sample: Mira Road, Bhayandar and Thane' : '',
  },

  // e.g. [{ label: 'Instagram', url: 'https://instagram.com/...' }]
  social: [],
}

// The staff app picks the task tag from the service name (emp-management/src/constants/serviceTags.js),
// so change it there too if you rename Hardware or Software Services.
export const SERVICES = [
  {
    id: 'hardware',
    name: 'Hardware Services',
    items: [
      'Computer sales and servicing',
      'Desktop and laptop repair',
      'Printer repair and maintenance',
      'Other hardware troubleshooting',
    ],
  },
  {
    id: 'software',
    name: 'Software Services',
    items: [
      'Operating system installation and upgrades',
      'Essential software installation',
      'Software troubleshooting',
      'System setup and configuration',
    ],
  },
  {
    id: 'remote',
    name: 'Remote IT Services',
    items: ['Remote technical assistance', 'System configuration', 'Remote maintenance and support'],
  },
  {
    id: 'networking',
    name: 'Networking Solutions',
    items: [
      'Wi-Fi setup and maintenance',
      'LAN installation and configuration',
      'Office network setup',
      'Network troubleshooting and maintenance',
    ],
  },
  {
    id: 'server',
    name: 'Server & IT Infrastructure',
    items: [
      'Server configuration and maintenance',
      'Domain configuration',
      'Mesh network installation',
      'IT infrastructure management',
    ],
  },
  {
    id: 'security',
    name: 'Security & IT Support',
    items: [
      'CCTV installation and configuration',
      'IT support and maintenance',
      'Software licensing and management',
    ],
  },
]

// Extra choice in the request form for customers who are not sure.
export const OTHER_SERVICE = 'Something else'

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

// Real client feedback only, used with their permission. The samples are never published.
export const TESTIMONIALS = import.meta.env.DEV
  ? [
      { quote: 'Sample feedback. A real client comment goes here.', name: 'Sample client', detail: 'Business or area' },
      { quote: 'Second sample. Short comments work best.', name: 'Sample client', detail: 'Business or area' },
    ]
  : []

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
