import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import ArticleText from '@/regulation-limits/components/ArticleText'

const TEXT =
  '① 거리는 다음과 같다. 1. 높이 10미터 이하 2. 높이 10미터 초과 ② 그 밖'

describe('ArticleText', () => {
  it('항·호를 줄마다 div로 그리고 호는 들여쓴다', () => {
    const html = renderToStaticMarkup(<ArticleText text={TEXT} />)
    expect(html).not.toContain('<p')
    expect(html.match(/<div class="pl-4">/g)).toHaveLength(2)
    expect(html).toContain('② 그 밖')
  })

  it('줄이 많으면 처음 줄만 보이고 키보드로 누를 수 있는 버튼으로 펼친다', () => {
    const html = renderToStaticMarkup(
      <ArticleText text={TEXT} collapsedLines={2} />,
    )
    expect(html).toContain('<button')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('전문 보기')
    expect(html).not.toContain('② 그 밖')
  })

  it('줄이 기준 이하면 펼침 버튼을 만들지 않는다', () => {
    const html = renderToStaticMarkup(
      <ArticleText text={TEXT} collapsedLines={10} />,
    )
    expect(html).not.toContain('전문 보기')
    expect(html).toContain('② 그 밖')
  })
})
