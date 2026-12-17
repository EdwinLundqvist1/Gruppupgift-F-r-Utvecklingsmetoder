import { bufferMinutes } from '../bookings/bookings.js'

function BookingConfirmation({ confirmation, onNewBooking }) {
  return (
    <main className="self-booking">
      <section className="card confirmation" aria-live="polite">
        <div className="message ok" role="status">
          Tack, {confirmation.customer.name}! Din bokning är bekräftad.
        </div>

        <h2>Bokningsbekräftelse</h2>

        <dl className="summary-list">
          <div>
            <dt>Datum</dt>
            <dd>{confirmation.date}</dd>
          </div>
          <div>
            <dt>Tid</dt>
            <dd>
              <strong>
                {confirmation.startTime}–{confirmation.endTime}
              </strong>
              <small>Inklusive {bufferMinutes} min buffert</small>
            </dd>
          </div>
          <div>
            <dt>Behandling</dt>
            <dd>
              {confirmation.treatment} ({confirmation.minutes} min)
            </dd>
          </div>
          <div>
            <dt>Pris</dt>
            <dd>
              <strong>{confirmation.price} kr</strong>
            </dd>
          </div>
          <div>
            <dt>Frisör</dt>
            <dd>{confirmation.hairdresser}</dd>
          </div>
          <div>
            <dt>Kund</dt>
            <dd>
              {confirmation.customer.name}
              <small>{confirmation.customer.phone}</small>
              <small>{confirmation.customer.email}</small>
            </dd>
          </div>
        </dl>

        {confirmation.usedExistingCustomer && (
          <p className="muted">Bokningen kopplades till din befintliga kundprofil.</p>
        )}

        <div>
          <button type="button" className="primary" onClick={onNewBooking}>
            Boka en ny tid
          </button>
        </div>
      </section>
    </main>
  )
}

export default BookingConfirmation
