import { describe, expect, it } from 'vitest'
import { formatPhone, validateCustomer } from './customers.js'

const anna = { id: '1', name: 'Anna Andersson', phone: '070-111 22 33', email: 'anna@exempel.se' }

describe('validateCustomer', () => {
  it('godkänner en giltig kund', () => {
    expect(validateCustomer({ ...anna, id: undefined }, [])).toBeNull()
  })

  it('kräver ett svenskt telefonnummer', () => {
    expect(validateCustomer({ ...anna, phone: 'a' }, [])).toMatch('svenskt telefonnummer')
    expect(validateCustomer({ ...anna, phone: '+47 912 34 567' }, [])).toMatch('svenskt telefonnummer')
  })

  it('kräver e-post', () => {
    expect(validateCustomer({ ...anna, email: '' }, [])).toMatch('E-post')
  })

  it('stoppar ett telefonnummer som redan finns, även skrivet med +46', () => {
    const newCustomer = { name: 'Anna Lind', phone: '+46 70 111 22 33', email: 'lind@exempel.se' }
    expect(validateCustomer(newCustomer, [anna])).toMatch('finns redan')
  })

  it('stoppar en e-postadress som redan finns, oavsett stora bokstäver', () => {
    const newCustomer = { name: 'Anna Lind', phone: '073-444 55 66', email: 'ANNA@exempel.se' }
    expect(validateCustomer(newCustomer, [anna])).toMatch('E-postadressen finns redan')
  })

  it('låter en kund behålla sin egen e-post när den ändras', () => {
    expect(validateCustomer({ ...anna, name: 'Anna Lind' }, [anna])).toBeNull()
  })
})

describe('formatPhone', () => {
  it('formaterar ett mobilnummer så att det blir lätt att läsa', () => {
    expect(formatPhone('0712345678')).toBe('071-234 56 78')
    expect(formatPhone('+46 70 123 45 67')).toBe('070-123 45 67')
  })

  it('lämnar andra nummer som de skrevs', () => {
    expect(formatPhone('08-123 456')).toBe('08-123 456')
  })
})
