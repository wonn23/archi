import {plainToInstance} from 'class-transformer'
import {validateSync} from 'class-validator'
import {describe, expect, it} from 'vitest'
import {OrdinanceDetailDto} from '@/legal/law-open-api/dto/ordinance-detail.dto'

const errorFields = (query: Record<string, string>) =>
  validateSync(plainToInstance(OrdinanceDetailDto, query)).map(
    (error) => error.property,
  )

describe('OrdinanceDetailDto', () => {
  it('ordinanceId만 있으면 통과한다', () => {
    expect(errorFields({ordinanceId: '1001'})).toEqual([])
  })

  it('ordinanceSerialNo만 있으면 통과한다', () => {
    expect(errorFields({ordinanceSerialNo: '2001'})).toEqual([])
  })

  it('둘 다 있으면 통과한다', () => {
    expect(
      errorFields({ordinanceId: '1001', ordinanceSerialNo: '2001'}),
    ).toEqual([])
  })

  it('둘 다 없으면 두 속성 모두 오류다', () => {
    expect(errorFields({}).sort()).toEqual(['ordinanceId', 'ordinanceSerialNo'])
  })

  it('빈 문자열은 입력하지 않은 것으로 본다', () => {
    expect(errorFields({ordinanceId: ''})).toEqual(['ordinanceId'])
  })
})
