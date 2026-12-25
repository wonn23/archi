import {ValidationPipe} from '@nestjs/common'
import {describe, expect, it} from 'vitest'
import {RegulationLimitsQueryDto} from '@/regulation-limits/dto/regulation-limits-query.dto'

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
