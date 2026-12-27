import {afterEach, expect, it, vi} from 'vitest'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

it('새로고침 후 숫자 0, 빈 면적, 검토 보기와 펼침 위치를 복원한다', async () => {
  const store = new Map<string, string>()
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  })
  const {startReview, useReviewSession} = await import('./reviewSession')
  startReview({
    id: '1',
    roadAddress: '시험길',
    jibunAddress: '',
    pnu: null,
    buildingName: '',
    zipCode: '',
  })
  useReviewSession.setState({
    zoneInputs: {준주거지역: {buildingArea: '0', floorAreaForFar: '125.5'}},
    plan: {landUseNm: '업무시설', siteArea: null, parkingFloorArea: 0},
    expanded: ['plans'],
    view: '원자료',
    scroll: 200,
  })
  vi.resetModules()
  const restored = await import('./reviewSession')
  expect(restored.useReviewSession.getState()).toEqual(
    useReviewSession.getState(),
  )
  restored.resetReview()
  expect(restored.useReviewSession.getState().zoneInputs).toEqual({})
})

it('잘못된 저장 자료는 무시한다', async () => {
  vi.stubGlobal('sessionStorage', {getItem: () => '{"address":{}}'})
  const {useReviewSession} = await import('./reviewSession')
  expect(useReviewSession.getState().address).toBeNull()
})
