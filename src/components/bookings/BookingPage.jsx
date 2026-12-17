import { useState } from 'react'
import BookingForm from './BookingForm.jsx'
import DayCalendar from './DayCalendar.jsx'
import UnpaidList from './UnpaidList.jsx'
import { findConflict, loadBookings, saveBookings } from './bookings.js'
import { markAsPaid } from './payments.js'

function getToday() {
  // Datumfältet behöver formatet ÅÅÅÅ-MM-DD.
  return new Date().toLocaleDateString('sv-SE')
}

function BookingPage({ customers }) {
  // När sidan öppnas börjar både kalendern och formuläret på dagens datum.
  const [selectedDate, setSelectedDate] = useState(getToday)
  const [bookings, setBookings] = useState(loadBookings)
  const [message, setMessage] = useState(null)

  const dailyRevenue = bookings
    .filter(({ payment }) => {
      if (!payment?.paidAt || !Number.isFinite(payment.amount)) return false

      const paymentDate = new Date(payment.paidAt).toLocaleDateString('sv-SE')
      return paymentDate === selectedDate
    })
    .reduce((total, { payment }) => total + payment.amount, 0)

  function changeDate(event) {
    setSelectedDate(event.target.value)
    setMessage(null)
  }

  function updateBookings(updatedBookings) {
    // Spara för nästa besök och uppdatera det som visas på sidan nu.
    saveBookings(updatedBookings)
    setBookings(updatedBookings)
  }

  // Returnerar true om bokningen sparades.
  function addBooking(booking) {
    const conflict = findConflict(bookings, booking)
    if (conflict) {
      setMessage({
        type: 'error',
        text: `${booking.hairdresser} är redan bokad ${conflict.startTime}–${conflict.endTime}. Välj en annan tid eller frisör.`,
      })
      return false
    }

    const newBooking = { ...booking, id: crypto.randomUUID() }
    updateBookings([...bookings, newBooking])
    setMessage({ type: 'ok', text: `Bokningen den ${booking.date} kl. ${booking.startTime} är sparad.` })
    return true
  }

  function cancelBooking(booking) {
    const question = `Avboka tiden den ${booking.date} kl. ${booking.startTime} hos ${booking.hairdresser}?`
    if (!window.confirm(question)) return

    // Behåll alla bokningar utom den som användaren valde att avboka.
    const remainingBookings = bookings.filter((item) => item.id !== booking.id)
    updateBookings(remainingBookings)
    setMessage({ type: 'ok', text: `Bokningen kl. ${booking.startTime} är avbokad.` })
  }

  function payBooking(booking, method) {
    const updatedBookings = bookings.map((item) => (item.id === booking.id ? markAsPaid(item, method) : item))
    updateBookings(updatedBookings)
    setMessage({ type: 'ok', text: `Bokningen kl. ${booking.startTime} är betald med ${method}.` })
  }

  return (
    <main className="bookings">
      <div className="booking-date">
        <label htmlFor="booking-date">Bokningsdatum</label>
        <input id="booking-date" type="date" required value={selectedDate} onChange={changeDate} />
      </div>
      <p>Dagens intäkter: {dailyRevenue.toLocaleString('sv-SE')} kr</p>

      {message && (
        <div className={`message ${message.type}`} role="status">
          {message.text}
        </div>
      )}

      <div className="columns">
        <DayCalendar
          date={selectedDate}
          bookings={bookings}
          customers={customers}
          onCancel={cancelBooking}
          onPay={payBooking}
        />
        <BookingForm customers={customers} date={selectedDate} onSave={addBooking} />
      </div>

      <UnpaidList bookings={bookings} customers={customers} />
    </main>
  )
}

export default BookingPage
