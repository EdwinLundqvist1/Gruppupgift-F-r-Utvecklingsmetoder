import { describe, expect, it } from 'vitest'
import { getUnpaidBookings, markAsPaid } from './payments.js'

const booking = { id: '1', treatment: 'Klippning', date: '2026-12-17', startTime: '10:00' }

describe('markAsPaid', () => {
  it('sparar betalsätt och tidpunkt på bokningen', () => {
    const paid = markAsPaid(booking, 'Swish', '2026-12-17T10:50:00.000Z')
    expect(paid.payment.method).toBe('Swish')
    expect(paid.payment.paidAt).toBe('2026-12-17T10:50:00.000Z')
  })

  it('ändrar inte den ursprungliga bokningen', () => {
    markAsPaid(booking, 'Kort')
    expect(booking.payment).toBeUndefined()
  })
})

describe('getUnpaidBookings', () => {
  it('visar bara obetalda bokningar, sorterade på datum och tid', () => {
    const bookings = [
      { id: 'a', date: '2026-12-18', startTime: '09:00' },
      markAsPaid({ id: 'b', treatment: 'Klippning', date: '2026-12-17', startTime: '08:00' }, 'Kort'),
      { id: 'c', date: '2026-12-17', startTime: '13:00' },
    ]
    expect(getUnpaidBookings(bookings).map((item) => item.id)).toEqual(['c', 'a'])
  })
})
