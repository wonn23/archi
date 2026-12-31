import {describe, expect, it} from 'vitest'
import {toVisitorAddress} from './visitor-address'

describe('toVisitorAddress', () => {
  it('Vercel을 거치면 Vercel이 아니라 질문한 사람의 IP를 쓴다', () => {
    const headers = {
      'x-vercel-forwarded-for': '1.1.1.1',
      'x-real-ip': '2.2.2.2',
    }
    expect(toVisitorAddress({headers, ip: '127.0.0.1'})).toBe('1.1.1.1')
  })

  it('api를 바로 부르면 nginx가 본 IP를, 프록시가 없으면 접속한 IP를 쓴다', () => {
    const headers = {'x-real-ip': '2.2.2.2'}
    expect(toVisitorAddress({headers, ip: '127.0.0.1'})).toBe('2.2.2.2')
    expect(toVisitorAddress({headers: {}, ip: '127.0.0.1'})).toBe('127.0.0.1')
  })
})
