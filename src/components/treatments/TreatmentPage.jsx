import { useState } from 'react'
import TreatmentForm from './TreatmentForm.jsx'
import { treatments, saveTreatment } from './treatments.js'

function TreatmentPage() {
  const [treatmentList, setTreatmentList] = useState(treatments)
  const [editingName, setEditingName] = useState('')
  const [message, setMessage] = useState('')

  function startEditing(name) {
    setEditingName(name)
    setMessage('')
  }

  function handleSave(treatment) {
    const updatedList = saveTreatment(treatment)
    setTreatmentList(updatedList)
    setEditingName('')
    setMessage(`Ändringarna för ${treatment.name} är sparade.`)
  }

  return (
    <main className="card treatments">
      <h2>Behandlingar och priser</h2>
      <p className="muted">Tiderna visas utan bokningsbuffert.</p>
      {message && <div className="message ok" role="status">{message}</div>}

      {treatmentList.map((treatment) => (
        <section className="treatment-row" key={treatment.name}>
          <h3>{treatment.name}</h3>
          {editingName === treatment.name ? (
            <TreatmentForm
              treatment={treatment}
              onSave={handleSave}
              onCancel={() => setEditingName('')}
            />
          ) : (
            <>
              <span>{treatment.minutes} min</span>
              <strong>{treatment.price} kr</strong>
              <button onClick={() => startEditing(treatment.name)}>Ändra</button>
            </>
          )}
        </section>
      ))}
    </main>
  )
}

export default TreatmentPage
