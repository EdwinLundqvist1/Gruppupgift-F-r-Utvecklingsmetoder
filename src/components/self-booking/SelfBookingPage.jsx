import { useEffect, useState } from 'react'
import BookingConfirmation from './BookingConfirmation.jsx'
import CustomerDetailsForm from './CustomerDetailsForm.jsx'
import {
  bufferMinutes,
  calculateEndTime,
  findConflict,
  getAvailableTimes,
  getToday,
  hairdressers,
  isFutureTime,
  openingHours,
  treatments,
} from '../bookings/bookings.js'
import { resolveBookingCustomer } from '../customers/customers.js'

function SelfBookingPage({ bookings, customers, updateBookings, updateCustomers }) {
  const [treatmentName, setTreatmentName] = useState('')
  const [hairdresser, setHairdresser] = useState('')
  const [date, setDate] = useState(getToday)
  const [selectedTime, setSelectedTime] = useState('')
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [now, setNow] = useState(() => new Date())

  // Uppdatera lediga tider vid varje minutskifte och när fliken blir aktiv igen.
  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = setTimeout(refresh, 60000 - (Date.now() % 60000))
    window.addEventListener('focus', refresh)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [now])

  const selectedTreatment = treatments.find((item) => item.name === treatmentName)
  const canShowTimes = Boolean(selectedTreatment && hairdresser && date)
  const availableTimes = canShowTimes
    ? getAvailableTimes(
        bookings,
        { hairdresser, date, treatmentMinutes: selectedTreatment.minutes },
        { now },
      )
    : []

  // Om en vald tid inte längre finns (t.ex. efter byte av behandling eller datum) nollställs den.
  const activeTime = availableTimes.includes(selectedTime) ? selectedTime : ''
  const endTime =
    selectedTreatment && activeTime
      ? calculateEndTime(activeTime, selectedTreatment.minutes)
      : ''

  function selectTreatment(name) {
    setTreatmentName(name)
    setSelectedTime('')
    setError('')
  }

  function selectHairdresser(name) {
    setHairdresser(name)
    setSelectedTime('')
    setError('')
  }

  function changeDate(event) {
    setDate(event.target.value)
    setSelectedTime('')
    setError('')
  }

  function selectTime(time) {
    setSelectedTime(time)
    setError('')
  }

  function resetBooking() {
    setConfirmation(null)
    setTreatmentName('')
    setHairdresser('')
    setDate(getToday())
    setSelectedTime('')
    setError('')
  }

  function handleCustomerSubmit(contactDetails) {
    if (!selectedTreatment || !hairdresser || !date || !activeTime) {
      setError('Välj behandling, frisör, datum och ledig tid först.')
      return false
    }

    // Tiden kan ha passerat medan kunden fyllde i formuläret.
    if (!isFutureTime(date, activeTime)) {
      setNow(new Date())
      return false
    }

    const result = resolveBookingCustomer(contactDetails, customers)
    if (result.error) {
      setError(result.error)
      return false
    }

    const candidateBooking = {
      customerId: result.customer.id,
      hairdresser,
      treatment: selectedTreatment.name,
      date,
      startTime: activeTime,
      endTime: calculateEndTime(activeTime, selectedTreatment.minutes),
    }

    // Samma överlappskontroll som i frisörens vy förhindrar dubbelbokningar.
    const conflict = findConflict(bookings, candidateBooking)
    if (conflict) {
      setError(
        `${hairdresser} är redan bokad ${conflict.startTime}–${conflict.endTime}. Välj en annan tid eller frisör.`,
      )
      return false
    }

    if (result.isNew) {
      updateCustomers([...customers, result.customer])
    }

    const newBooking = { ...candidateBooking, id: crypto.randomUUID() }
    updateBookings([...bookings, newBooking])

    setConfirmation({
      ...newBooking,
      price: selectedTreatment.price,
      minutes: selectedTreatment.minutes,
    })
    setError('')
    setSelectedTime('')
    return true
  }

  if (confirmation) {
    return <BookingConfirmation confirmation={confirmation} onNewBooking={resetBooking} />
  }

  return (
    <main className="self-booking">
      <div className="columns">
        <section className="card list self-booking-steps">
          <div>
            <h2>Boka själv</h2>
            <p className="muted">
              Välj behandling, frisör, datum och en ledig tid. Salongen har öppet{' '}
              {openingHours.start}–{openingHours.end}.
            </p>
          </div>

          <div className="step-group">
            <h3>1. Välj behandling</h3>
            <div className="choice-grid">
              {treatments.map((treatment) => (
                <button
                  key={treatment.name}
                  type="button"
                  className="choice-card"
                  aria-pressed={treatmentName === treatment.name}
                  onClick={() => selectTreatment(treatment.name)}
                >
                  <span className="choice-title">{treatment.name}</span>
                  <span className="choice-meta">
                    <span>{treatment.minutes} min</span>
                    <strong>{treatment.price} kr</strong>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="step-group">
            <h3>2. Välj frisör och datum</h3>
            <div className="hairdresser-row">
              {hairdressers.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="choice-pill"
                  aria-pressed={hairdresser === name}
                  onClick={() => selectHairdresser(name)}
                >
                  {name}
                </button>
              ))}
            </div>

            <div className="booking-date">
              <label htmlFor="self-booking-date">Datum</label>
              <input
                id="self-booking-date"
                type="date"
                min={getToday()}
                required
                value={date}
                onChange={changeDate}
              />
            </div>
          </div>

          <div className="step-group">
            <h3>3. Välj ledig tid</h3>

            {!canShowTimes && (
              <p className="muted">Välj behandling, frisör och datum för att se lediga tider.</p>
            )}

            {canShowTimes && availableTimes.length === 0 && (
              <p className="message empty-times" role="status">
                Inga lediga tider finns för {hairdresser} den {date} för {selectedTreatment.name}.
                Prova ett annat datum eller en annan frisör.
              </p>
            )}

            {canShowTimes && availableTimes.length > 0 && (
              <>
                <p className="muted">
                  Endast lediga starttider visas (inklusive {bufferMinutes} min buffert).
                </p>
                <div className="time-grid">
                  {availableTimes.map((time) => (
                    <button
                      key={time}
                      type="button"
                      className="time-slot"
                      aria-pressed={activeTime === time}
                      onClick={() => selectTime(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        <aside className="card form self-booking-summary">
          <h2>Din bokning</h2>

          {selectedTime && !activeTime && (
            <p className="message error" role="alert">
              Den valda tiden är inte längre tillgänglig. Välj en annan tid.
            </p>
          )}

          {!activeTime ? (
            <p className="muted">
              Välj behandling, frisör, datum och en ledig tid till vänster för att gå vidare.
            </p>
          ) : (
            <dl className="summary-list">
              <div>
                <dt>Behandling</dt>
                <dd>
                  {selectedTreatment.name} ({selectedTreatment.minutes} min)
                </dd>
              </div>
              <div>
                <dt>Pris</dt>
                <dd>
                  <strong>{selectedTreatment.price} kr</strong>
                </dd>
              </div>
              <div>
                <dt>Frisör</dt>
                <dd>{hairdresser}</dd>
              </div>
              <div>
                <dt>Datum</dt>
                <dd>{date}</dd>
              </div>
              <div>
                <dt>Tid</dt>
                <dd>
                  <strong>
                    {activeTime}–{endTime}
                  </strong>
                  <small>Inklusive {bufferMinutes} min buffert</small>
                </dd>
              </div>
            </dl>
          )}

          {activeTime && <CustomerDetailsForm error={error} onSubmit={handleCustomerSubmit} />}
        </aside>
      </div>
    </main>
  )
}

export default SelfBookingPage
