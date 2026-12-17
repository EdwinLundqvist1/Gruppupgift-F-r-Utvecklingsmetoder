import { useState } from 'react'
import { validateTreatment } from './treatments.js'

function TreatmentForm({ treatment, onSave, onCancel }) {
  // Ändringar stannar i formuläret tills användaren väljer Spara.
  const [price, setPrice] = useState(treatment.price)
  const [minutes, setMinutes] = useState(treatment.minutes)
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    // Ett inmatningsfält ger oss text. Vi behöver tal för att kunna räkna ut sluttiden.
    const newPrice = Number(price)
    const newMinutes = Number(minutes)
    const validationError = validateTreatment(newPrice, newMinutes)
    if (validationError) {
      setError(validationError)
      return
    }

    onSave({ name: treatment.name, price: newPrice, minutes: newMinutes })
  }

  return (
    <form className="treatment-form" onSubmit={handleSubmit} noValidate>
      <label>
        Pris (kr)
        <input
          type="number"
          min="1"
          required
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </label>
      <label>
        Tid (minuter)
        <input
          type="number"
          min="1"
          required
          value={minutes}
          onChange={(event) => setMinutes(event.target.value)}
        />
      </label>
      <button className="primary" type="submit">Spara</button>
      <button type="button" onClick={onCancel}>Avbryt</button>
      {error && <div className="message error" role="alert">{error}</div>}
    </form>
  )
}

export default TreatmentForm
