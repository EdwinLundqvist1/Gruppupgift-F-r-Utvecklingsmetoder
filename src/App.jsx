import { useState } from 'react'
import CustomerForm from './CustomerForm.jsx'
import CustomerList from './CustomerList.jsx'
import { loadCustomers, saveCustomers, validateCustomer } from './customers.js'

function App() {
  const [customers, setCustomers] = useState(loadCustomers)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState(null)

  function updateCustomers(next) {
    setCustomers(next)
    saveCustomers(next)
  }

  // Returnerar true om kunden sparades.
  function handleSave(customer) {
    const error = validateCustomer(customer, customers)
    if (error) {
      setMessage({ type: 'error', text: error })
      return false
    }

    if (customer.id) {
      updateCustomers(customers.map((c) => (c.id === customer.id ? customer : c)))
      setEditing(null)
      setMessage({ type: 'ok', text: `Ändringarna för ${customer.name} är sparade.` })
    } else {
      updateCustomers([...customers, { ...customer, id: crypto.randomUUID() }])
      setMessage({ type: 'ok', text: `Kunden ${customer.name} är sparad.` })
    }
    return true
  }

  function handleEdit(customer) {
    setEditing(customer)
    setMessage(null)
  }

  function handleCancel() {
    setEditing(null)
    setMessage(null)
  }

  return (
    <div className="page">
      <header>
        <h1>Hårresande AB</h1>
        <p className="muted">Kunder</p>
      </header>

      {message && (
        <div className={`message ${message.type}`} role="status">
          {message.text}
        </div>
      )}

      <main className="columns">
        <CustomerList customers={customers} onEdit={handleEdit} />
        {/* key gör att formuläret fylls i på nytt när man väljer en annan kund */}
        <CustomerForm
          key={editing ? editing.id : 'new'}
          customer={editing}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </main>
    </div>
  )
}

export default App
