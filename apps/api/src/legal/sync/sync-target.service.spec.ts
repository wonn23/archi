import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import type {Repository} from 'typeorm'
import {describe, expect, it} from 'vitest'
import {SyncTargetService} from './sync-target.service'

const ULJIN = {
  sourceId: '2102923',
  name: '울진군 군계획조례',
  localGovernment: '경상북도 울진군',
}

const setup = () =>
  new SyncTargetService(
    {
      find: async () => [
        {officialId: '1', jurisdiction: '경상북도 울진군'},
        {officialId: '1', jurisdiction: '경상북도 울진군'},
        {officialId: '2', jurisdiction: '경상북도 울진군'},
        {officialId: '9', jurisdiction: '경상북도 김천시'},
      ],
    } as unknown as Repository<RegulationLimitRule>,
    {
      find: async () => [
        {...ULJIN, serialNo: '1'},
        {...ULJIN, serialNo: '2'},
      ],
    } as unknown as Repository<LegalDocument>,
  )

describe('SyncTargetService', () => {
  it('법령, 본문을 저장한 조례, 아직 저장하지 않은 조례를 한 번씩 준다', async () => {
    const targets = await setup().findTargets()
    expect(targets).toEqual([
      expect.objectContaining({
        kind: '법령',
        key: '국토의 계획 및 이용에 관한 법률',
      }),
      expect.objectContaining({
        kind: '법령',
        key: '국토의 계획 및 이용에 관한 법률 시행령',
      }),
      {
        kind: '저장된조례',
        key: '2102923',
        label: '울진군 군계획조례(경상북도 울진군)',
      },
      {kind: '새조례', key: '9', label: '경상북도 김천시 조례(일련번호 9)'},
    ])
  })

  it('규칙이 근거로 쓰는 일련번호를 중복 없이 준다', async () => {
    expect(await setup().findOrdinanceSerialNos()).toEqual(['1', '2', '9'])
  })
})
