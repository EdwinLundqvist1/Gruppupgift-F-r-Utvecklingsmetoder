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

// Mobilnummer visas som 070-123 45 67 så att de blir lätta att läsa.
// Andra nummer (t.ex. 08-nummer) sparas som de skrevs, eftersom riktnummer har olika längd.
export function formatPhone(phone) {
  const number = normalizePhone(phone)
  if (!/^07\d{8}$/.test(number)) return phone.trim()

  return `${number.slice(0, 3)}-${number.slice(3, 6)} ${number.slice(6, 8)} ${number.slice(8)}`
}

// Svenska nummer: en nolla följd av 7–9 siffror, t.ex. 070-123 45 67 eller 08-123 456.
function isSwedishPhone(phone) {
  return /^0[1-9]\d{6,8}$/.test(normalizePhone(phone))
}

function isValidEmail(email) {
  const parts = email.trim().split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts
  const validLocal = local.split('.').every((part) => /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i.test(part))
  const labels = domain.split('.')
  const validLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i
  return validLocal && labels.length >= 2 && labels.every((label) => validLabel.test(label))
}

// Stora och små bokstäver spelar ingen roll i en e-postadress.
function sameEmail(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

// Kontrollerar att namn, svenskt telefonnummer och e-post är giltiga.
export function validateCustomerFields(customer) {
  if (!customer.name.trim()) return 'Namn måste fyllas i.'
  if (!customer.phone.trim()) return 'Telefon måste fyllas i.'
  if (!isSwedishPhone(customer.phone)) {
    return 'Ange ett svenskt telefonnummer, t.ex. 070-123 45 67 eller +46 70 123 45 67.'
  }

  if (!customer.email.trim()) return 'E-post måste fyllas i.'
  if (!isValidEmail(customer.email)) return 'Ange en giltig e-postadress, t.ex. anna@exempel.se.'

  return null
}

// Returnerar ett felmeddelande, eller null om kunden är giltig.
export function validateCustomer(customer, customers) {
  const fieldError = validateCustomerFields(customer)
  if (fieldError) return fieldError

  const phoneTaken = customers.some(
    (other) => other.id !== customer.id && normalizePhone(other.phone) === normalizePhone(customer.phone),
  )
  if (phoneTaken) return 'Telefonnumret finns redan på en annan kund.'

  const emailTaken = customers.some(
    (other) => other.id !== customer.id && sameEmail(other.email, customer.email),
  )
  if (emailTaken) return 'E-postadressen finns redan på en annan kund.'

  return null
}

// Återanvänd bara en profil när båda kontaktuppgifterna stämmer.
export function resolveBookingCustomer(formValues, customers) {
  const cleaned = {
    name: formValues.name.trim(),
    phone: formValues.phone.trim(),
    email: formValues.email.trim(),
  }

  const fieldError = validateCustomerFields(cleaned)
  if (fieldError) return { error: fieldError }

  const existingByPhone = customers.find(
    (customer) => normalizePhone(customer.phone) === normalizePhone(cleaned.phone),
  )
  const existingByEmail = customers.find((customer) => sameEmail(customer.email, cleaned.email))

  if (existingByPhone || existingByEmail) {
    if (existingByPhone !== existingByEmail) {
      return { error: 'Kontaktuppgifterna stämmer inte överens. Kontrollera dem eller kontakta salongen.' }
    }
    return { customer: { id: existingByPhone.id }, isNew: false }
  }

  return {
    customer: {
      id: crypto.randomUUID(),
      name: cleaned.name,
      phone: formatPhone(cleaned.phone),
      email: cleaned.email,
    },
    isNew: true,
  }
}
