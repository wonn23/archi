import type {MixedZoning} from '@archi/types'
import {Input} from 'antd'
import {useId} from 'react'
import {useReviewSession} from '@/land/reviewSession'
import {zoneTotal, zoneValue} from '@/land/zonePlans'
import {measured} from '@/regulation-limits/limitPresentation'

const fields = [
  ['buildingArea', '건축면적', '건폐율'],
  ['floorAreaForFar', '용적률 산정용 연면적', '용적률'],
] as const

const ZonePlanFields = ({
  mixed,
  exceeds,
}: {
  mixed: MixedZoning
  exceeds: boolean
}) => {
  const {parts, areaLimits} = mixed
  const inputs = useReviewSession((state) => state.zoneInputs)
  const id = useId()
  const names = parts.map((part) => part.zoningDistrictName)
  return (
    <div className='col-span-2 grid min-w-0 gap-4'>
      <div>
        <div className='strong'>용도지역별 계획 면적</div>
        <div className='caption secondary'>
          계획이 없는 지역은 0을 입력하세요.
        </div>
      </div>
      {parts.map(({zoningDistrictName: name, areaSqm}, i) => (
        <section key={name} className='separated grid min-w-0 gap-2 pt-3'>
          <div className='flex flex-wrap items-baseline justify-between gap-1'>
            <strong>{name}</strong>
            {areaSqm != null && (
              <span className='caption secondary'>
                편입 {measured(areaSqm, '㎡', 4)}
              </span>
            )}
          </div>
          <div className='grid grid-cols-2 gap-3'>
            {fields.map(([key, label, metric]) => {
              const value = inputs[name]?.[key] ?? ''
              const invalid = !!value.trim() && zoneValue(value) == null
              const fieldId = id + i + key
              const limit = areaLimits
                ?.find((item) => item.metric === metric)
                ?.parts.find(
                  (part) => part.zoningDistrictName === name,
                )?.maxAreaSqm
              return (
                <div
                  key={key}
                  className='row-span-3 grid min-w-0 grid-rows-subgrid gap-1'
                >
                  <label className='strong self-end' htmlFor={fieldId}>
                    {label}
                  </label>
                  <Input
                    id={fieldId}
                    aria-label={name + ' ' + label}
                    size='large'
                    inputMode='decimal'
                    suffix='㎡'
                    value={value}
                    status={invalid ? 'error' : undefined}
                    aria-invalid={invalid}
                    aria-describedby={fieldId + '-hint'}
                    onChange={(event) => {
                      const text = event.target.value
                      useReviewSession.setState(({zoneInputs}) => ({
                        zoneInputs: {
                          ...zoneInputs,
                          [name]: {...zoneInputs[name], [key]: text},
                        },
                      }))
                    }}
                  />
                  <span
                    className={invalid ? 'area-error' : 'caption secondary'}
                    id={fieldId + '-hint'}
                  >
                    {invalid
                      ? '0 이상, 정수 9자리·소수 4자리 이내로 입력하세요.'
                      : limit == null
                        ? '상한 확인 필요'
                        : '상한 ' + measured(limit, '㎡')}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      ))}
      <div className='separated grid gap-1 pt-3' aria-live='polite'>
        {fields.map(([key, label]) => {
          const total = zoneTotal(names, inputs, key)
          return (
            <div key={key} className='flex flex-wrap justify-between gap-1'>
              <span className='secondary'>{label} 합계</span>
              <strong>
                {total == null ? '입력 필요' : measured(String(total), '㎡', 4)}
              </strong>
            </div>
          )
        })}
        {exceeds && (
          <div role='alert' className='area-error'>
            산정용 연면적 합계가 전체 연면적을 넘습니다.
          </div>
        )}
      </div>
    </div>
  )
}

export default ZonePlanFields
