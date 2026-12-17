const STORAGE_KEY = 'harsalong.treatments'

const defaultTreatments = [
  { name: 'Klippning', price: 450, minutes: 45 },
  { name: 'Färgning', price: 950, minutes: 120 },
  { name: 'Slingor', price: 1200, minutes: 120 },
  { name: 'Permanent', price: 1100, minutes: 90 },
  { name: 'Skäggtrimning', price: 250, minutes: 25 },
]

function loadTreatments() {
  // Vitest körs utan webbläsare och använder därför grundpriserna.
  if (typeof window === 'undefined') return defaultTreatments

  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return defaultTreatments
  return JSON.parse(saved)
}

// Bokning och betalning läser samma lista, även efter en prisändring.
export let treatments = loadTreatments()

export function saveTreatment(updatedTreatment) {
  const updatedList = treatments.map((treatment) => {
    if (treatment.name === updatedTreatment.name) return updatedTreatment
    return treatment
  })

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList))
  treatments = updatedList
  return updatedList
}

export function validateTreatment(price, minutes) {
  if (!Number.isSafeInteger(price) || price <= 0) {
    return 'Ange priset i hela kronor, minst 1 kr.'
  }
  if (!Number.isSafeInteger(minutes) || minutes <= 0) {
    return 'Ange tiden i hela minuter, minst 1 minut.'
  }
  return null
}
