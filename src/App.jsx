import { useEffect, useState } from 'react'
import BookingPage from './components/bookings/BookingPage.jsx'
import CustomerPage from './components/customers/CustomerPage.jsx'
import SelfBookingPage from './components/self-booking/SelfBookingPage.jsx'
import TreatmentPage from './components/treatments/TreatmentPage.jsx'
import { loadBookings, saveBookings } from './components/bookings/bookings.js'
import { loadCustomers, saveCustomers } from './components/customers/customers.js'

const validPages = ['customers', 'bookings', 'treatments', 'self-booking']

function getPageFromHash() {
  const hashPage = window.location.hash.slice(1)
  return validPages.includes(hashPage) ? hashPage : 'customers'
}

function App() {
  // Läs aktiv sida från URL-hashen så att man stannar kvar på samma vy vid omladdning.
  const [page, setPage] = useState(getPageFromHash)

  useEffect(() => {
    function handleHashChange() {
      setPage(getPageFromHash())
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function navigateTo(nextPage) {
    setPage(nextPage)
    if (window.location.hash !== `#${nextPage}`) {
      window.location.hash = nextPage
    }
  }

  // Alla vyer använder samma kund- och bokningslista så att ändringar syns direkt överallt.
  const [customers, setCustomers] = useState(loadCustomers)
  const [bookings, setBookings] = useState(loadBookings)

  function updateCustomers(updatedCustomers) {
    saveCustomers(updatedCustomers)
    setCustomers(updatedCustomers)
  }

  function updateBookings(updatedBookings) {
    saveBookings(updatedBookings)
    setBookings(updatedBookings)
  }

  return (
    <div className="page">
      <header>
        <h1>Hårresande AB</h1>
        <nav aria-label="Huvudmeny">
          <button aria-pressed={page === 'customers'} onClick={() => navigateTo('customers')}>
            Kunder
          </button>
          <button aria-pressed={page === 'bookings'} onClick={() => navigateTo('bookings')}>
            Bokningar
          </button>
          <button aria-pressed={page === 'treatments'} onClick={() => navigateTo('treatments')}>
            Behandlingar
          </button>
          <button aria-pressed={page === 'self-booking'} onClick={() => navigateTo('self-booking')}>
            Boka själv
          </button>
        </nav>
      </header>

      {page === 'customers' && (
        <CustomerPage customers={customers} updateCustomers={updateCustomers} />
      )}
      {page === 'bookings' && (
        <BookingPage
          customers={customers}
          bookings={bookings}
          updateBookings={updateBookings}
        />
      )}
      {page === 'treatments' && <TreatmentPage />}
      {page === 'self-booking' && (
        <SelfBookingPage
          bookings={bookings}
          customers={customers}
          updateBookings={updateBookings}
          updateCustomers={updateCustomers}
        />
      )}
    </div>
  )
}

export default App
