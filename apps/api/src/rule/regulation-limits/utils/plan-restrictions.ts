import type {RegulationLimitMetric} from '@archi/types'
import type {SiteContext} from './site-context'
import type {RegulationLimitRuleData} from './rules'

/** 접합은 제외한다. 확인할 자료가 없을 때와 조건 판단만 남은 경우를 분리한다. */
export const planRestrictions = (
  site: SiteContext,
  metric: RegulationLimitMetric,
  rules: RegulationLimitRuleData[],
) => {
  const {
    plans = [],
    zoningDistricts,
    inGrowthManagementPlanArea,
    address,
  } = site
  const names = plans
    .filter(({cnflcAt}) => cnflcAt !== '3')
    .map(({prposAreaDstrcCodeNm}) => prposAreaDstrcCodeNm.replace(/\s/g, ''))
  const has = (pattern: RegExp) => names.some((name) => pattern.test(name))
  const zone = (pattern: RegExp) =>
    zoningDistricts.some((name) => pattern.test(name))
  const coverage = metric === '건폐율'
  const outside = zone(/관리지역|농림지역|자연환경보전지역/)
  const check: string[] = []
  const manual: string[] = []
  const notes: string[] = []
  if (
    coverage &&
    rules.some(
      ({jurisdiction, sourceText}) =>
        jurisdiction === '경상북도 영천시' &&
        sourceText.includes('20퍼센트 이하의 범위에서 성장관리계획에 따른다'),
    )
  ) {
    check.push(
      '영천시 제56조의 기본 건폐율도 성장관리계획에 따르므로 계획 적용 여부와 정한 비율을 확인하세요.',
    )
  }
  if (address?.startsWith('울산광역시')) {
    if (has(/시장정비사업구역/))
      manual.push(
        '울산광역시 별표 24의 시장정비사업구역 별도 기준을 확인하세요.',
      )
    if (!coverage && has(/정비구역/))
      check.push('울산광역시 별표 24 제4호에 따라 정비기본계획을 확인하세요.')
    if (!coverage && zone(/제3종일반주거지역|준주거지역|준공업지역/))
      manual.push(
        '울산광역시 별표 24 제3호 가~다목의 공동주택·복합건축물 용적률을 확인하세요.',
      )
    if (!coverage && zone(/중심상업지역|일반상업지역|근린상업지역/))
      manual.push(
        '울산광역시 별표 24 제3호 아·자목의 주거복합건축물 용적률을 확인하세요.',
      )
  }
  if (coverage && has(/취락지구/))
    manual.push(
      '취락지구 건폐율 별도 기준과 집단취락지구의 개발제한구역 관련 법령을 확인하세요(법 제77조제3항).',
    )
  if (
    coverage &&
    has(/방화지구/) &&
    zone(/준주거지역|일반상업지역|근린상업지역|공업지역/)
  )
    manual.push(
      '방화지구 주요구조부·외벽 내화구조와 조례 요건을 확인하세요(영 제84조제6항제1호).',
    )
  if (
    has(/방재지구/) &&
    (coverage
      ? outside || zone(/녹지지역/)
      : zone(/주거지역|상업지역|공업지역/))
  )
    manual.push(
      `방재지구 재해저감대책에 맞는 재해예방시설과 조례 요건을 확인하세요(영 ${coverage ? '제84조제6항제2호' : '제85조제5항'}).`,
    )
  if (!zoningDistricts.length && has(/산업단지|농공단지|개발진흥지구/))
    check.push('세분 용도지역과 단지·지구 유형을 결정도서에서 확인하세요.')
  if (coverage && has(/산업단지/) && zone(/공업지역/)) {
    if (has(/(?:국가|일반|도시첨단|준)산업단지/))
      manual.push(
        '공업지역 내 산업단지의 건폐율 별도 기준을 확인하세요(법 제77조제3항제6호).',
      )
    else check.push('산업단지 유형과 지정 경계를 결정도서에서 확인하세요.')
  }
  if (has(/농공단지/) && (coverage || outside))
    manual.push(
      coverage
        ? '농공단지 건폐율 별도 기준을 확인하세요(영 제84조제4항).'
        : '도시지역 밖 농공단지의 용적률 기준을 확인하세요(영 제85조제6항제4호).',
    )
  if (has(/개발진흥지구/) && (outside || (coverage && zone(/자연녹지지역/))))
    manual.push(
      coverage
        ? '개발진흥지구의 위치와 계획관리지역 산업·유통개발진흥지구 단서를 확인하세요(영 제84조제4항제2호).'
        : '도시지역 밖 개발진흥지구의 용적률 기준을 확인하세요(영 제85조제6항).',
    )
  if (has(/수산자원보호구역/))
    manual.push('수산자원보호구역의 별도 기준을 확인하세요(법 제77조·제78조).')
  const naturalPark = has(
    /^(자연공원|국립공원|도립공원|군립공원|공원구역|공원보호구역)/,
  )
  if (naturalPark)
    manual.push(
      '자연공원·공원보호구역의 별도 기준을 확인하세요(법 제77조·제78조).',
    )
  if (inGrowthManagementPlanArea) {
    const possible =
      zone(/계획관리지역/) ||
      (coverage && zone(/생산관리지역|농림지역|녹지지역/))
    check.push(
      possible
        ? `성장관리계획과 조례의 ${metric} 대상 지역·완화 요건을 확인하세요(법 제75조의3·제75조의4).`
        : `성장관리계획의 ${metric} 별도 제한을 확인하세요(법 제75조의4).`,
    )
  }
  for (const {provisos, sourceArticle} of rules) {
    for (const {condition, kind} of provisos ?? []) {
      const applies =
        names.some(
          (name) =>
            name &&
            condition.includes(name) &&
            /지구|구역|유원지|공원/.test(name),
        ) ||
        (/방화지구|제84조제6항제1호/.test(condition) && has(/방화지구/)) ||
        (condition === '취락지구' && has(/취락지구/)) ||
        (condition === '개발진흥지구' && has(/개발진흥지구/)) ||
        (condition.includes('유원지') && has(/유원지/)) ||
        (condition.includes('시장정비사업구역') && has(/시장정비사업구역/)) ||
        (/지구단위계획/.test(condition) && has(/지구단위계획/)) ||
        (/자연공원|공원보호/.test(condition) && naturalPark)
      if (applies)
        manual.push(
          `${sourceArticle}의 ${condition} ${kind} 단서를 확인하세요.`,
        )
    }
  }
  if (address?.startsWith('서울특별시')) {
    if (has(/학교이적지/))
      check.push(
        `서울특별시 도시계획 조례 ${coverage ? '제45조제2항' : '제49조제3항'} 학교이적지 예외를 확인하세요.`,
      )
    else
      notes.push(
        '서울특별시 도시계획 조례 제45조제2항·제49조제3항의 학교이적지 예외를 확인하세요.',
      )
    if (!coverage && zone(/제[23]종일반주거지역/))
      notes.push(
        '서울특별시 도시계획 조례 제51조제2항제9호 및 개정 부칙 제2조는 사업 유형, 허가·신고 또는 사업시행계획인가 신청일(2028-05-18까지)과 세부 운영기준을 확인하세요.',
      )
    if (!coverage && zone(/준공업지역|상업지역/))
      notes.push(
        '주거복합·준공업지역 등은 서울특별시 도시계획 조례 제50조의 강화 조건을 확인하세요.',
      )
  }
  return {check, manual, notes}
}
