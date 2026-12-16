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

export function searchCustomers(customers, query) {
  const q = query.trim().toLowerCase()
  if (!q) return customers

  return customers.filter((customer) => {
    const matchesName = customer.name.toLowerCase().includes(q)
    const matchesEmail = customer.email.toLowerCase().includes(q)
    const matchesPhone = digitsOnly(q) !== '' && digitsOnly(customer.phone).includes(digitsOnly(q))
    return matchesName || matchesEmail || matchesPhone
  })
}

// Returnerar ett felmeddelande, eller null om kunden är giltig.
export function validateCustomer(customer, customers) {
  if (!customer.name.trim()) return 'Namn måste fyllas i.'
  if (!customer.phone.trim()) return 'Telefon måste fyllas i.'

  const phoneTaken = customers.some(
    (other) => other.id !== customer.id && digitsOnly(other.phone) === digitsOnly(customer.phone),
  )
  if (phoneTaken) return 'Telefonnumret finns redan på en annan kund.'

  return null
}
