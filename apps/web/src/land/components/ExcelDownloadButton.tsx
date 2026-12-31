import {DownloadOutlined} from '@ant-design/icons'
import type {Address} from '@archi/types'
import {App, Button} from 'antd'
import {useEffect, useState} from 'react'
import {useMutation} from '@tanstack/react-query'
import {editedSiteArea} from '@/land/designValues'
import type {LandDetailQueries} from '@/land/land.queries'
import {downloadLandExcel} from '@/land/excel/landExcel'
import {reportBlocker, type SiteReport} from '@/land/excel/siteReport'

interface ExcelDownloadButtonProps {
  address: Address
  queries: LandDetailQueries
  report: SiteReport
}

export const ExcelDownloadButton = ({
  address,
  queries,
  report,
}: ExcelDownloadButtonProps) => {
  const {message} = App.useApp()
  const {plan, errors, registeredArea, reviews, limits} = report
  const {landUseNm} = plan
  const {characteristic, plans, laws, regulations} = queries
  const required = landUseNm
    ? [characteristic, plans, laws, regulations]
    : [characteristic, plans, laws]
  const invalid = Object.values(errors).find(Boolean)
  const noZones = plans.isSuccess && !plans.data.length
  const waiting =
    required.some((q) => q.isFetching || q.isPlaceholderData) ||
    !!reportBlocker(report)
  const {height, buildingUse, openSpace, setback, parking} = reviews
  const paused = [
    ...required,
    limits,
    height,
    buildingUse,
    openSpace,
    setback,
    parking,
  ].some((q) => q.isPaused)
  const requestKey = JSON.stringify([
    address.id,
    address.pnu,
    {...plan, siteArea: editedSiteArea(plan.siteArea, registeredArea)},
  ])
  const [queued, setQueued] = useState<{key: string; retried: boolean} | null>(
    null,
  )
  const {mutate, isPending} = useMutation({
    mutationFn: downloadLandExcel,
    onError: (error) =>
      message.error('Excel 파일을 만들지 못했습니다. ' + error.message),
  })
  const start = (retried: boolean) => {
    if (!address.pnu)
      return message.warning(
        '대지 식별번호가 없습니다. 주소를 다시 선택하세요.',
      )
    if (invalid) return message.warning(invalid)
    if (paused)
      return message.warning('인터넷 연결을 확인한 뒤 다시 내려받으세요.')
    if (noZones)
      return message.warning(
        '용도지역·지구가 없어 규제 원자료를 조회할 수 없습니다.',
      )
    if (waiting) {
      setQueued({key: requestKey, retried})
      return
    }
    const missingRegulations = !!landUseNm && !regulations.isSuccess
    if (
      !characteristic.isSuccess ||
      !plans.isSuccess ||
      !laws.isSuccess ||
      missingRegulations
    ) {
      const failed = required.filter((q) => q.isError)
      const canRetry = !retried && failed.length > 0
      if (canRetry) {
        for (const query of failed) void query.refetch()
        setQueued({key: requestKey, retried: true})
        return
      }
      return message.error(
        '원자료를 가져오지 못했습니다. 다시 내려받으면 조회를 재시도합니다.',
      )
    }
    mutate({
      address,
      report,
      detail: {
        characteristic: characteristic.data,
        plans: plans.data,
        laws: laws.data,
        regulations: landUseNm && regulations.isSuccess ? regulations.data : [],
      },
    })
  }
  // 클릭 뒤 조회가 끝나면 그때의 최신 결과로 한 번만 출력한다.
  useEffect(() => {
    if (!queued) return
    const changed = queued.key !== requestKey
    if (!changed && waiting && !invalid && !paused && !noZones) return
    // 새 조회 상태가 반영된 후 출력한다. 화면 이동·입력 변경 시 예약을 해제한다.
    const timer = window.setTimeout(() => {
      setQueued(null)
      if (changed) {
        void message.info('계획이 변경되어 다운로드를 취소했습니다.')
        return
      }
      void start(queued.retried)
    }, 0)
    return () => window.clearTimeout(timer)
  })
  const onClick = () => {
    if (isPending || queued) return
    void start(false)
  }
  const busy = isPending || queued !== null
  return (
    <Button
      id='land-excel-button'
      type='primary'
      className='max-[481px]:px-1.5'
      loading={busy}
      aria-busy={busy}
      aria-label={busy ? undefined : 'Excel 다운로드'}
      title='설계개요, 법규 검토, 근거 조문과 원자료 4종을 내려받습니다.'
      icon={<DownloadOutlined aria-hidden='true' />}
      iconPlacement='end'
      onClick={onClick}
    >
      {queued ? '자료 조회 중' : isPending ? '파일 생성 중' : 'Excel'}
    </Button>
  )
}
