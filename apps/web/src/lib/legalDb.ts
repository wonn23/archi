/** 법규 DB 검색과 신축 근거 탐색을 보여 줄지. api의 DB를 전환한 환경에서만 켠다(vite.config.ts). */
export const legalDbEnabled = import.meta.env.LEGAL_DB === true
