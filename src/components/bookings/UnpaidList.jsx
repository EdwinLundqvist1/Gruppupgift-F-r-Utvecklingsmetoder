import { getUnpaidBookings } from './payments.js'

function UnpaidList({ bookings, customers }) {
  const unpaid = getUnpaidBookings(bookings)

  return (
    <section className="card list">
      <h2>Inte betalda</h2>

      {unpaid.length === 0 && <p className="muted">Alla bokningar är betalda.</p>}

      {unpaid.map((booking) => {
        const customer = customers.find((person) => person.id === booking.customerId)

        return (
          <div className="unpaid-row" key={booking.id}>
            <strong>
              {booking.date} {booking.startTime}
            </strong>
            <span>{customer ? customer.name : 'Okänd kund'}</span>
            <span>
              {booking.treatment} hos {booking.hairdresser}
            </span>
          </div>
        )
      })}
    </section>
  )
}

export default UnpaidList
