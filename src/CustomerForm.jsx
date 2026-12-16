import { useState } from 'react'

const emptyCustomer = { name: '', phone: '', email: '' }

function CustomerForm({ onSave }) {
  const [fields, setFields] = useState(emptyCustomer)

  function update(field, value) {
    setFields({ ...fields, [field]: value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const saved = onSave({
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      email: fields.email.trim(),
    })
    if (saved) setFields(emptyCustomer)
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Ny kund</h2>

      <label htmlFor="customer-name">Namn</label>
      <input id="customer-name" value={fields.name} onChange={(e) => update('name', e.target.value)} />

      <label htmlFor="customer-phone">Telefon</label>
      <input id="customer-phone" value={fields.phone} onChange={(e) => update('phone', e.target.value)} />

      <label htmlFor="customer-email">E-post</label>
      <input
        id="customer-email"
        type="email"
        value={fields.email}
        onChange={(e) => update('email', e.target.value)}
      />

      <button type="submit" className="primary">
        Spara kund
      </button>
    </form>
  )
}

export default CustomerForm
