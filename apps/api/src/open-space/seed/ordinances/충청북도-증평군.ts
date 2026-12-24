import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 증평군 건축 조례 제36조. 2026-12-24 법제처 원문(2026-05-08 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '충청북도 증평군',
  itemKey: '제36조',
  sourceTitle: '증평군 건축 조례',
  sourceArticle: '제36조제1항부터 제3항까지',
  officialId: '2152453',
  promulgationNo: '1267',
  effectiveFrom: '2026-05-08',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2152453',
  targets: [
    {
      uses: ['위락시설', '관광 휴게시설'],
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
    kind: '단일',
    percent: '5',
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '③ 영 제27조의2제4항에 따라 공개공지 등을 설치하는 경우로서 법 제56조 및 법 제60조를 완화하여 적용받는 건축기준은 영 제27조의2제4항제1호부터 제2호까지를 준용한다.',
  },
  landscapingIncluded: '규정없음',
  notes: ['완화는 건축법 시행령 제27조의2제4항을 준용함'],
  sourceText:
    '제36조(공개 공지 등의 확보)\n① 영 제27조의2제1항 및 제2항에 따라 연면적의 합계가 5천제곱미터 이상인 건축물의 공개 공지 또는 공개 공간(이하 “공개공지 등”이라 한다)을 확보하여야 하는 건축물의 용도 및 면적은 다음 각 호와 같다.\n1. 문화 및 집회시설 : 대지면적의 100분의 5 이상\n2. 종교시설 : 대지면적의 100분의 5 이상\n3. 판매시설(「농산물유통 및 가격안정에 관한 법률」 제2조에 따른 농수산물유통시설은 제외한다) : 대지면적의 100분의 5 이상\n4. 운수시설(여객용 시설만 해당된다) : 대지면적의 100분의 5 이상\n5. 업무시설 : 대지면적의 100분의 5 이상\n6. 숙박시설 : 대지면적의 100분의 5 이상\n7. 위락시설 : 대지면적의 100분의 5 이상\n8. 관광휴게시설 : 대지면적의 100분의 5 이상\n9. 16층 이상인 건축물(공동주택은 제외한다) : 대지면적의 100분의 5 이상\n② 영 제27조의2제3항에 따라 공개공지 등에는 조경, 조명시설, 벤치, 식수대, 파고라, 조형물, 미술장식품 등 주변 환경과 조화되고, 다중의 이용에 편리한 시설을 설치하여야 한다.〈개정 2016. 4. 6〉\n③ 영 제27조의2제4항에 따라 공개공지 등을 설치하는 경우로서 법 제56조 및 법 제60조를 완화하여 적용받는 건축기준은 영 제27조의2제4항제1호부터 제2호까지를 준용한다.\n④ 영 제27조의2제6항에 따라 공개공지 등에는 연간 60일 이내의 기간 동안 주민들을 위한 문화행사를 열거나 판촉활동을 할 수 있다. 다만, 울타리를 설치하는 등 공중이 해당 공개공지 등을 이용하는 데 지장을 주는 행위를 하여서는 아니 된다.',
})
