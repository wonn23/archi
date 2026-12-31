import {DownloadOutlined} from '@ant-design/icons'
import type {Address} from '@archi/types'
import {App, Button} from 'antd'
import {useEffect, useEffectEvent, useState} from 'react'
import {useMutation} from '@tanstack/react-query'
import {editedSiteArea} from '@/land/designValues'
import type {LandDetailQueries} from '@/land/land.queries'
import {downloadLandExcel} from '@/land/excel/landExcel'
import {reportBlocker, type SiteReport} from '@/land/excel/siteReport'

interface DownloadRequest {
  key: string
  phase: 'waiting' | 'retrying' | 'retried'
}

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
  const [queued, setQueued] = useState<DownloadRequest | null>(null)
  const {mutate, isPending} = useMutation({
    mutationFn: downloadLandExcel,
    onError: (error) =>
      message.error('Excel 파일을 만들지 못했습니다. ' + error.message),
  })
  const start = async (retried: boolean) => {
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
      setQueued({key: requestKey, phase: retried ? 'retried' : 'waiting'})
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
        const request: DownloadRequest = {key: requestKey, phase: 'retrying'}
        setQueued(request)
        await Promise.allSettled(failed.map((query) => query.refetch()))
        // 취소되거나 새로 시작한 예약에 이전 재조회 결과를 적용하지 않는다.
        setQueued((current) =>
          current === request ? {...request, phase: 'retried'} : current,
        )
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
  // 조회와 입력 지연이 끝난 뒤 클릭 당시가 아닌 최신 검토 자료를 사용한다.
  const resume = useEffectEvent(
    (phase: DownloadRequest['phase'], changed: boolean) => {
      setQueued(null)
      if (changed) {
        void message.info('계획이 변경되어 다운로드를 취소했습니다.')
        return
      }
      void start(phase === 'retried')
    },
  )
  const changed = queued !== null && queued.key !== requestKey
  const retrying = queued?.phase === 'retrying'
  const blocked = (waiting || retrying) && !invalid && !paused && !noZones
  const canResume = changed || !blocked
  useEffect(() => {
    if (!queued || !canResume) return
    // 같은 시점의 후속 조회와 계획 변경이 화면에 반영된 뒤 한 번만 출력한다.
    const timer = window.setTimeout(() => resume(queued.phase, changed), 0)
    return () => window.clearTimeout(timer)
  }, [queued, changed, canResume])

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
