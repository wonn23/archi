import {useLandDetail} from '@/land/land.queries'
import {downloadLandExcel} from '@/land/landExcel'
import {DownloadOutlined} from '@ant-design/icons'
import type {Address} from '@archi/types'
import {useMutation} from '@tanstack/react-query'
import {App as AntdApp, Button, Tooltip} from 'antd'
import type {FunctionComponent} from 'react'

interface ExcelDownloadButtonProps {
  address: Address
  landUseNm: string
}

/** 상세 조회 결과가 모두 정상적으로 얻어졌을 때만 눌러 Excel 파일로 내려받는다. */
const ExcelDownloadButton: FunctionComponent<ExcelDownloadButtonProps> = ({
  address,
  landUseNm,
}) => {
  const detail = useLandDetail(address.pnu, landUseNm)
  const {message} = AntdApp.useApp()
  const download = useMutation({
    mutationFn: () => downloadLandExcel(address, landUseNm, detail!),
    onError: (error) => message.error(`Excel 파일을 만들지 못했습니다: ${error.message}`),
  })

  return (
    <Tooltip title={detail ? undefined : '상세 조회 결과가 모두 조회되면 받을 수 있습니다'}>
      <Button
        size='large'
        color='green'
        variant='solid'
        iconPlacement='end'
        icon={<DownloadOutlined />}
        className='font-semibold shadow-md transition-transform enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg'
        disabled={!detail}
        loading={download.isPending}
        onClick={() => download.mutate()}
      >
        Excel
      </Button>
    </Tooltip>
  )
}

export default ExcelDownloadButton
