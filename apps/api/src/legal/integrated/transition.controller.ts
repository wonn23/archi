import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {
  BadRequestException,
  Controller,
  Get,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common'
import {IsIn, Matches} from 'class-validator'

class Selection {
  @Matches(/^\d{7}$/) jurisdiction: string
  @Matches(/\S/) topic = '건폐율'
  @IsIn(['internal', 'search', 'related', 'comparison']) feature = 'search'
  @IsIn(['initial', 'active', 'partial', 'revised', 'restored', 'live']) phase =
    'live'
}

// 전환 화면 전용 훈련 자료이며 실제 운영 상태를 조회하지 않는다.
type Snapshot = Selection & {
  version: string
  supported: boolean
  route: string
  asOf: string | null
  legacyAsOf: string | null
  generationId: number | null
  collector: string
  pending: number
  holds: number
  stale: boolean
  automaticComparison: false
  comparison: null
  reason: string
  directUrl: string
  evidence: {
    title: string
    path: string
    serial: string
    fragmentId: number | null
  }[]
}
export const replay = (data: Buffer, selection: Selection): Snapshot => {
  if (
    createHash('sha256').update(data).digest('hex') !==
    '915fcbdf2ff59fa61caeb652802913c2a24f8ea8b8d44a7c019e6e8246faefe4'
  )
    throw new ServiceUnavailableException('개발 훈련 자료를 확인하세요.')
  const {jurisdiction, topic, feature, phase} = selection
  if (!['5670000', '5250000'].includes(jurisdiction) || topic !== '건폐율')
    return {
      jurisdiction,
      topic,
      feature,
      phase,
      version: 'S6-A-v2',
      supported: false,
      route: '보류',
      asOf: null,
      legacyAsOf: null,
      generationId: null,
      collector: '정지',
      pending: 0,
      holds: 0,
      stale: false,
      automaticComparison: false,
      comparison: null,
      reason:
        '창원·울진의 건폐율 근거만 지원합니다. 국가법령정보센터에서 해당 관할의 조례를 직접 확인하세요.',
      directUrl: 'https://www.law.go.kr/',
      evidence: [],
    }
  const rows: Snapshot[] = JSON.parse(data.toString())
  const hit = rows.find(
    (row) =>
      row.jurisdiction === jurisdiction &&
      row.topic === topic &&
      row.feature === feature &&
      row.phase === phase,
  )
  if (!hit) throw new BadRequestException('개발 자료와 요청 조건을 확인하세요.')
  return hit
}
@Controller('legal')
export class TransitionController {
  @Get('transition')
  async get(@Query() selection: Selection): Promise<Snapshot> {
    const data = await readFile(
      join(
        homedir(),
        'Library/Application Support/ARCHI/legal-dev/training.json',
      ),
    ).catch(() => {
      throw new ServiceUnavailableException('개발 훈련 자료를 확인하세요.')
    })
    return replay(data, selection)
  }
}
