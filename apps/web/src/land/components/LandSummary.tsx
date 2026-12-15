import type {Address} from '@archi/types'
import {Button, Card, Flex, Statistic, Tag} from 'antd'
import type {FunctionComponent} from 'react'
import {formatNumber} from '@/land/landFormat'
import {
  useLandCharacteristicQuery,
  useLandUsePlansQuery,
} from '@/land/land.queries'
import {DownloadOutlined} from '@ant-design/icons'

interface LandSummaryProps {
  address: Address
}

/** 고른 대지의 주소와 검토에 먼저 보는 지표(지목·면적·용도지역 등)를 카드로 요약한다. 상세 조회와 같은 조회 결과를 쓴다. */
const LandSummary: FunctionComponent<LandSummaryProps> = ({address}) => {
  const characteristic = useLandCharacteristicQuery(address.pnu)
  const plans = useLandUsePlansQuery(address.pnu)
  const land = characteristic.data

  const stats = [
    {title: '지목', value: land?.lndcgrCodeNm ?? '-'},
    {title: '토지면적', value: land ? formatNumber(land.lndpclAr, '㎡') : '-'},
    {title: '용도지역', value: land?.prposArea1Nm ?? '-'},
    {title: '도로접면', value: land?.roadSideCodeNm ?? '-'},
    {
      title: '공시지가',
      value: land ? formatNumber(land.pblntfPclnd, '원/㎡') : '-',
    },
  ]

  return (
    <div className='flex flex-col gap-4'>
      <Flex justify='space-between' align='center'>
        <div className='flex flex-col gap-1'>
          <div className='text-xl font-semibold text-gray-900'>
            {address.roadAddress || address.jibunAddress}
          </div>
          <div className='flex flex-wrap items-center gap-2 text-sm text-gray-500'>
            {address.roadAddress && <span>{address.jibunAddress}</span>}
            <Tag color={address.pnu ? 'blue' : 'error'}>
              PNU {address.pnu ?? '확인할 수 없음'}
            </Tag>
          </div>
        </div>
        <Button
          size='large'
          color='green'
          variant='solid'
          iconPlacement='end'
          icon={<DownloadOutlined />}
          className='font-semibold shadow-md transition-transform hover:-translate-y-0.5 hover:shadow-lg'
        >
          Excel
        </Button>
      </Flex>
      <div className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6'>
        {stats.map((stat) => (
          <Card key={stat.title} size='small'>
            <Statistic
              title={stat.title}
              value={stat.value}
              loading={characteristic.isLoading}
              classNames={{content: '!text-lg'}}
            />
          </Card>
        ))}
        <Card size='small'>
          <Statistic
            title='걸린 용도지역·지구'
            value={plans.data?.length ?? '-'}
            suffix={plans.data ? '건' : undefined}
            loading={plans.isLoading}
            classNames={{content: '!text-lg'}}
          />
        </Card>
      </div>
    </div>
  )
}

export default LandSummary
