import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {Form} from 'antd'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import BuildingInfoFields from './BuildingInfoFields'
import LandSummary from './LandSummary'
import LandUseRegulationPanel from './LandUseRegulationPanel'

const summary = (roadAddress: string) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <LandSummary
        address={{
          id: 'example',
          pnu: null,
          roadAddress,
          jibunAddress: '예시동 1-1',
          buildingName: '',
          zipCode: '',
        }}
        landUseNm='연립주택'
        onChangeAddress={() => {}}
        onSearch={() => {}}
        excelButton={null}
        onSimulate={() => {}}
      />
    </QueryClientProvider>,
  )

describe('대지 검토', () => {
  it('도로명주소 아래에 지번주소와 대지 요약을 순서대로 표시한다', () => {
    expect(summary('예시로 1')).toMatch(/예시로 1.*예시동 1-1.*연립주택/s)
    expect(summary('').match(/예시동 1-1/g)).toHaveLength(1)
  })

  it('건물 용도에 지역지구 이름과 근거 법령을 표시하고 내부 코드는 감춘다', () => {
    const html = renderToStaticMarkup(
      <LandUseRegulationPanel
        data={[
          {
            ucode: 'UQA130',
            uname: '준주거지역',
            ucodeRefLawCd: 'test',
            ucodeRefLawNm: '예시 법률',
            acts: [
              {actNm: '건축', regNm: '가능', conditions: [], landUses: []},
            ],
          },
        ]}
      />,
    )
    expect(html).toContain('준주거지역')
    expect(html).toContain('예시 법률')
    expect(html).not.toContain('UQA130')
  })

  it('조건·예외사항은 카드 본문 크기로 표시하고 별표의 고정폭과 키보드 접근을 유지한다', () => {
    const html = renderToStaticMarkup(
      <LandUseRegulationPanel
        data={[
          {
            ucode: 'UQA122',
            uname: '제2종일반주거지역',
            ucodeRefLawCd: 'test',
            acts: [
              {
                actNm: '건축',
                regNm: '가능',
                conditions: [
                  '첫 번째 조건\n두 번째 조건',
                  '┌────┐\n│ 별표 │\n└────┘',
                ],
                landUses: [],
              },
            ],
          },
        ]}
      />,
    )
    expect(html).toContain('조건·예외사항')
    expect(html).toContain('첫 번째 조건\n두 번째 조건')
    expect(html).not.toContain('law-body')
    expect(html).toContain('law-table')
    expect(html).toMatch(/aria-label="법령 별표"[^>]*tabindex="0"/i)
  })

  it.each([
    [undefined, '1,000'],
    [null, ''],
    [0, '0'],
    [123.45, '123.45'],
  ] as const)(
    '대지면적 입력값 %s에 맞춰 대장값과 빈칸을 구분한다',
    (siteArea, text) => {
      const html = renderToStaticMarkup(
        <Form initialValues={{siteArea}}>
          <BuildingInfoFields registeredArea={1000} />
        </Form>,
      )
      const input = html.match(/<input[^>]*id="siteArea"[^>]*>/)?.[0]
      expect(input).toContain(`value="${text}"`)
    },
  )

  it('면적 라벨과 도움말을 건축계획 입력 순서대로 제공한다', () => {
    const html = renderToStaticMarkup(
      <Form>
        <BuildingInfoFields registeredArea={1000} />
      </Form>,
    )
    const fields = [
      'siteArea',
      'grossFloorArea',
      'buildingArea',
      'floorAreaForFar',
      'parkingFloorArea',
    ]
    const labels = [
      '대지면적',
      '연면적',
      '건축면적',
      '용적률 산정용 연면적',
      '주차장 면적',
    ]
    let previous = -1
    fields.forEach((name, i) => {
      const id = html.indexOf(`id="${name}"`)
      expect(id).toBeGreaterThan(previous)
      expect(html).toContain(`for="${name}"`)
      expect(html).toContain(`aria-label="${labels[i]} 도움말"`)
      previous = id
    })
    expect(html).toContain('존치 건물까지 합산하세요')
    expect(html).toContain('주차장 입력값은 자동 차감하지 않습니다')
  })

  it('공지 검토에 쓰는 지상 층수는 유지하고 일조 전용 입력은 제외한다', () => {
    const html = renderToStaticMarkup(
      <Form>
        <BuildingInfoFields registeredArea={null} />
      </Form>,
    )
    expect(html).toContain('지상 층수')
    expect(html).not.toContain('지하 층수')
    expect(html).not.toContain('건물 높이')
    expect(html).not.toContain('정북 경계')
  })
})
