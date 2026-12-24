import {lawSourceUrl, ordinanceSourceUrl} from '@/common/utils/law-source-url'
import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'

/** 화면에 보여 줄 법제처 원문 페이지 주소. 저장된 sourceUrl은 인증키가 있어야 열리는 주소라 쓰지 않는다 */
export const documentSourceUrl = (
  document: Pick<LegalDocument, 'kind' | 'serialNo' | 'effectiveDate'>,
): string => {
  const {kind, serialNo, effectiveDate} = document
  return kind === '법령'
    ? lawSourceUrl(serialNo, effectiveDate.replaceAll('-', ''))
    : ordinanceSourceUrl(serialNo)
}
