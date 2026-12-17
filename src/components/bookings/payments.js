import { treatments } from './bookings.js'

export const paymentMethods = ['Kort', 'Swish']

// Beloppet hämtas från behandlingens pris. Saknas priset blir beloppet null.
export function getPrice(treatmentName) {
  const treatment = treatments.find((item) => item.name === treatmentName)
  return treatment?.price ?? null
}

// Returnerar en kopia av bokningen med betalsätt, belopp och tidpunkt.
export function markAsPaid(booking, method, paidAt = new Date().toISOString()) {
  const payment = { method, amount: getPrice(booking.treatment), paidAt }
  return { ...booking, payment }
}

// Alla bokningar som inte är betalda, sorterade på datum och tid.
export function getUnpaidBookings(bookings) {
  const unpaid = bookings.filter((booking) => !booking.payment)
  return unpaid.sort((first, second) => {
    const firstTime = `${first.date} ${first.startTime}`
    const secondTime = `${second.date} ${second.startTime}`
    return firstTime.localeCompare(secondTime)
  })
}
