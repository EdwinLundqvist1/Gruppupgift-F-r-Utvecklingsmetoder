import { describe, expect, it } from 'vitest'
import { formatPhone, resolveBookingCustomer, validateCustomer } from './customers.js'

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

describe('resolveBookingCustomer', () => {
  const erik = { id: '2', name: 'Erik Svensson', phone: '073-444 55 66', email: 'erik@exempel.se' }

  it('skapar en ny kund med formaterat telefonnummer om kunden inte finns sedan tidigare', () => {
    const result = resolveBookingCustomer(
      { name: ' Sara Ek ', phone: '+46 72 999 88 77', email: ' sara@exempel.se ' },
      [anna],
    )

    expect(result.error).toBeUndefined()
    expect(result.isNew).toBe(true)
    expect(result.customer).toMatchObject({
      name: 'Sara Ek',
      phone: '072-999 88 77',
      email: 'sara@exempel.se',
    })
    expect(result.customer.id).toBeTruthy()
  })

  it('kopplar till befintlig kund vid matchande telefonnummer utan att skapa dubblett', () => {
    const result = resolveBookingCustomer(
      { name: 'Anna A', phone: '+46 70 111 22 33', email: 'ny@exempel.se' },
      [anna],
    )

    expect(result).toEqual({ customer: anna, isNew: false })
  })

  it('kopplar till befintlig kund vid matchande e-post oavsett stora och små bokstäver', () => {
    const result = resolveBookingCustomer(
      { name: 'Anna A', phone: '076-123 45 67', email: 'ANNA@exempel.se' },
      [anna],
    )

    expect(result).toEqual({ customer: anna, isNew: false })
  })

  it('stoppar ogiltiga kontaktuppgifter med tydligt felmeddelande', () => {
    expect(
      resolveBookingCustomer({ name: '  ', phone: '070-111 22 33', email: 'a@b.se' }, []).error,
    ).toMatch('Namn')
    expect(
      resolveBookingCustomer({ name: 'Anna', phone: '123', email: 'a@b.se' }, []).error,
    ).toMatch('svenskt telefonnummer')
    expect(
      resolveBookingCustomer({ name: 'Anna', phone: '070-111 22 33', email: 'felaktig' }, []).error,
    ).toMatch('e-postadress')
  })

  it('stoppar bokningen om telefonnummer och e-post tillhör två olika kunder', () => {
    const result = resolveBookingCustomer(
      { name: 'Anna', phone: '070-111 22 33', email: 'erik@exempel.se' },
      [anna, erik],
    )

    expect(result.error).toMatch('olika befintliga kunder')
  })
})
