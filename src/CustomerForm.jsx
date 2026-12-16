import { useState } from 'react'

const emptyCustomer = { name: '', phone: '', email: '' }

// Används både för ny kund och för att ändra en befintlig kund.
function CustomerForm({ customer, onSave, onCancel }) {
  const [fields, setFields] = useState(customer ?? emptyCustomer)
  const isEditing = Boolean(customer)

  function update(field, value) {
    setFields({ ...fields, [field]: value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const saved = onSave({
      ...fields,
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      email: fields.email.trim(),
    })
    if (saved && !isEditing) setFields(emptyCustomer)
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Ändra kund' : 'Ny kund'}</h2>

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
        {isEditing ? 'Spara ändringar' : 'Spara kund'}
      </button>
      {isEditing && (
        <button type="button" onClick={onCancel}>
          Avbryt
        </button>
      )}
    </form>
  )
}

export default CustomerForm
