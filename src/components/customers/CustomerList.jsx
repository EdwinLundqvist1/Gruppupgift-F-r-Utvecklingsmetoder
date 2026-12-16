import { useState } from 'react'
import { searchCustomers } from './customers.js'

function CustomerList({ customers, onEdit }) {
  const [query, setQuery] = useState('')
  const hits = searchCustomers(customers, query)

  return (
    <section className="card list">
      <h2>Hitta kund</h2>
      <label htmlFor="customer-search">Sök på namn, telefon eller e-post</label>
      <input
        id="customer-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="t.ex. Anna eller 073"
      />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Namn</th>
              <th scope="col">Telefon</th>
              <th scope="col">E-post</th>
              <th scope="col">
                <span className="visually-hidden">Åtgärd</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {hits.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.phone}</td>
                <td>{customer.email}</td>
                <td>
                  <button type="button" onClick={() => onEdit(customer)}>
                    Ändra
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hits.length === 0 && (
        <p className="muted">{customers.length === 0 ? 'Inga kunder registrerade än.' : 'Ingen kund matchar sökningen.'}</p>
      )}
    </section>
  )
}

export default CustomerList
