const STORAGE_KEY = 'harsalong.bookings'
export const bufferMinutes = 5

// Betalningsfunktionen i issue #5 hämtar också behandlingarna härifrån.
export { treatments } from '../treatments/treatments.js'

export function loadBookings() {
  const savedBookings = localStorage.getItem(STORAGE_KEY)

  // Första gången sidan öppnas finns inga sparade bokningar.
  if (!savedBookings) return []

  return JSON.parse(savedBookings)
}

export function saveBookings(bookings) {
  // localStorage lagrar text. Vi gör därför om listan till JSON.
  const bookingsAsText = JSON.stringify(bookings)
  localStorage.setItem(STORAGE_KEY, bookingsAsText)
}

// Visa bara bokningar för valt datum och vald frisör, sorterade efter starttid.
export function getDayBookings(bookings, date, hairdresser = 'Alla') {
  return bookings
    .filter((booking) => booking.date === date && (hairdresser === 'Alla' || booking.hairdresser === hairdresser))
    .sort((first, second) => first.startTime.localeCompare(second.startTime))
}

// Exempel: "10:30" blir 10 * 60 + 30 = 630 minuter efter midnatt.
function toMinutes(time) {
  const [hours, minutes] = time.split(':')
  return Number(hours) * 60 + Number(minutes)
}

export function calculateEndTime(startTime, treatmentMinutes) {
  const startInMinutes = toMinutes(startTime)

  // En klippning på 45 minuter och 5 minuters buffert ger då sluttiden 11:20.
  const endInMinutes = startInMinutes + treatmentMinutes + bufferMinutes

  // % 24 gör att klockan börjar om vid midnatt. % 60 ger minuterna som blir över.
  const endHours = Math.floor(endInMinutes / 60) % 24
  const endMinutes = endInMinutes % 60

  // Visa alltid två siffror, till exempel 09:05.
  const hourText = String(endHours).padStart(2, '0')
  const minuteText = String(endMinutes).padStart(2, '0')
  return `${hourText}:${minuteText}`
}

// Returnerar den bokning som krockar med newBooking, eller undefined om ingen gör det.
// Sluttiden innehåller redan bufferten, så bufferten räknas med i kontrollen.
export function findConflict(bookings, newBooking) {
  const newStart = toMinutes(newBooking.startTime)
  const newEnd = toMinutes(newBooking.endTime)

  return bookings.find((booking) => {
    if (booking.date !== newBooking.date) return false
    if (booking.hairdresser !== newBooking.hairdresser) return false

    // Två tider krockar om den ena börjar innan den andra slutar.
    // En bokning som börjar exakt när en annan slutar krockar alltså inte.
    const start = toMinutes(booking.startTime)
    const end = toMinutes(booking.endTime)
    return newStart < end && start < newEnd
  })
}
