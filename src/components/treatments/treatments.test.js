import { describe, expect, it } from 'vitest'
import { treatments, validateTreatment } from './treatments.js'

describe('Behandlingar', () => {
  it('har fem behandlingar med pris och tid', () => {
    expect(treatments).toHaveLength(5)
    for (const treatment of treatments) {
      expect(validateTreatment(treatment.price, treatment.minutes)).toBeNull()
    }
  })

  it('godkänner ett nytt pris och en ny behandlingstid', () => {
    expect(validateTreatment(500, 60)).toBeNull()
  })

  it('stoppar noll, negativa priser och delar av kronor', () => {
    expect(validateTreatment(0, 45)).toMatch('priset')
    expect(validateTreatment(-1, 45)).toMatch('priset')
    expect(validateTreatment(450.5, 45)).toMatch('priset')
  })

  it('kräver en positiv tid i hela minuter', () => {
    expect(validateTreatment(450, 0)).toMatch('tiden')
    expect(validateTreatment(450, -10)).toMatch('tiden')
    expect(validateTreatment(450, 30.5)).toMatch('tiden')
  })
})
