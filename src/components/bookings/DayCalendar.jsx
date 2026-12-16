function DayCalendar({ date, bookings, customers, onCancel }) {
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
            <strong>
              {booking.startTime}–{booking.endTime}
              {endsNextDay && ' (nästa dag)'}
            </strong>

            <div>
              {customer ? customer.name : 'Okänd kund'}
              {customer && <small>{customer.phone}</small>}
            </div>

            <div>
              {booking.treatment}
              <small>Hos {booking.hairdresser}</small>
            </div>

            <button onClick={() => onCancel(booking)}>Avboka</button>
          </div>
        )
      })}
    </section>
  )
}

export default DayCalendar
