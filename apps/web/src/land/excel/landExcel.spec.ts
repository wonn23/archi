import writeExcelFile from 'write-excel-file/universal-single-thread'
import type {Address, RegulationLimits} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {landSheets} from './landExcel'
import {reportBlocker, type LandDetail, type SiteReport} from './siteReport'

const address = {
  pnu: '1111111111100010001',
  jibunAddress: '예시동 1-1',
  roadAddress: '예시로 1',
} as Address
const detail = {
  characteristic: {pnu: address.pnu, prposArea1Nm: '예시지역'},
  plans: [],
  laws: [],
  regulations: [],
} as unknown as LandDetail
const snapshot = () =>
  ({
    ready: true,
    errors: {},
    registeredArea: 500,
    plan: {landUseNm: '업무시설', parkingFloorArea: 0},
    reviews: {
      height: {isError: true},
      buildingUse: {isError: true, data: {headline: '이전 결과'}},
      parking: {},
      openSpace: {},
      setback: {},
    },
    limits: {isError: true},
  }) as unknown as SiteReport
const sheets = (report: SiteReport) =>
  landSheets(address, report.plan.landUseNm, detail, report)
describe('설계 검토 자료 출력', () => {
  it('용도가 없으면 행위제한정보 시트에 필요한 입력을 안내한다', () => {
    const report = snapshot()
    report.plan.landUseNm = ''
    const result = sheets(report)
    expect(JSON.stringify(result[6])).toContain('건물 용도를 선택한 후')
    expect(JSON.stringify(result[0])).toContain('미입력')
  })
  it('근거가 없는 경우에도 검토표 필터가 포함된 XLSX를 생성한다', async () => {
    const result = sheets(snapshot())
    expect(result[1].autoFilter).toMatchObject({
      from: {row: 1, column: 1},
      to: {row: 8, column: 5},
    })
    const binary = await writeExcelFile(result).toArrayBuffer()
    expect([...new Uint8Array(binary, 0, 2)]).toEqual([80, 75])
  })
  it('원자료 앞에 세 시트를 두고 이전 응답과 미입력, 0을 구별한다', () => {
    const result = sheets(snapshot())
    expect(result.map((s) => s.sheet)).toEqual([
      '설계개요',
      '법규 검토',
      '근거 조문',
      '토지특성',
      '토지이용계획',
      '법령정보',
      '행위제한정보',
    ])
    const text = JSON.stringify(result)
    expect(text).not.toContain('이전 결과')
    expect(text).toContain('조회 실패')
    expect(text).toContain('입력 필요')
    expect(text).toContain('미입력')
    expect(text).toContain('"value":0')
  })
  it('입력 전환 중이거나 임시 조회 결과만 있으면 파일 생성을 막는다', () => {
    const report = snapshot()
    expect(reportBlocker({...report, ready: false})).toBeTruthy()
    expect(
      reportBlocker({...report, errors: {siteArea: '면적 오류'}}),
    ).toContain('면적 오류')
    expect(() =>
      sheets({
        ...report,
        limits: {
          ...report.limits,
          isPlaceholderData: true,
        } as SiteReport['limits'],
      }),
    ).toThrow()
  })
  it('각각 적용하는 지역의 상한 합계를 쓰지 않고 추정 면적과 원문 확인 상태를 보존한다', () => {
    const report = snapshot()
    const data: RegulationLimits = {
      pnu: address.pnu!,
      address: null,
      referenceDate: '2026-12-31',
      siteAreaSqm: '1000',
      siteAreaSource: '토지대장',
      siteReasons: [],
      engineVersion: 'test',
      slivers: [],
      usesDraftRules: true,
      status: 'NEEDS_REVIEW',
      metrics: [
        {
          metric: '건폐율',
          status: 'NEEDS_REVIEW',
          limitPercent: null,
          maxAreaSqm: null,
          zones: [],
        },
      ],
      mixedZoning: {
        status: 'NEEDS_REVIEW',
        reasons: ['경계 확인'],
        basis: [],
        smallestPart: null,
        parts: ['가 지역', '나 지역'].map((zoningDistrictName, i) => ({
          zoningDistrictName,
          geometryAreaSqm: '500',
          ratioPercent: '50',
          areaSqm: '500',
          limits: [
            {
              metric: '건폐율',
              limitPercent: i ? '60' : '70',
              isReferenceOnly: true,
            },
          ],
        })),
        areaLimits: [{metric: '건폐율', totalSqm: '650', parts: []}],
        parcelGeometryAreaSqm: '1000',
        unassignedPercent: '0',
        overlapPercent: '0',
        siteAreaSqm: '1000',
        registerAreaSqm: '1000',
        areaDiffPercent: '0',
      },
    }
    const text = JSON.stringify(
      sheets({
        ...report,
        limits: {isSuccess: true, data} as SiteReport['limits'],
      }),
    )
    expect(text).toContain('원문 확인 전')
    expect(text).toContain('가 지역 · 70%')
    expect(text).toContain('나 지역 · 60%')
    expect(text).toContain('추정 대지면적 500㎡')
    expect(text).not.toContain('650㎡')
  })
})
