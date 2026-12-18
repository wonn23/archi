import {describe, expect, it} from 'vitest'
import {LawResponseError} from '@/common/errors/law.error'
import {
  type LawSearchItem,
  toLawDetailPath,
  toLawEntity,
  toLawStatusParam,
} from './utils/law'

describe('toLawStatusParam', () => {
  it('법령 시점을 법제처 nw 코드로 바꾼다', () => {
    expect(toLawStatusParam(['HISTORY'])).toBe('1')
    expect(toLawStatusParam(['SCHEDULED'])).toBe('2')
    expect(toLawStatusParam(['CURRENT'])).toBe('3')
  })

  it('여러 시점을 코드 순서대로 쉼표로 묶는다', () => {
    expect(toLawStatusParam(['CURRENT', 'HISTORY', 'SCHEDULED'])).toBe('1,2,3')
  })

  it('입력하지 않거나 비어 있으면 시행예정·현행(2,3)으로 조회한다', () => {
    expect(toLawStatusParam()).toBe('2,3')
    expect(toLawStatusParam([])).toBe('2,3')
  })
})

// 2026-12-18 법제처 eflaw 목록 조회 응답 중 한 건
const ITEM: LawSearchItem = {
  현행연혁코드: '시행예정',
  법령일련번호: '286805',
  자법타법여부: '',
  법령상세링크:
    '/DRF/lawService.do?OC=KEY&amp;target=eflaw&amp;MST=286805&amp;type=HTML&amp;mobileYn=&amp;efYd=20270617',
  법령명한글: '국토의 계획 및 이용에 관한 법률',
  법령구분명: '법률',
  소관부처명: '국토교통부',
  공포번호: '21796',
  제개정구분명: '타법개정',
  소관부처코드: '1613000',
  id: '1',
  법령ID: '009294',
  공동부령정보: '',
  시행일자: '20270617',
  공포일자: '20260616',
  법령약칭명: '국토계획법',
}

describe('toLawEntity', () => {
  it('응답 한 건을 laws 엔티티 값으로 바꾼다', () => {
    expect(toLawEntity(ITEM)).toEqual({
      lawId: '009294',
      lawSerialNo: '286805',
      status: 'SCHEDULED',
      name: '국토의 계획 및 이용에 관한 법률',
      abbreviation: '국토계획법',
      kindName: '법률',
      ministryName: '국토교통부',
      ministryCode: '1613000',
      promulgationNo: '21796',
      revisionType: '타법개정',
      promulgationDate: '2026-06-16',
      effectiveDate: '2027-06-17',
      selfOrOtherLaw: null,
      jointOrdinanceInfo: null,
      detailPath:
        '/DRF/lawService.do?target=eflaw&MST=286805&type=HTML&mobileYn=&efYd=20270617',
    })
  })

  it('현행연혁코드 현행·연혁을 CURRENT·HISTORY로 바꾼다', () => {
    expect(toLawEntity({...ITEM, 현행연혁코드: '현행'}).status).toBe('CURRENT')
    expect(toLawEntity({...ITEM, 현행연혁코드: '연혁'}).status).toBe('HISTORY')
  })

  it('공포번호의 앞자리 0을 지킨다', () => {
    expect(toLawEntity({...ITEM, 공포번호: '01638'}).promulgationNo).toBe(
      '01638',
    )
  })

  it('모르는 현행연혁코드면 응답 형식 오류를 던진다', () => {
    expect(() => toLawEntity({...ITEM, 현행연혁코드: '폐지'})).toThrow(
      LawResponseError,
    )
  })

  it('날짜가 8자리 숫자가 아니면 응답 형식 오류를 던진다', () => {
    expect(() => toLawEntity({...ITEM, 시행일자: '2027-06-17'})).toThrow(
      LawResponseError,
    )
  })
})

describe('toLawDetailPath', () => {
  it('인증키(OC)를 빼고 나머지 파라미터는 순서대로 남긴다', () => {
    expect(
      toLawDetailPath('/DRF/lawService.do?OC=KEY&amp;target=eflaw&amp;MST=1'),
    ).toBe('/DRF/lawService.do?target=eflaw&MST=1')
  })
})
