import type {LandUsePlan} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import LandUsePlanPanel from './LandUsePlanPanel'

const plan: LandUsePlan = {
  pnu: '1138010500101980003',
  ldCode: '1138010500',
  ldCodeNm: '서울특별시 은평구 구산동',
  regstrSeCode: '1',
  regstrSeCodeNm: '토지대장',
  mnnmSlno: '198-3',
  manageNo: '도면-01',
  cnflcAt: '1',
  cnflcAtNm: '포함',
  prposAreaDstrcCode: 'UQA130',
  prposAreaDstrcCodeNm: '준주거지역',
  registDt: '2019-04-15',
  lastUpdtDt: '2026-12-06',
}

const renderPlans = (data: LandUsePlan[]) =>
  renderToStaticMarkup(<LandUsePlanPanel data={data} />)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')

describe('토지이용계획 원자료', () => {
  it('공통 기준일은 한 번만 표시하고 코드와 도면번호를 숨겨도 등록일이 다른 행을 모두 유지한다', () => {
    const text = renderPlans([
      plan,
      {...plan, manageNo: '도면-02', registDt: '2026-01-02'},
    ])
    expect(text.match(/2026-12-06/g)).toHaveLength(1)
    expect(text).toContain('데이터 기준일 2026-12-06')
    expect(text).not.toMatch(/도면번호|코드|UQA130|도면-0/)
    expect(text).toContain('포함 준주거지역 2019-04-15')
    expect(text).toContain('포함 준주거지역 2026-01-02')
  })

  it('주소별로 조회한 기준일을 사용한다', () => {
    const text = renderPlans([
      {...plan, pnu: '4715010500102980003', lastUpdtDt: '2026-12-07'},
    ])
    expect(text).toContain('데이터 기준일 2026-12-07')
    expect(text).not.toContain(plan.lastUpdtDt)
  })

  it.each(['2026-12-07', ''])(
    '기준일이 다르거나 누락되면 행별로 표시한다 (%s)',
    (date) => {
      const text = renderPlans([
        plan,
        {
          ...plan,
          manageNo: '도면-02',
          registDt: '2026-01-02',
          lastUpdtDt: date,
        },
      ])
      expect(text).toContain('등록일자 데이터 기준일')
      expect(text).toContain('2019-04-15 2026-12-06')
      expect(text).toContain(`2026-01-02 ${date || '-'}`)
    },
  )
})
