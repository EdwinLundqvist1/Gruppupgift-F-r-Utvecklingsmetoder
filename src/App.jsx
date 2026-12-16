import { useState } from 'react'
import CustomerForm from './CustomerForm.jsx'
import CustomerList from './CustomerList.jsx'
import { loadCustomers, saveCustomers, validateCustomer } from './customers.js'

function App() {
  const [customers, setCustomers] = useState(loadCustomers)
  const [message, setMessage] = useState(null)

  // Returnerar true om kunden sparades.
  function handleSave(customer) {
    const error = validateCustomer(customer, customers)
    if (error) {
      setMessage({ type: 'error', text: error })
      return false
    }

    const next = [...customers, { ...customer, id: crypto.randomUUID() }]
    setCustomers(next)
    saveCustomers(next)
    setMessage({ type: 'ok', text: `Kunden ${customer.name} är sparad.` })
    return true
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
        <CustomerList customers={customers} />
        <CustomerForm onSave={handleSave} />
      </main>
    </div>
  )
}

export default App
