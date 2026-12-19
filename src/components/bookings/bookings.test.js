import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { calculateEndTime, findConflict, getAvailableTimes } from './bookings.js'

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

describe('getAvailableTimes', () => {
  const date = '2026-12-16'

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-15T13:00'))
  })

  afterEach(() => vi.useRealTimers())

  it('visar bara framtida starttider, även när dagens sista tid har gått', () => {
    const selection = { hairdresser: 'Ronny', date, treatmentMinutes: 45 }
    vi.setSystemTime(new Date('2026-12-16T13:00'))
    expect(getAvailableTimes([], selection)[0]).toBe('13:30')
    vi.setSystemTime(new Date('2026-12-16T16:01'))
    expect(getAvailableTimes([], selection)).toEqual([])
    vi.setSystemTime(new Date('2026-12-17T08:00'))
    expect(getAvailableTimes([], selection)).toEqual([])
  })

  it('visar tider inom öppettider och filtrerar bort tider som slutar efter stängning', () => {
    // Klippning tar 45 min + 5 min buffert = 50 min. 16:00 slutar 16:50, men 16:30 slutar 17:20.
    const times = getAvailableTimes([], { hairdresser: 'Ronny', date, treatmentMinutes: 45 })
    expect(times[0]).toBe('09:00')
    expect(times.at(-1)).toBe('16:00')
    expect(times).not.toContain('16:30')
  })

  it('tillåter en tid som slutar exakt vid stängning inklusive buffert', () => {
    // Skäggtrimning tar 25 min + 5 min buffert = 30 min. 16:30 slutar exakt 17:00.
    const times = getAvailableTimes([], { hairdresser: 'Ronny', date, treatmentMinutes: 25 })
    expect(times.at(-1)).toBe('16:30')
    expect(times).not.toContain('17:00')
  })

  it('filtrerar bort tider som bara passerar stängningstid på grund av 5 min buffert', () => {
    // Färgning tar 120 min + 5 min buffert = 125 min. 15:00 slutar 17:05 och ska inte visas.
    const times = getAvailableTimes([], { hairdresser: 'Ronny', date, treatmentMinutes: 120 })
    expect(times.at(-1)).toBe('14:30')
    expect(times).not.toContain('15:00')
  })

  it('filtrerar bort tider som överlappar en befintlig bokning eller dess buffert', () => {
    // Färgning 09:00–11:05 blockerar även 11:00 på grund av 5 min buffert.
    const existing = [booking('Ronny', '09:00', 120, date)]
    const times = getAvailableTimes(existing, { hairdresser: 'Ronny', date, treatmentMinutes: 45 })

    expect(times).not.toContain('09:00')
    expect(times).not.toContain('10:30')
    expect(times).not.toContain('11:00')
    expect(times).toContain('11:30')
  })

  it('räknar med den nya bokningens buffert mot efterföljande bokningar', () => {
    // Klippning 09:00 slutar 09:50 (45 + 5 min). En bokning 09:50 tillåts, men 09:45 krockar.
    const exactFit = getAvailableTimes([booking('Ronny', '09:50', 25, date)], {
      hairdresser: 'Ronny',
      date,
      treatmentMinutes: 45,
    })
    expect(exactFit).toContain('09:00')

    const bufferOverlap = getAvailableTimes([booking('Ronny', '09:45', 25, date)], {
      hairdresser: 'Ronny',
      date,
      treatmentMinutes: 45,
    })
    expect(bufferOverlap).not.toContain('09:00')
  })

  it('påverkar inte lediga tider hos en annan frisör eller en annan dag', () => {
    const existing = [booking('Ronny', '09:00', 120, date)]

    const kimTimes = getAvailableTimes(existing, { hairdresser: 'Kim', date, treatmentMinutes: 45 })
    expect(kimTimes).toContain('09:00')

    const nextDayTimes = getAvailableTimes(existing, {
      hairdresser: 'Ronny',
      date: '2026-12-17',
      treatmentMinutes: 45,
    })
    expect(nextDayTimes).toContain('09:00')
  })

  it('returnerar en tom lista när dagen är fullbokad', () => {
    const existing = [
      booking('Ronny', '09:00', 235, date), // 09:00–13:00
      booking('Ronny', '13:00', 235, date), // 13:00–17:00
    ]
    const times = getAvailableTimes(existing, { hairdresser: 'Ronny', date, treatmentMinutes: 25 })
    expect(times).toEqual([])
  })

  it('returnerar en tom lista om obligatoriska val saknas', () => {
    expect(getAvailableTimes([], { hairdresser: '', date, treatmentMinutes: 45 })).toEqual([])
    expect(getAvailableTimes([], { hairdresser: 'Ronny', date: '', treatmentMinutes: 45 })).toEqual([])
    expect(getAvailableTimes([], { hairdresser: 'Ronny', date, treatmentMinutes: 0 })).toEqual([])
  })
})
