const STORAGE_KEY = 'harsalong.bookings'
export const bufferMinutes = 5
export const hairdressers = ['Ronny', 'Kim', 'Laila']
export const openingHours = { start: '09:00', end: '17:00' }
export const slotIntervalMinutes = 30

// Betalningsfunktionen i issue #5 hämtar också behandlingarna härifrån.
export { treatments } from '../treatments/treatments.js'

export function getToday() {
  // Datumfältet behöver formatet ÅÅÅÅ-MM-DD.
  return new Date().toLocaleDateString('sv-SE')
}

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

function formatTime(totalMinutes) {
  // % 24 gör att klockan börjar om vid midnatt. % 60 ger minuterna som blir över.
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60

  // Visa alltid två siffror, till exempel 09:05.
  const hourText = String(hours).padStart(2, '0')
  const minuteText = String(minutes).padStart(2, '0')
  return `${hourText}:${minuteText}`
}

export function calculateEndTime(startTime, treatmentMinutes) {
  const startInMinutes = toMinutes(startTime)

  // En klippning på 45 minuter och 5 minuters buffert ger då sluttiden 11:20.
  const endInMinutes = startInMinutes + treatmentMinutes + bufferMinutes
  return formatTime(endInMinutes)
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

export function isFutureTime(date, startTime, now = new Date()) {
  return new Date(`${date}T${startTime}`) > now
}

// Beräknar alla lediga starttider för vald frisör, datum och behandlingstid.
// Tider som överlappar en befintlig bokning eller slutar efter stängning (inkl. buffert) filtreras bort.
export function getAvailableTimes(bookings, { hairdresser, date, treatmentMinutes }, options = {}) {
  if (!hairdresser || !date || !treatmentMinutes || treatmentMinutes <= 0) return []

  const now = options.now ?? new Date()
  const openMinutes = toMinutes(options.openTime ?? openingHours.start)
  const closeMinutes = toMinutes(options.closeTime ?? openingHours.end)
  const step = options.intervalMinutes ?? slotIntervalMinutes
  const durationWithBuffer = treatmentMinutes + bufferMinutes
  const availableTimes = []

  for (let start = openMinutes; start + durationWithBuffer <= closeMinutes; start += step) {
    const startTime = formatTime(start)
    if (!isFutureTime(date, startTime, now)) continue

    const endTime = formatTime(start + durationWithBuffer)
    const candidate = { hairdresser, date, startTime, endTime }

    if (!findConflict(bookings, candidate)) {
      availableTimes.push(startTime)
    }
  }

  return availableTimes
}
