import {FileExcelOutlined} from '@ant-design/icons'
import type {Address} from '@archi/types'
import {Button} from 'antd'
import {addressText} from '@/address/address'
import type {LandDetailQueries} from '@/land/land.queries'
import {LAND_SHEET_NAMES} from '@/land/landExcel'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {queryStatus, type ReviewStatus} from '@/review/reviewStatus'
import ExcelDownloadButton from './ExcelDownloadButton'

interface ExcelDownloadPageProps {
  address: Address
  queries: LandDetailQueries
  landUseNm: string
  onBack: () => void
}

const sheets = [
  {key: 'characteristic', description: '주소, 지목, 토지면적과 용도지역'},
  {key: 'plans', description: '용도지역·지구와 저촉 여부'},
  {
    key: 'laws',
    description: `지역지구별 조문 · 시트명 ‘${LAND_SHEET_NAMES.laws}’`,
  },
  {key: 'regulations', description: '용도별 허용 여부와 조건·예외사항'},
] as const

const ExcelDownloadPage = ({
  address,
  queries,
  landUseNm,
  onBack,
}: ExcelDownloadPageProps) => {
  const {pnu} = address
  const {characteristic, plans, laws, regulations} = queries
  const noZones = plans.isSuccess && plans.data.length === 0
  const rows = sheets.map(({key, description}) => {
    const query = queries[key]
    const title = key === 'laws' ? '규제 법령정보' : LAND_SHEET_NAMES[key]
    const dependent = key === 'laws' || key === 'regulations'
    let status: ReviewStatus = queryStatus(query)
    if (!pnu || (key === 'regulations' && !landUseNm)) status = '입력 필요'
    else if (dependent && noZones) status = '확인 필요'
    else if (dependent && !plans.isSuccess) status = '조회 대기'
    else if (query.isFetching) status = '조회 중'
    else if (query.isPaused) status = '조회 대기'
    return {key, title, description, status, query}
  })
  const readyCount = rows.filter(({status}) => status === '조회 성공').length
  // 이전 조회의 데이터가 남아 있어도 현재 네 조회가 성공하기 전에는 내보내지 않는다.
  const detail =
    readyCount === rows.length &&
    characteristic.isSuccess &&
    plans.isSuccess &&
    laws.isSuccess &&
    regulations.isSuccess
      ? {
          characteristic: characteristic.data,
          plans: plans.data,
          laws: laws.data,
          regulations: regulations.data,
        }
      : null

  const readiness = () => {
    if (detail) return '모든 자료가 준비되었습니다.'
    if (!pnu)
      return '대지 식별번호(PNU)가 없습니다. 검토로 돌아가 주소를 다시 선택하세요.'
    if (rows.some(({status}) => status === '조회 실패'))
      return '조회에 실패한 자료를 다시 조회한 뒤 내려받을 수 있습니다.'
    if (noZones)
      return '토지이용계획에 용도지역·지구가 없어 규제 법령정보와 행위제한정보를 조회할 수 없습니다.'
    if (!landUseNm)
      return '행위제한정보를 조회하려면 검토로 돌아가 건축계획에서 건물 용도를 선택하세요.'
    if (rows.some(({query}) => query.isPaused))
      return '인터넷 연결이 복구되면 자료 조회를 계속합니다.'
    return '네 가지 자료의 조회가 모두 끝나면 내려받을 수 있습니다.'
  }

  return (
    <section
      aria-labelledby='excel-title'
      onKeyDown={(event) => {
        if (event.key === 'Escape') onBack()
      }}
      className='surface mx-auto flex w-full max-w-[860px] flex-col gap-5 p-3 min-[841px]:p-4 min-[1021px]:p-6'
    >
      <div>
        <div className='accent strong mb-2 flex items-center gap-2'>
          <FileExcelOutlined aria-hidden='true' /> XLSX
        </div>
        <h2 id='excel-title' tabIndex={-1} className='address-title strong m-0'>
          대지 자료 Excel
        </h2>
        <p className='secondary mt-2 mb-0 break-keep'>
          {addressText(address)}
          {landUseNm && <span> · {landUseNm}</span>}
        </p>
      </div>
      <div>
        <div className='flex items-center justify-between gap-2 pb-2'>
          <h3 className='section-title strong m-0'>내려받을 시트</h3>
          <span className='accent strong'>
            준비 완료 {readyCount} / {rows.length}
          </span>
        </div>
        <ol className='surface m-0 list-none px-3 py-0 min-[841px]:px-5'>
          {rows.map(({key, title, description, status, query}, index) => (
            <li
              key={key}
              tabIndex={-1}
              className='query-result separated grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3'
            >
              <span aria-hidden='true' className='accent strong'>
                0{index + 1}
              </span>
              <span className='strong'>{title}</span>
              <ReviewStatusChip status={status} />
              <div className='secondary col-start-2 col-end-4 min-w-0 break-keep'>
                {status === '조회 실패' ? (
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <span className='danger'>{query.error?.message}</span>
                    <Button
                      size='small'
                      className='max-[481px]:min-h-11'
                      aria-label={`${title} 다시 조회`}
                      onClick={({currentTarget}) => {
                        currentTarget
                          .closest('li')
                          ?.focus({preventScroll: true})
                        void query.refetch()
                      }}
                    >
                      다시 조회
                    </Button>
                  </div>
                ) : (
                  <>
                    {description}
                    {status === '조회 성공' &&
                      Array.isArray(query.data) &&
                      query.data.length === 0 && (
                        <div>조회 결과가 없어 열 제목만 포함됩니다.</div>
                      )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className='flex flex-col gap-1 break-keep'>
        <p className='strong m-0' id='excel-readiness' role='status'>
          {readiness()}
        </p>
        <p className='secondary m-0' id='excel-scope'>
          건축계획과 설계 검토 결과는 포함되지 않습니다.
        </p>
      </div>
      <ExcelDownloadButton
        address={address}
        landUseNm={landUseNm}
        detail={detail}
        onBack={onBack}
      />
    </section>
  )
}

export default ExcelDownloadPage
