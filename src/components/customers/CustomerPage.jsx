import { useState } from 'react'
import CustomerForm from './CustomerForm.jsx'
import CustomerList from './CustomerList.jsx'
import { formatPhone, validateCustomer } from './customers.js'

function CustomerPage({ customers, updateCustomers }) {
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState(null)

  // Formuläret töms bara om kunden kunde sparas.
  function handleSave(formValues) {
    const error = validateCustomer(formValues, customers)
    if (error) {
      setMessage({ type: 'error', text: error })
      return false
    }

    // Spara numret i ett lättläst format, t.ex. 0701234567 blir 070-123 45 67.
    const customer = { ...formValues, phone: formatPhone(formValues.phone) }

    if (customer.id) {
      // Behåll kundens id så att befintliga bokningar fortfarande pekar på rätt kund.
      const updatedCustomers = customers.map((currentCustomer) => {
        if (currentCustomer.id === customer.id) return customer
        return currentCustomer
      })
      updateCustomers(updatedCustomers)
      setEditing(null)
      setMessage({ type: 'ok', text: `Ändringarna för ${customer.name} är sparade.` })
    } else {
      const newCustomer = { ...customer, id: crypto.randomUUID() }
      updateCustomers([...customers, newCustomer])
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
    <>
      {message && (
        <div className={`message ${message.type}`} role="status">
          {message.text}
        </div>
      )}

      <main className="columns">
        <CustomerList customers={customers} onEdit={handleEdit} />
        {/* En ny key gör att formuläret fylls i på nytt när vi byter kund. */}
        <CustomerForm
          key={editing ? editing.id : 'new'}
          customer={editing}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </main>
    </>
  )
}

export default CustomerPage
