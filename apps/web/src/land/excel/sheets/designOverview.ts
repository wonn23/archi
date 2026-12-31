import {reportTable, type ReportRow} from '@/land/excel/excelStyles'
import type {PreparedReport} from '@/land/excel/siteReport'
import type {Address} from '@archi/types'
import type {LandDetail} from '@/land/excel/siteReport'
import {characteristicZoneText} from '@/land/landFormat'
import {lines} from '@/land/excel/excelFormats'
export const designOverviewSheet = (
  address: Address,
  detail: LandDetail,
  report: PreparedReport,
) => {
  const {plan, registeredArea, data, metrics} = report
  const {
    landUseNm,
    siteArea,
    buildingArea,
    grossFloorArea,
    floorAreaForFar,
    groundFloors,
    parkingFloorArea,
  } = plan
  const {roadAddress, jibunAddress, pnu} = address
  const {plans, characteristic} = detail
  const now = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Seoul'}).format(
    new Date(),
  )
  const overview: ReportRow[] = [
    [
      '신축 설계 검토',
      now,
      '작성일 · 한국 시간',
      '내려받은 시점의 결과입니다. 계획 변경 후 ARCHI에서 다시 출력하세요.',
    ],
    ['사업명 (직접 작성)', '', '검토자 (직접 작성)', ''],
    ['지하 층수 (직접 작성)', '', '건물 높이 (m, 직접 작성)', ''],
    ['지번주소', jibunAddress || '확인 필요', '도로명주소', roadAddress],
    ['필지고유번호', pnu ?? '확인 필요', '건물 용도', landUseNm || '미입력'],
    [
      '용도지역',
      characteristicZoneText(characteristic) || '확인 필요',
      '토지특성 기준',
      '세부 지정과 저촉 여부는 토지이용계획 시트에서 확인하세요.',
    ],
    [
      '지역·지구 등',
      lines(
        ...plans.map(({prposAreaDstrcCodeNm, cnflcAtNm}) =>
          [prposAreaDstrcCodeNm, cnflcAtNm].filter(Boolean).join(' · '),
        ),
      ),
      '자료 기준일',
      lines(...plans.map((p) => p.lastUpdtDt)) || '확인 필요',
    ],
    [
      '대장 면적 (㎡)',
      registeredArea ?? '확인 필요',
      '산정 대지면적 (㎡)',
      siteArea ?? data?.siteAreaSqm ?? registeredArea ?? '확인 필요',
    ],
    [
      '건축면적 (㎡)',
      buildingArea ?? '미입력',
      '지상 층수',
      groundFloors ?? '미입력',
    ],
    [
      '전체 연면적 (㎡)',
      grossFloorArea ?? '미입력',
      '용적률 산정용 (㎡)',
      floorAreaForFar ?? '미입력',
    ],
    [
      '주차장 면적 (㎡)',
      parkingFloorArea ?? '미입력',
      '면적 확인',
      '법정 제외 면적을 확인하세요. 주차장 입력값은 용적률 산정용 연면적에서 자동 차감되지 않습니다.',
    ],
    [
      '상한 기준일',
      data?.referenceDate ?? '확인 필요',
      '산정 면적 출처',
      data?.siteAreaSource ?? '확인 필요',
    ],
  ]
  for (const {
    title,
    summary,
    verification,
    zoneRates,
    planRateText: planRate,
    status,
  } of metrics) {
    overview.push([
      title,
      lines(summary, verification),
      zoneRates ? '지역별 참고 상한' : '계획 비율',
      lines(zoneRates ? '법규 검토에서 부분별 확인' : planRate, status),
    ])
  }
  overview.push([
    '검토 안내',
    '법규 검토 → 근거 조문',
    '파란 칸은 검토자 작성',
    '해당은 적용 대상이라는 뜻입니다. 상한 비교만으로 인허가 여부를 확정할 수 없습니다.',
  ])
  return reportTable(
    '설계개요',
    [24, 38, 25, 45],
    ['ARCHI  /  신축', '대지와 계획', '검토 기준', '계획값 · 확인 사항'],
    overview,
  )
}
