import {features} from '@/lib/features'
import ReviewExplorer from '@/legal-review/ReviewExplorer'
import type {ReviewDraft} from '@/legal-review/reviewRequest'
import {
  BuildOutlined,
  FileExcelOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import type {Address, RegulationLimits} from '@archi/types'
import {Button, Modal} from 'antd'
import {useState} from 'react'
import AddressSearch from '@/address/components/AddressSearch'
import {addressText} from '@/address/address'
import {useLandCharacteristicQuery} from '@/land/land.queries'
import {siteAreaText} from '@/regulation-limits/limitPresentation'
import {zoneNames} from '@/regulation-limits/regulationReview'

interface LandSummaryProps {
  reviewDraft?: ReviewDraft
  address: Address
  landUseNm: string
  limits?: RegulationLimits
  siteError?: string
  onChangeAddress: (address: Address) => void
  onSearch: () => void
  onExport: () => void
  onSimulate: () => void
}

const LandSummary = ({
  reviewDraft,
  address,
  landUseNm,
  limits,
  siteError,
  onChangeAddress,
  onSearch,
  onExport,
  onSimulate,
}: LandSummaryProps) => {
  const [changing, setChanging] = useState(false)
  const {data: land} = useLandCharacteristicQuery(address.pnu)
  const zone = (limits && zoneNames(limits).join(', ')) || land?.prposArea1Nm
  const area = siteError
    ? '대지면적 입력 확인'
    : limits
      ? `대지 ${siteAreaText(limits, land?.lndpclAr)}`
      : null

  return (
    <div className='flex flex-wrap items-center justify-between gap-4'>
      <div className='min-w-0'>
        <h2 className='address-title strong m-0'>{addressText(address)}</h2>
        {address.roadAddress && address.jibunAddress && (
          <p className='address-text caption muted mt-1 mb-0'>
            {address.jibunAddress}
          </p>
        )}
        <p className='accent mt-2 mb-0 break-keep'>
          {[zone, area, landUseNm || '용도 미입력']
            .filter(Boolean)
            .join('  ·  ')}
        </p>
        {!address.pnu && (
          <div className='danger'>대지 식별번호(PNU)를 확인할 수 없습니다.</div>
        )}
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button
          className='max-[481px]:px-1.5'
          onClick={() => setChanging(true)}
        >
          주소 변경
        </Button>
        {features.legalSearch && (
          <>
            <Button
              className='max-[481px]:px-1.5'
              icon={
                <SearchOutlined
                  aria-hidden='true'
                  className='max-[481px]:hidden'
                />
              }
              aria-haspopup='dialog'
              onClick={onSearch}
            >
              법규 검색
            </Button>
            <ReviewExplorer initial={reviewDraft} />
          </>
        )}
        <Button
          id='massing-button'
          className='max-[481px]:px-1.5'
          icon={
            <BuildOutlined aria-hidden='true' className='max-[481px]:hidden' />
          }
          aria-haspopup='dialog'
          onClick={onSimulate}
        >
          규모 시뮬레이션
        </Button>
        <Button
          id='land-excel-button'
          type='primary'
          className='max-[481px]:px-1.5'
          icon={
            <FileExcelOutlined
              aria-hidden='true'
              className='max-[481px]:hidden'
            />
          }
          onClick={onExport}
        >
          대지 자료 Excel
        </Button>
      </div>
      <Modal
        title='주소 변경'
        open={changing}
        destroyOnHidden
        footer={null}
        onCancel={() => setChanging(false)}
      >
        <p>다른 필지를 선택하면 건축계획 입력값이 바로 초기화됩니다.</p>
        <AddressSearch
          landing={false}
          onSelect={(selected) => {
            onChangeAddress(selected)
            setChanging(false)
          }}
        />
      </Modal>
    </div>
  )
}

export default LandSummary
