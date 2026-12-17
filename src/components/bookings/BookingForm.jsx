import { useState } from 'react'
import CustomerSearch from './CustomerSearch.jsx'
import { bufferMinutes, calculateEndTime, treatments } from './bookings.js'

const hairdressers = ['Ronny', 'Kim', 'Laila']

function BookingForm({ customers, date, onSave }) {
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [hairdresser, setHairdresser] = useState('')
  const [treatmentName, setTreatmentName] = useState('')
  const [startTime, setStartTime] = useState('')

  // Sluttiden räknas om automatiskt när vi byter behandling eller starttid.
  const selectedTreatment = treatments.find((treatment) => treatment.name === treatmentName)
  let endTime = ''
  if (selectedTreatment && startTime) {
    endTime = calculateEndTime(startTime, selectedTreatment.minutes)
  }

  function resetForm() {
    setSelectedCustomer(null)
    setHairdresser('')
    setTreatmentName('')
    setStartTime('')
  }

  function handleSubmit(event) {
    // Låt React hantera formuläret utan att webbläsaren laddar om sidan.
    event.preventDefault()
    if (!selectedCustomer || !date) return

    // Kundens id skiljer personer med samma namn åt.
    const booking = {
      customerId: selectedCustomer.id,
      hairdresser,
      treatment: treatmentName,
      date,
      startTime,
      endTime,
    }

    // Formuläret töms bara om bokningen sparades, så att man kan ändra tiden vid en krock.
    const saved = onSave(booking)
    if (saved) resetForm()
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Ny bokning</h2>

      <CustomerSearch
        customers={customers}
        selectedCustomer={selectedCustomer}
        onSelect={setSelectedCustomer}
      />

      <label htmlFor="hairdresser">Frisör</label>
      <select
        id="hairdresser"
        required
        value={hairdresser}
        onChange={(event) => setHairdresser(event.target.value)}
      >
        <option value="">Välj frisör</option>
        {hairdressers.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>

      <label htmlFor="treatment">Behandling</label>
      <select
        id="treatment"
        required
        value={treatmentName}
        onChange={(event) => setTreatmentName(event.target.value)}
      >
        <option value="">Välj behandling</option>
        {treatments.map((treatment) => (
          <option key={treatment.name} value={treatment.name}>
            {treatment.name}
          </option>
        ))}
      </select>

      {selectedTreatment && (
        <div className="treatment-summary" aria-live="polite">
          <span>{selectedTreatment.minutes} min</span>
          <strong>{selectedTreatment.price} kr</strong>
        </div>
      )}

      <label htmlFor="start-time">Starttid</label>
      <input
        id="start-time"
        type="time"
        required
        value={startTime}
        onChange={(event) => setStartTime(event.target.value)}
      />

      <p className="booking-end" aria-live="polite">
        Sluttid {endTime || '–'}
        {endTime && endTime < startTime && ' (nästa dag)'}
        <small>Inklusive {bufferMinutes} min buffert</small>
      </p>

      <button className="primary" type="submit" disabled={!date || !selectedCustomer}>
        Spara bokning
      </button>
    </form>
  )
}

export default BookingForm
