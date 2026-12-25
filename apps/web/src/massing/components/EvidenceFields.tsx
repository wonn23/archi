import {Input, Select} from 'antd'
import {
  type Evidence,
  EVIDENCE_KINDS,
  type EvidenceKind,
} from '@/massing/massingLimits'

interface EvidenceFieldsProps {
  /** 어느 상한의 근거인지(예: '건폐율 상한') */
  label: string
  value: Evidence
  onChange: (value: Evidence) => void
}

/** 직접 입력한 상한을 확인한 문서. 비워도 계산할 수 있다. */
const EvidenceFields = ({label, value, onChange}: EvidenceFieldsProps) => (
  <div className='mt-2 grid grid-cols-1 gap-2 min-[481px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]'>
    <Select<EvidenceKind>
      className='focus-field w-full'
      aria-label={`${label} 근거 종류`}
      placeholder='근거 종류(선택)'
      allowClear
      value={value.kind}
      options={EVIDENCE_KINDS.map((kind) => ({value: kind, label: kind}))}
      onChange={(kind) => onChange({...value, kind: kind ?? null})}
    />
    <Input
      aria-label={`${label} 고시번호나 메모`}
      placeholder='고시번호나 메모(선택)'
      maxLength={100}
      value={value.memo}
      onChange={({target}) => onChange({...value, memo: target.value})}
    />
  </div>
)

export default EvidenceFields
