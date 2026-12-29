import {ValidationPipe} from '@nestjs/common'
import {describe, expect, it} from 'vitest'
import {RegulationLimitsQueryDto} from '@/rule/regulation-limits/dto/regulation-limits-query.dto'

const pipe = new ValidationPipe({transform: true, whitelist: true})
const parse = (fields: Record<string, string | undefined>) =>
  pipe.transform(
    {pnu: '4715010500102980003', ...fields},
    {type: 'query', metatype: RegulationLimitsQueryDto},
  )
describe('계획 면적 검증', () => {
  it('공란과 0을 구분하고 단독 입력을 허용한다', async () => {
    const values = await parse({
      siteArea: '',
      buildingArea: '0',
      grossFloorArea: '',
      floorAreaForFar: '1800.0001',
    })
    expect(values).toMatchObject({
      buildingArea: '0',
      floorAreaForFar: '1800.0001',
    })
    expect(values.siteArea).toBeUndefined()
    expect(values.grossFloorArea).toBeUndefined()
  })
  it('지역별 계획은 중복 이름·음수·전체 연면적 초과를 거절한다', async () => {
    const row = {name: '준주거지역', buildingArea: '0', floorAreaForFar: '100'}
    await expect(
      parse({zonePlans: JSON.stringify([row])}),
    ).resolves.toBeDefined()
    for (const rows of [
      [row, row],
      [{...row, buildingArea: '-1'}],
      [row, {...row, name: '일반상업지역'}],
      {},
    ])
      await expect(
        parse({zonePlans: JSON.stringify(rows), grossFloorArea: '150'}),
      ).rejects.toThrow()
  })
  it.each([
    {siteArea: '0'},
    {buildingArea: '-1'},
    {floorAreaForFar: '0.00001'},
    {grossFloorArea: '1e4'},
    {grossFloorArea: '1900', floorAreaForFar: '2000'},
  ])('잘못된 값 %o에 한국어 오류를 반환한다', async (fields) => {
    await expect(parse(fields)).rejects.toMatchObject({
      response: {statusCode: 400, message: [expect.stringMatching(/[가-힣]/)]},
    })
  })
})
