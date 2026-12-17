import { useState } from 'react'
import CustomerDetailsForm from './CustomerDetailsForm.jsx'
import {
  bufferMinutes,
  calculateEndTime,
  getAvailableTimes,
  getToday,
  hairdressers,
  openingHours,
  treatments,
} from '../bookings/bookings.js'
import { resolveBookingCustomer } from '../customers/customers.js'

function SelfBookingPage({ bookings, customers }) {
  const [treatmentName, setTreatmentName] = useState('')
  const [hairdresser, setHairdresser] = useState('')
  const [date, setDate] = useState(getToday)
  const [selectedTime, setSelectedTime] = useState('')
  const [error, setError] = useState('')
  const [customerNotice, setCustomerNotice] = useState('')

  const selectedTreatment = treatments.find((item) => item.name === treatmentName)
  const canShowTimes = Boolean(selectedTreatment && hairdresser && date)
  const availableTimes = canShowTimes
    ? getAvailableTimes(bookings, {
        hairdresser,
        date,
        treatmentMinutes: selectedTreatment.minutes,
      })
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
    setCustomerNotice('')
  }

  function selectHairdresser(name) {
    setHairdresser(name)
    setSelectedTime('')
    setError('')
    setCustomerNotice('')
  }

  function changeDate(event) {
    setDate(event.target.value)
    setSelectedTime('')
    setError('')
    setCustomerNotice('')
  }

  function selectTime(time) {
    setSelectedTime(time)
    setError('')
    setCustomerNotice('')
  }

  function handleCustomerSubmit(contactDetails) {
    const result = resolveBookingCustomer(contactDetails, customers)
    if (result.error) {
      setError(result.error)
      setCustomerNotice('')
      return false
    }

    setError('')
    setCustomerNotice(
      result.isNew
        ? `Uppgifter godkända för ny kund: ${result.customer.name}.`
        : `Hittade befintlig kund: ${result.customer.name} (ingen dubblett skapas).`,
    )
    return false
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

          {activeTime && (
            <>
              {customerNotice && (
                <div className="message ok" role="status">
                  {customerNotice}
                </div>
              )}
              <CustomerDetailsForm error={error} onSubmit={handleCustomerSubmit} />
            </>
          )}
        </aside>
      </div>
    </main>
  )
}

export default SelfBookingPage
