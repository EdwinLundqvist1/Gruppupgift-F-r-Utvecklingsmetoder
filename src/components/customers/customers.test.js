import { describe, expect, it } from 'vitest'
import { validateCustomer } from './customers.js'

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
})
