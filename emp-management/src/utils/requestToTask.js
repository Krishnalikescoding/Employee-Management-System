import { SERVICES } from '../constants/siteContent.js'
import { toDateInputValue } from './dates.js'

// Starting values for the task form when an admin forwards a customer's request.
export const requestToTask = (request) => {
  const tag = SERVICES.find((item) => item.name === request.service)?.tag || 'other'
  const today = toDateInputValue(new Date())
  const details = [
    `Request: ${request.reference}`,
    `Customer: ${request.customerName}`,
    `Phone: ${request.phoneNumber}`,
    request.email && `Email: ${request.email}`,
    `Address: ${request.address}`,
    request.preferredDate && `Preferred date: ${request.preferredDate}`,
  ].filter(Boolean)

  return {
    title: `${request.service} for ${request.customerName}`,
    description: `${request.description}\n\n${details.join('\n')}`,
    dueDate: request.preferredDate >= today ? request.preferredDate : '',
    tag,
    customTag: tag === 'other' ? request.service : '',
  }
}
