import axios from 'axios'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {getApi, postApi} from './api'

describe('조회 실패 안내', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('프록시 오류에 메시지가 없으면 한국어로 재시도 방법과 상태 코드를 알린다', async () => {
    vi.spyOn(axios, 'get').mockRejectedValueOnce({
      isAxiosError: true,
      response: {status: 502, data: 'Bad Gateway'},
    })
    await expect(getApi('/api/example')).rejects.toThrow(/다시 시도하세요.*502/)
  })

  it('서버가 안내한 검증 오류와 오류 코드는 그대로 전달한다', async () => {
    vi.spyOn(axios, 'post').mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 400,
        data: {
          message: ['주소를 입력하세요', '면적을 확인하세요'],
          error: 'ValidationError',
        },
      },
    })
    await expect(postApi('/api/example', {})).rejects.toMatchObject({
      message: '주소를 입력하세요, 면적을 확인하세요',
      code: 'ValidationError',
    })
  })
})
