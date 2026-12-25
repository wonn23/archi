import {FileExcelOutlined, SearchOutlined} from '@ant-design/icons'
import type {Address, RegulationLimitsQuery} from '@archi/types'
import {Button, Modal} from 'antd'
import {useState} from 'react'
import AddressSearch from '@/address/components/AddressSearch'
import {addressText} from '@/address/address'
import {formatNumber} from '@/land/landFormat'
import {useLandCharacteristicQuery} from '@/land/land.queries'
import {roundNumber} from '@/lib/roundNumber'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import {zoneNames} from '@/regulation-limits/regulationReview'

interface LandSummaryProps {
  address: Address
  landUseNm: string
  limitsQuery: RegulationLimitsQuery | null
  onChangeAddress: (address: Address) => void
  onSearch: () => void
  onExport: () => void
}

const LandSummary = ({
  address,
  landUseNm,
  limitsQuery,
  onChangeAddress,
  onSearch,
  onExport,
}: LandSummaryProps) => {
  const [changing, setChanging] = useState(false)
  const {data: land} = useLandCharacteristicQuery(address.pnu)
  const {data: limits} = useRegulationLimitsQuery(limitsQuery)
  const zone = (limits && zoneNames(limits).join(', ')) || land?.prposArea1Nm
  const area = limits?.siteAreaSqm
    ? `${roundNumber(limits.siteAreaSqm)}㎡ (${limits.siteAreaSource})`
    : land && formatNumber(land.lndpclAr, '㎡')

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
          {[zone, area && `대지 ${area}`, landUseNm || '용도 미입력']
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
        <Button
          className='max-[481px]:px-1.5'
          icon={
            <SearchOutlined aria-hidden='true' className='max-[481px]:hidden' />
          }
          aria-haspopup='dialog'
          onClick={onSearch}
        >
          법규 검색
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
        <p>대지를 변경하면 대지면적과 정북 경계 거리를 다시 확인해야 합니다.</p>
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
