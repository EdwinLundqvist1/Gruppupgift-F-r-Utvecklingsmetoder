import { describe, expect, it } from 'vitest'
import { getDayBookings } from './bookings.js'

describe('getDayBookings', () => {
  const date = '2026-12-17'
  const ronnyLate = { hairdresser: 'Ronny', date, startTime: '13:00' }
  const kim = { hairdresser: 'Kim', date, startTime: '10:00' }
  const ronnyEarly = { hairdresser: 'Ronny', date, startTime: '09:00' }
  const laila = { hairdresser: 'Laila', date, startTime: '11:00' }
  const otherDay = { hairdresser: 'Ronny', date: '2026-12-18', startTime: '09:00' }
  const bookings = [ronnyLate, kim, otherDay, laila, ronnyEarly]

  it('visar alla frisörers bokningar för valt datum i tidsordning', () => {
    expect(getDayBookings(bookings, date, 'Alla')).toEqual([ronnyEarly, kim, laila, ronnyLate])
  })

  it('filtrerar på både datum och frisör och sorterar efter starttid', () => {
    expect(getDayBookings(bookings, date, 'Ronny')).toEqual([ronnyEarly, ronnyLate])
    expect(getDayBookings(bookings, date, 'Kim')).toEqual([kim])
    expect(getDayBookings(bookings, date, 'Laila')).toEqual([laila])
  })

  it('uppdaterar resultatet när datumet ändras', () => {
    expect(getDayBookings(bookings, '2026-12-18', 'Ronny')).toEqual([otherDay])
  })

  it('returnerar en tom lista om inga bokningar matchar', () => {
    expect(getDayBookings(bookings, '2026-12-18', 'Kim')).toEqual([])
    expect(getDayBookings(bookings, '', 'Alla')).toEqual([])
  })

  it('ändrar inte ordningen i den ursprungliga bokningslistan', () => {
    getDayBookings(bookings, date)
    expect(bookings).toEqual([ronnyLate, kim, otherDay, laila, ronnyEarly])
  })
})
