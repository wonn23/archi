import {describe, expect, it} from 'vitest'
import {toSiteFacts} from './site-facts'

const site = {
  zones: [{name: '제2종일반주거지역', areaSqm: '320.5'}],
  unknownZones: [],
  siteAreaSqm: '330.6',
}

describe('toSiteFacts', () => {
  it('입력한 값만 적고, 대지면적은 입력한 값을 토지대장보다 먼저 쓴다', () => {
    expect(toSiteFacts(site)).toEqual([
      '용도지역: 제2종일반주거지역',
      '대지면적: 330.6㎡',
    ])
    expect(
      toSiteFacts(site, {
        buildingUse: ' 다세대주택\n',
        groundFloors: 4,
        siteArea: 300,
        buildingArea: 0,
        grossFloorArea: 1200.25,
      }),
    ).toEqual([
      '용도지역: 제2종일반주거지역',
      '대지면적: 300㎡',
      '건물 용도: 다세대주택',
      '지상 층수: 4층',
      '연면적: 1,200.25㎡',
    ])
  })

  it('용도지역이 여럿이면 지역마다 면적을 적는다', () => {
    const zones = [...site.zones, {name: '자연녹지지역', areaSqm: null}]
    expect(toSiteFacts({...site, zones})[0]).toBe(
      '용도지역: 제2종일반주거지역(약 320.5㎡), 자연녹지지역',
    )
  })

  it('대지 정보를 읽지 못하면 용도지역을 확인하지 못했다고 적는다', () => {
    expect(toSiteFacts(null)).toEqual(['용도지역: 확인하지 못함'])
  })
})
