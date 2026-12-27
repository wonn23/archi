import type {LandUsePlan} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {groupLandUsePlans} from '@/land/landUsePlanGroups'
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

const named = (
  name: string,
  cnflcAt: LandUsePlan['cnflcAt'],
  registDt: string,
): LandUsePlan => ({
  ...plan,
  cnflcAt,
  cnflcAtNm: {'1': '포함', '2': '저촉', '3': '접함'}[cnflcAt],
  prposAreaDstrcCodeNm: name,
  registDt,
  manageNo: `${name}-${cnflcAt}-${registDt}`,
})

describe('토지이용계획 원자료', () => {
  it('같은 이름은 한 줄로 묶고 저촉여부는 모두 남기며 포함, 저촉, 접함 순으로 놓는다', () => {
    const plans = [
      named('건축선', '2', '2025-06-24'),
      named('준주거지역', '3', '2026-04-15'),
      named('준주거지역', '1', '2026-04-15'),
      named('토지거래계약에관한허가구역', '1', '2025-10-17'),
      named('토지거래계약에관한허가구역', '1', '2025-08-25'),
    ]
    const groups = groupLandUsePlans(plans)
    expect(
      groups.map(({name, conflicts}) => [
        name,
        conflicts.map(({cnflcAtNm}) => cnflcAtNm).join(' · '),
      ]),
    ).toEqual([
      ['준주거지역', '포함 · 접함'],
      ['토지거래계약에관한허가구역', '포함'],
      ['건축선', '저촉'],
    ])
  })

  it('공통 기준일은 한 번만 표시하고 등록일자·도면번호와 펼침 버튼은 두지 않는다', () => {
    const text = renderPlans([
      plan,
      {...plan, manageNo: '도면-02', registDt: '2026-01-02'},
    ])
    expect(text.match(/2026-12-06/g)).toHaveLength(1)
    expect(text).toContain('데이터 기준일 2026-12-06')
    expect(text.match(/준주거지역/g)).toHaveLength(1)
    expect(text).not.toMatch(/2019-04-15|2026-01-02|도면-0|펼치/)
  })

  it('주소별로 조회한 기준일을 사용한다', () => {
    const text = renderPlans([
      {...plan, pnu: '4715010500102980003', lastUpdtDt: '2026-12-07'},
    ])
    expect(text).toContain('데이터 기준일 2026-12-07')
    expect(text).not.toContain(plan.lastUpdtDt)
  })

  it('기준일이 다르거나 누락되면 모두 적는다', () => {
    const dated = (lastUpdtDt: string) =>
      renderPlans([plan, {...plan, lastUpdtDt}])
    expect(dated('2026-12-07')).toContain(
      '데이터 기준일 2026-12-06, 2026-12-07',
    )
    expect(dated('')).toContain('데이터 기준일 2026-12-06, 일부 확인 필요')
  })
})
