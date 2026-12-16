const STORAGE_KEY = 'harsalong.customers'

export function loadCustomers() {
  const saved = localStorage.getItem(STORAGE_KEY)
  return saved ? JSON.parse(saved) : []
}

export function saveCustomers(customers) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers))
}

function digitsOnly(text) {
  return text.replace(/\D/g, '')
}

export function searchCustomers(customers, query, options = {}) {
  const searchText = query.trim().toLowerCase()
  if (!searchText) return customers

  // Kundregistret söker även på e-post. Bokningsformuläret stänger av det valet.
  const includeEmail = options.includeEmail !== false

  // Siffror i en e-postadress ska inte ge träffar på telefonnummer.
  const looksLikePhoneNumber = /^[\d\s()+-]+$/.test(searchText)
  const phoneDigits = digitsOnly(searchText)
  const searchPhone = normalizePhone(searchText)

  return customers.filter((customer) => {
    const matchesName = customer.name.toLowerCase().includes(searchText)
    const matchesEmail = includeEmail && customer.email.toLowerCase().includes(searchText)
    if (matchesName || matchesEmail) return true
    if (!looksLikePhoneNumber || !phoneDigits) return false

    // Tillåt både delar av numret och samma nummer skrivet med 0 eller +46.
    const matchesDigits = digitsOnly(customer.phone).includes(phoneDigits)
    const matchesSwedishNumber = normalizePhone(customer.phone).includes(searchPhone)
    return matchesDigits || matchesSwedishNumber
  })
}

// Gör om ett telefonnummer till formen 0701234567, så att
// 070-123 45 67 och +46 70 123 45 67 räknas som samma nummer.
function normalizePhone(phone) {
  const compact = phone.replace(/[\s-]/g, '')
  return compact.startsWith('+46') ? '0' + compact.slice(3) : compact
}

// Svenska nummer: en nolla följd av 7–9 siffror, t.ex. 070-123 45 67 eller 08-123 456.
function isSwedishPhone(phone) {
  return /^0[1-9]\d{6,8}$/.test(normalizePhone(phone))
}

// Enkel kontroll: något@något.något
function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(email.trim())
}

// Returnerar ett felmeddelande, eller null om kunden är giltig.
export function validateCustomer(customer, customers) {
  if (!customer.name.trim()) return 'Namn måste fyllas i.'
  if (!customer.phone.trim()) return 'Telefon måste fyllas i.'
  if (!isSwedishPhone(customer.phone)) {
    return 'Ange ett svenskt telefonnummer, t.ex. 070-123 45 67 eller +46 70 123 45 67.'
  }

  if (!customer.email.trim()) return 'E-post måste fyllas i.'
  if (!isValidEmail(customer.email)) return 'Ange en giltig e-postadress, t.ex. anna@exempel.se.'

  const phoneTaken = customers.some(
    (other) => other.id !== customer.id && normalizePhone(other.phone) === normalizePhone(customer.phone),
  )
  if (phoneTaken) return 'Telefonnumret finns redan på en annan kund.'

  return null
}
