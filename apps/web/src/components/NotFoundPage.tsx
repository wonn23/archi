import {features} from '@/lib/features'
import {Button} from 'antd'
import {useNavigate} from 'react-router'
import {useReviewSession} from '@/land/reviewSession'
import PageLayout from './PageLayout'

const NotFoundPage = () => {
  const navigate = useNavigate()
  const hasSite = useReviewSession(({address}) => !!address)
  return (
    <PageLayout title='페이지를 찾을 수 없습니다' compact>
      <section className='surface mx-auto mt-8 w-full max-w-[640px] p-5 break-keep min-[601px]:p-8'>
        <p className='accent strong m-0'>404</p>
        <h2 className='address-title strong mt-2 mb-0'>
          페이지를 찾을 수 없습니다
        </h2>
        <p className='secondary mt-2 mb-6'>
          웹 주소를 확인하거나 아래에서 이동할 화면을 선택하세요.
        </p>
        <div className='flex flex-col gap-2 min-[481px]:flex-row'>
          {hasSite && (
            <Button type='primary' onClick={() => navigate('/land-review')}>
              대지 검토 이어서 하기
            </Button>
          )}
          <Button
            type={hasSite ? 'default' : 'primary'}
            onClick={() => navigate('/')}
          >
            {hasSite ? '홈으로' : '홈에서 대지 검토 시작'}
          </Button>
          {features.legalSearch && (
            <Button onClick={() => navigate('/legal-search')}>법규 검색</Button>
          )}
        </div>
      </section>
    </PageLayout>
  )
}
export default NotFoundPage
