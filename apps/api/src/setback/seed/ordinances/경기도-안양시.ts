import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 제1호다목의 괄호를 읽은 방법. 용도와 5,000㎡·16층은 건축법 시행령 제2조제17호의 다중이용 건축물 정의다. */
const PUBLIC_BUILDING_NOTE =
  '별표의 "3미터 이상 (4미터 이상)"은 사용자 확인에 따라 다중이용 건축물 3m, 해당 용도 바닥면적 1만㎡ 이상 4m로 적용합니다.'

/** 안양시 건축 조례 제32조, 별표 3. 2026-12-25 법제처 원문(2024-12-31 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 안양시',
  sourceTitle: '안양시 건축 조례',
  sourceArticle: '제32조, 별표 3',
  officialId: '2005099',
  promulgationNo: '3717',
  effectiveFrom: '2024-12-31',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2005099',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장, 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장, 창고를 제외한다)\n준공업지역\n그 밖의 지역',
      criteriaText: '1.5미터 이상\n3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장', '창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외),문화 및 집회시설(전시장 및 동ㆍ식물원 제외) 및 종교시설\n모든 지역',
      criteriaText: '3미터이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 다중이용 건축물(해당 용도로 사용되는 바닥면적의 합계가 1만제곱미터 이상 건축물)\n모든 지역',
      criteriaText: '3미터 이상\n(4미터 이상)',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          conditions: [floorsFrom(16)],
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '10000',
          distanceM: '4',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '10000',
          distanceM: '4',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '10000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '4',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          minFloorAreaSqm: '10000',
          conditions: [floorsFrom(16)],
          distanceM: '4',
          notes: [PUBLIC_BUILDING_NOTE],
        },
      ],
    },
    {
      key: '제1호라목 1번째',
      boundary: '건축선',
      facilityText:
        '라. 공동주택\n아파트\n(폭 12미터 이상 도로에 접한 부분 또는 대지내 총 세대수 30세대 미만 아파트)\n모든 지역',
      criteriaText: '5미터 이상\n(3미터 이상)',
      rules: [
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            excludes(
              '기타',
              '너비 12m 이상 도로에 접한 부분 또는 총 30세대 미만',
            ),
          ],
          distanceM: '5',
        },
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            applies(
              '기타',
              '너비 12m 이상 도로에 접한 부분 또는 총 30세대 미만',
            ),
          ],
          distanceM: '3',
        },
        {
          uses: ['아파트'],
          zones: COMMERCIAL_ZONES,
          conditions: [
            excludes('기타', '주상복합 아파트'),
            excludes(
              '기타',
              '너비 12m 이상 도로에 접한 부분 또는 총 30세대 미만',
            ),
          ],
          distanceM: '5',
        },
        {
          uses: ['아파트'],
          zones: COMMERCIAL_ZONES,
          conditions: [
            excludes('기타', '주상복합 아파트'),
            applies(
              '기타',
              '너비 12m 이상 도로에 접한 부분 또는 총 30세대 미만',
            ),
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목 2번째',
      boundary: '건축선',
      facilityText: '라. 공동주택\n연립\n모든 지역',
      criteriaText: '2미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호라목 3번째',
      boundary: '건축선',
      facilityText: '라. 공동주택\n다세대주택\n모든 지역',
      criteriaText: '1미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제1호라목 4번째',
      boundary: '건축선',
      facilityText: '라. 공동주택\n주상복합아파트\n상업지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['아파트'],
          zones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '주상복합 아파트')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText:
        '마. 그 밖의\n건축물\n건축물의 바닥면적의 합계가\n2,000제곱미터 이상인 건축물\n모든 지역',
      criteriaText: '1.5미터 이상',
      rules: [{minFloorAreaSqm: '2000', isFallback: true, distanceM: '1.5'}],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마. 그 밖의\n건축물\n그 밖의 모든 건축물\n모든 지역',
      criteriaText: '1미터 이상',
      rules: [{isFallback: true, distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText:
        '가. 전용주거지역에 건축하는 건축물(공동주택 을 제외한다)\n전용주거지역',
      criteriaText: '1미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n준공업지역\n그 밖의 지역',
      criteriaText: '1미터 이상\n2미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '2',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다),문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설.\n모든 지역',
      criteriaText: '2미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n모든 지역',
      criteriaText: '3미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '3',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n아파트\n연립\n다세대주택\n모든 지역',
      criteriaText:
        '5미터 이상\n(다만, 15층 이하는\n3미터 이상)\n2미터 이상\n1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [floorsFrom(16)],
          distanceM: '5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [{...floorsFrom(16), effect: '맞으면제외'}],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖의\n건축물\n건축물의 바닥면적의 합계가\n2,000 제곱미터 이상인 건축물\n모든 지역',
      criteriaText: '1미터 이상',
      rules: [{minFloorAreaSqm: '2000', isFallback: true, distanceM: '1'}],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖의\n건축물\n건축물의 바닥면적의 합계가 2,000 제곱미터 미만인 건축물\n모든 지역',
      criteriaText: '0.5미터 이상',
      rules: [{maxFloorAreaSqm: '2000', isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제32조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n[별표 3] <개정 2019. 7. 29.>\n대지의 공지 기준(제32조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n지역구분\n띄어야\n하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장, 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장, 창고를 제외한다)\n준공업지역\n그 밖의 지역\n1.5미터 이상\n3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외),문화 및 집회시설(전시장 및 동ㆍ식물원 제외) 및 종교시설\n모든 지역\n3미터이상\n다. 다중이용 건축물(해당 용도로 사용되는 바닥면적의 합계가 1만제곱미터 이상 건축물)\n모든 지역\n3미터 이상\n(4미터 이상)\n라. 공동주택\n아파트\n(폭 12미터 이상 도로에 접한 부분 또는 대지내 총 세대수 30세대 미만 아파트)\n모든 지역\n5미터 이상\n(3미터 이상)\n연립\n2미터 이상\n다세대주택\n1미터 이상\n주상복합아파트\n상업지역\n3미터 이상\n마. 그 밖의\n건축물\n건축물의 바닥면적의 합계가\n2,000제곱미터 이상인 건축물\n모든 지역\n1.5미터 이상\n그 밖의 모든 건축물\n모든 지역\n1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n지역구분\n띄어야\n하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택 을 제외한다)\n전용주거지역\n1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n준공업지역\n그 밖의 지역\n1미터 이상\n2미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다),문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설.\n모든 지역\n2미터 이상\n라. 다중이 이용하는 건축물(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n모든 지역\n3미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n아파트\n연립\n다세대주택\n모든 지역\n5미터 이상\n(다만, 15층 이하는\n3미터 이상)\n2미터 이상\n1미터 이상\n바. 그 밖의\n건축물\n건축물의 바닥면적의 합계가\n2,000 제곱미터 이상인 건축물\n모든 지역\n1미터 이상\n건축물의 바닥면적의 합계가 2,000 제곱미터 미만인 건축물\n모든 지역\n0.5미터 이상',
})
