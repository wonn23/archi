import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import ArchiAlert from './ArchiAlert'

describe('ArchiAlert', () => {
  it.each([
    ['info', 'note', 'file-text'],
    ['warning', 'note', 'exclamation-circle'],
    ['error', 'alert', 'close-circle'],
    ['success', 'status', 'check-circle'],
  ] as const)(
    '%s 알림의 읽기 방식과 제목 아이콘을 구분한다',
    (type, role, icon) => {
      const html = renderToStaticMarkup(
        <ArchiAlert
          type={type}
          title='알림 제목'
          description={['첫 문단', '둘째 문단']}
        />,
      )
      expect(html).toContain(`role="${role}"`)
      expect(html).toContain(`data-icon="${icon}"`)
      expect(html).toContain('aria-hidden="true"')
      expect(html).toContain('알림 제목')
      expect(html).toContain('첫 문단</p>')
      expect(html).toContain('둘째 문단</p>')
    },
  )

  it('작업 오류의 원인과 재시도 동작을 함께 표시한다', () => {
    const html = renderToStaticMarkup(
      <ArchiAlert
        type='error'
        title='조회 실패'
        description='서버 응답이 없습니다.'
        action={<button type='button'>다시 조회</button>}
      />,
    )
    expect(html).toContain('서버 응답이 없습니다.')
    expect(html).toContain('다시 조회</button>')
  })

  it('시행일과 공포번호, 함께 인용한 조문 번호를 한 단위로 줄바꿈한다', () => {
    const html = renderToStaticMarkup(
      <ArchiAlert
        type='warning'
        title='원문 확인 필요'
        description='개정본(공포 1692, 2025-12-26 시행)과 제60조·제61조를 확인하세요.'
      />,
    )
    for (const value of ['공포 1692', '2025-12-26', '제60조·제61조']) {
      expect(html).toContain(`>${value}</span>`)
    }
  })
})
