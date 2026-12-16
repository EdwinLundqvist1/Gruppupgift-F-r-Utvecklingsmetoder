import { useState } from 'react'
import { searchCustomers } from '../customers/customers.js'

const maxResults = 5

function CustomerSearch({ customers, selectedCustomer, onSelect }) {
  const [query, setQuery] = useState('')

  function selectCustomer(customer) {
    // Skicka valet till bokningsformuläret och töm sökfältet inför nästa bokning.
    onSelect(customer)
    setQuery('')
  }

  if (customers.length === 0) {
    return <p className="muted">Lägg först till en kund under Kunder.</p>
  }

  if (selectedCustomer) {
    return (
      <div className="selected-customer">
        <div>
          {selectedCustomer.name}
          <small>{selectedCustomer.phone}</small>
          <small>{selectedCustomer.email}</small>
        </div>
        <button type="button" onClick={() => onSelect(null)}>Byt kund</button>
      </div>
    )
  }

  // Ett tomt sökfält ska inte visa hela kundregistret.
  const hasQuery = query.trim() !== ''
  let results = []
  if (hasQuery) {
    results = searchCustomers(customers, query, { includeEmail: false })
  }
  const visibleResults = results.slice(0, maxResults)

  return (
    <>
      <label htmlFor="booking-customer">Sök kund</label>
      <input
        id="booking-customer"
        type="search"
        placeholder="Namn eller telefonnummer"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      {hasQuery && results.length === 0 && <small role="status">Ingen kund hittades.</small>}

      {visibleResults.map((customer) => (
        <button
          key={customer.id}
          className="customer-result"
          type="button"
          onClick={() => selectCustomer(customer)}
        >
          {customer.name}
          <small>{customer.phone}</small>
        </button>
      ))}

      {results.length > maxResults && (
        <small role="status">
          Visar {maxResults} av {results.length} träffar. Skriv mer för att begränsa sökningen.
        </small>
      )}
    </>
  )
}

export default CustomerSearch
