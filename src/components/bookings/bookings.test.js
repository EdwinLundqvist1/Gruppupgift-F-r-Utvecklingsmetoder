import { describe, expect, it } from 'vitest'
import { calculateEndTime, findConflict } from './bookings.js'

function booking(hairdresser, startTime, minutes, date = '2026-12-16') {
  return { hairdresser, date, startTime, endTime: calculateEndTime(startTime, minutes) }
}

describe('calculateEndTime', () => {
  it('lägger till behandlingens längd och 5 minuters buffert', () => {
    expect(calculateEndTime('10:30', 45)).toBe('11:20')
  })
})

describe('findConflict', () => {
  // Ronny har en färgning 09:00–11:05 (120 min + 5 min buffert).
  const existing = [booking('Ronny', '09:00', 120)]

  it('stoppar en bokning som överlappar hos samma frisör', () => {
    expect(findConflict(existing, booking('Ronny', '10:00', 45))).toBeDefined()
  })

  it('tillåter samma tid hos en annan frisör', () => {
    expect(findConflict(existing, booking('Kim', '09:00', 45))).toBeUndefined()
  })

  it('tillåter en bokning som börjar exakt när en annan slutar', () => {
    expect(findConflict(existing, booking('Ronny', '11:05', 45))).toBeUndefined()
  })

  it('räknar med bufferten i kontrollen', () => {
    expect(findConflict(existing, booking('Ronny', '11:02', 45))).toBeDefined()
  })

  it('tillåter samma tid en annan dag', () => {
    expect(findConflict(existing, booking('Ronny', '09:00', 45, '2026-12-17'))).toBeUndefined()
  })
})
