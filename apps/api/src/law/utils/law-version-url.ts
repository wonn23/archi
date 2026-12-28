import {
  administrativeRuleSourceUrl,
  lawSourceUrl,
  ordinanceSourceUrl,
} from '@/common/utils/law-source-url'
import type {LawVersion} from '@/law/entities/law-version.entity'
import type {LawKind} from '@/law/entities/law.entity'

type VersionKey = Pick<LawVersion, 'serialNo' | 'effectiveDate'>

const SOURCE_URLS: Record<LawKind, (version: VersionKey) => string> = {
  법령: ({serialNo, effectiveDate}) =>
    lawSourceUrl(serialNo, effectiveDate.replaceAll('-', '')),
  자치법규: ({serialNo}) => ordinanceSourceUrl(serialNo),
  행정규칙: ({serialNo}) => administrativeRuleSourceUrl(serialNo),
}

/** 그 시행본의 법제처 원문 주소 */
export const lawVersionUrl = (kind: LawKind, version: VersionKey): string =>
  SOURCE_URLS[kind](version)
