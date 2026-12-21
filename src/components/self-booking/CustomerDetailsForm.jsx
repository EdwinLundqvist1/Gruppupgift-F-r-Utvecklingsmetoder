import { useState } from 'react'

const emptyDetails = { name: '', phone: '', email: '' }

function CustomerDetailsForm({ error, onSubmit }) {
  const [fields, setFields] = useState(emptyDetails)

  function update(field, value) {
    setFields({ ...fields, [field]: value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const completed = onSubmit(fields)
    if (completed) setFields(emptyDetails)
  }

  return (
    <form className="customer-details-form" onSubmit={handleSubmit} noValidate>
      <h3>Dina uppgifter</h3>

      {error && (
        <div className="message error" role="alert">
          {error}
        </div>
      )}

      <label htmlFor="self-booking-name">Namn</label>
      <input
        id="self-booking-name"
        autoComplete="name"
        value={fields.name}
        onChange={(event) => update('name', event.target.value)}
      />

      <label htmlFor="self-booking-phone">Telefon</label>
      <input
        id="self-booking-phone"
        type="tel"
        autoComplete="tel"
        placeholder="070-123 45 67"
        value={fields.phone}
        onChange={(event) => update('phone', event.target.value)}
      />

      <label htmlFor="self-booking-email">E-post</label>
      <input
        id="self-booking-email"
        type="email"
        autoComplete="email"
        placeholder="anna@exempel.se"
        value={fields.email}
        onChange={(event) => update('email', event.target.value)}
      />

      <button type="submit" className="primary">
        Bekräfta bokning
      </button>
    </form>
  )
}

export default CustomerDetailsForm
