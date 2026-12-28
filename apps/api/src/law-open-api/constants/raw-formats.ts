/** 법제처 원본 응답의 출력 형식(법제처 type) */
export const RAW_FORMATS = ['JSON', 'XML'] as const

export type RawFormat = (typeof RAW_FORMATS)[number]
