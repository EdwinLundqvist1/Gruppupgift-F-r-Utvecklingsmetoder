import { useState } from 'react'
import BookingPage from './components/bookings/BookingPage.jsx'
import CustomerPage from './components/customers/CustomerPage.jsx'
import TreatmentPage from './components/treatments/TreatmentPage.jsx'
import { loadCustomers, saveCustomers } from './components/customers/customers.js'

function App() {
  const [page, setPage] = useState('customers')

  // Båda sidorna använder samma kundlista. En ny kund går därför att boka direkt.
  const [customers, setCustomers] = useState(loadCustomers)

  function updateCustomers(updatedCustomers) {
    saveCustomers(updatedCustomers)
    setCustomers(updatedCustomers)
  }

  return (
    <div className="page">
      <header>
        <h1>Hårresande AB</h1>
        <nav aria-label="Huvudmeny">
          <button aria-pressed={page === 'customers'} onClick={() => setPage('customers')}>
            Kunder
          </button>
          <button aria-pressed={page === 'bookings'} onClick={() => setPage('bookings')}>
            Bokningar
          </button>
          <button aria-pressed={page === 'treatments'} onClick={() => setPage('treatments')}>
            Behandlingar
          </button>
        </nav>
      </header>

      {page === 'customers' && (
        <CustomerPage customers={customers} updateCustomers={updateCustomers} />
      )}
      {page === 'bookings' && <BookingPage customers={customers} />}
      {page === 'treatments' && <TreatmentPage />}
    </div>
  )
}

export default App
