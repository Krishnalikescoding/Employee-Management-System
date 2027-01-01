import { SERVICE_TAGS } from '../constants/serviceTags.js'
import { toDateInputValue } from './dates.js'

// Starting values for the task form when an admin forwards a customer's request.
export const requestToTask = (request) => {
  const tag = SERVICE_TAGS[request.service] || 'other'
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
    // A preferred date that has already passed is left empty for the admin to choose.
    dueDate: request.preferredDate >= today ? request.preferredDate : '',
    tag,
    customTag: tag === 'other' ? request.service : '',
  }
}
