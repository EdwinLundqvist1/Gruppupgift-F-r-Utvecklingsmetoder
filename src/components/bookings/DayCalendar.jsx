import { paymentMethods } from './payments.js'

function DayCalendar({ date, bookings, customers, onCancel, onPay }) {
  // Filtrera först så att vi bara sorterar den valda dagen. Tiderna har formatet HH:MM.
  const dayBookings = bookings.filter((booking) => booking.date === date)
  dayBookings.sort((first, second) => first.startTime.localeCompare(second.startTime))

  return (
    <section className="card list">
      <h2>Dagskalender</h2>

      {!date && <p className="muted">Välj ett bokningsdatum.</p>}
      {date && dayBookings.length === 0 && (
        <p className="muted">Inga bokningar den här dagen.</p>
      )}

      {dayBookings.map((booking) => {
        // Hämta aktuella kontaktuppgifter även om kunden har ändrat namn eller nummer.
        const customer = customers.find((person) => person.id === booking.customerId)
        const endsNextDay = booking.endTime < booking.startTime

        return (
          <div className="booking-row" key={booking.id}>
            <div className="booking-time">
              <strong>
                {booking.startTime}–{booking.endTime}
                {endsNextDay && ' (nästa dag)'}
              </strong>
              <span className={`payment-status ${booking.payment ? 'paid' : 'unpaid'}`}>
                {booking.payment ? 'Betald' : 'Obetald'}
              </span>
            </div>

            <div>
              {customer ? customer.name : 'Okänd kund'}
              {customer && <small>{customer.phone}</small>}
            </div>

            <div>
              {booking.treatment}
              <small>Hos {booking.hairdresser}</small>
            </div>

            <div className="booking-actions">
              {booking.payment ? (
                <span className="payment-details">
                  {booking.payment.method}
                  {booking.payment.amount !== null && ` · ${booking.payment.amount} kr`}
                </span>
              ) : (
                paymentMethods.map((method) => (
                  <button key={method} onClick={() => onPay(booking, method)}>
                    {method}
                  </button>
                ))
              )}
              <button onClick={() => onCancel(booking)}>Avboka</button>
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default DayCalendar
