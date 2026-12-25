import {DownloadOutlined} from '@ant-design/icons'
import type {Address} from '@archi/types'
import {useMutation} from '@tanstack/react-query'
import {Button} from 'antd'
import {
  downloadLandExcel,
  type LandDetail,
  landExcelFileName,
} from '@/land/landExcel'
import ArchiAlert from '@/components/ArchiAlert'

interface ExcelDownloadButtonProps {
  address: Address
  landUseNm: string
  detail: LandDetail | null
  onBack: () => void
}

const ExcelDownloadButton = ({
  address,
  landUseNm,
  detail,
  onBack,
}: ExcelDownloadButtonProps) => {
  const download = useMutation({
    mutationFn: (data: LandDetail) =>
      downloadLandExcel(address, landUseNm, data),
  })

  return (
    <>
      {download.isError && (
        <ArchiAlert
          type='error'
          title='Excel 파일을 만들지 못했습니다.'
          description={download.error.message}
        />
      )}
      {download.isSuccess && (
        <div role='status' className='secondary break-keep'>
          Excel 파일을 만들었습니다.
          <div>{landExcelFileName(address, landUseNm)}</div>
        </div>
      )}
      <div className='flex flex-wrap justify-end gap-2 max-[481px]:flex-col'>
        <Button onClick={onBack} className='max-[481px]:min-h-11'>
          검토로 돌아가기
        </Button>
        <Button
          type='primary'
          className='max-[481px]:min-h-11'
          icon={<DownloadOutlined aria-hidden='true' />}
          aria-describedby='excel-scope excel-readiness'
          disabled={!detail}
          aria-busy={download.isPending}
          loading={download.isPending}
          onClick={() => {
            if (detail && !download.isPending) download.mutate(detail)
          }}
        >
          {download.isPending
            ? '파일 만드는 중'
            : download.isError
              ? '다시 내려받기'
              : '4개 시트 내려받기'}
        </Button>
      </div>
    </>
  )
}

export default ExcelDownloadButton
