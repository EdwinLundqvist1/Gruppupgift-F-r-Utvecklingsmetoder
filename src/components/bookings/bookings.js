const STORAGE_KEY = 'harsalong.bookings'
export const bufferMinutes = 5

// Exempeltider tills gruppen har bestämt behandlingstiderna i issue #4.
export const treatments = [
  { name: 'Klippning', minutes: 45 },
  { name: 'Färgning', minutes: 120 },
  { name: 'Slingor', minutes: 120 },
  { name: 'Permanent', minutes: 90 },
  { name: 'Skäggtrimning', minutes: 25 },
]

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

export function calculateEndTime(startTime, treatmentMinutes) {
  // Exempel: "10:30" blir 10 timmar och 30 minuter.
  const [hours, minutes] = startTime.split(':')
  const startInMinutes = Number(hours) * 60 + Number(minutes)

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
