import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 김제시 건축 조례 제33조. 2026-12-24 법제처 원문(2026-12-16 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 김제시',
  itemKey: '제33조',
  sourceTitle: '김제시 건축 조례',
  sourceArticle: '제33조제1항부터 제4항까지',
  officialId: '2196261',
  promulgationNo: '1881',
  effectiveFrom: '2026-12-16',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196261',
  targets: [
    {
      uses: ['의료시설', '운동시설', '관광 휴게시설', '장례식장'],
      excludedUses: [],
      minFloorAreaSqm: '5000',
      note: null,
    },
    {
      uses: [],
      excludedUses: ['공동주택'],
      minFloorAreaSqm: '5000',
      note: null,
      condition: {
        label: '16층 이상인 건축물',
        minFloors: 16,
      },
    },
  ],
  areaBase: '연면적합계',
  ratio: {
    kind: '면적구간',
    bands: [
      {
        fromSqm: '0',
        percent: '5',
      },
      {
        fromSqm: '10000',
        percent: '7',
      },
      {
        fromSqm: '20000',
        percent: '9',
      },
    ],
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '④ 영 제27조의2제4항에 따라 제1항 및 제2항에 따른 공개공지 또는 공개공간을 설치하는 경우 법 제56조 및 법 제60조를 완화 적용하는 범위는 다음 각 호를 말한다.\n1. 해당 지역에 적용되는 용적률의 1.2배\n2. 해당 건축물에 적용되는 높이기준의 1.2배',
  },
  landscapingIncluded: '규정없음',
  notes: ['건축선 후퇴부분의 면적은 공개공지등 면적에 넣지 않음'],
  sourceText:
    '제33조(공개공지 등의 확보)\n① 영 제27조의2제1항제2호에 따라 공개공지 또는 공개공간을 확보하여야 하는 대상건축물은 다음 각 호와 같다.\n1. 의료시설, 운동시설, 관광휴게시설, 장례식장으로서 해당 용도로 쓰이는 연면적의 합계가 5천제곱미터 이상인 건축물. 다만, 둘 이상의 용도가 복합된 경우는 연면적의 합계로 한다.\n2. 16층 이상인 건축물(「주택법」제15조에 따른 공동주택은 제외한다)\n② 영 제27조의2제2항에 따라 공개공지 또는 공개공간의 면적은 다음 각 호의 비율 이상으로 확보하여야 하며, 경관지구에 지정한 건축선 후퇴부분의 면적은 공개공지의 면적에 포함하지 아니한다.\n1. 연면적의 합계가 1만제곱미터 미만: 대지면적의 5퍼센트\n2. 연면적의 합계가 1만제곱미터 이상 2만제곱미터 미만: 대지면적의 7퍼센트\n3. 연면적의 합계가 2만제곱미터 이상: 대지면적의 9퍼센트\n③ 영 제27조의2제3항에 따라 공개공지에는 다음 각 호에서 정하는 시설을 하여야 한다.\n1. 조경ㆍ벤치ㆍ파고라ㆍ시계탑ㆍ분수 등 다중의 이용에 편리한 시설을 설치하여야 한다.\n2. 조도 50룩스 이상의 조명시설을 할 것\n④ 영 제27조의2제4항에 따라 제1항 및 제2항에 따른 공개공지 또는 공개공간을 설치하는 경우 법 제56조 및 법 제60조를 완화 적용하는 범위는 다음 각 호를 말한다.\n1. 해당 지역에 적용되는 용적률의 1.2배\n2. 해당 건축물에 적용되는 높이기준의 1.2배\n⑤ 영 제27조의2제6항에 따라 공개공지 등에는 연간 60일 이내의 기간 동안 주민들을 위한 문화행사를 열거나 판촉활동 등에 필요한 공간으로 사용할 수 있다.',
})
