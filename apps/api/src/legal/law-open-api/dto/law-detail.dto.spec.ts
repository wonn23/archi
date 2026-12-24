import {plainToInstance} from 'class-transformer'
import {validateSync} from 'class-validator'
import {describe, expect, it} from 'vitest'
import {LawDetailDto} from '@/legal/law-open-api/dto/law-detail.dto'

const errorFields = (query: Record<string, string>) =>
  validateSync(plainToInstance(LawDetailDto, query)).map(
    (error) => error.property,
  )

describe('LawDetailDto', () => {
  it('lawSerialNo와 effectiveDate가 함께 있으면 통과한다', () => {
    expect(
      errorFields({lawSerialNo: '288701', effectiveDate: '20261112'}),
    ).toEqual([])
  })

  it('lawId만 있으면 통과한다(현행 버전 조회)', () => {
    expect(errorFields({lawId: '001823'})).toEqual([])
  })

  it('lawId와 effectiveDate가 함께 있어도 통과한다', () => {
    expect(errorFields({lawId: '001823', effectiveDate: '20261112'})).toEqual(
      [],
    )
  })

  it('lawSerialNo만 있으면 짝인 effectiveDate가 빠졌다고 알린다', () => {
    expect(errorFields({lawSerialNo: '288701'})).toEqual(['effectiveDate'])
  })

  it('아무것도 없으면 lawSerialNo·lawId가 빠졌다고 알린다', () => {
    expect(errorFields({}).sort()).toEqual(['lawId', 'lawSerialNo'])
  })

  it('effectiveDate만 있으면 lawSerialNo·lawId가 빠졌다고 알린다', () => {
    expect(errorFields({effectiveDate: '20261112'}).sort()).toEqual([
      'lawId',
      'lawSerialNo',
    ])
  })

  it('함께 준 값의 형식은 항상 검증한다', () => {
    expect(
      errorFields({lawSerialNo: '1', effectiveDate: '2026-11-12'}),
    ).toEqual(['effectiveDate'])
    expect(
      errorFields({lawSerialNo: 'abc', effectiveDate: '20261112'}),
    ).toEqual(['lawSerialNo'])
    expect(errorFields({lawId: '001823', effectiveDate: '2026'})).toEqual([
      'effectiveDate',
    ])
  })
})
