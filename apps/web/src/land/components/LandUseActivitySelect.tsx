import {Cascader} from 'antd'
import {type FunctionComponent, useState} from 'react'
import {findLandUsePath, LAND_USE_OPTIONS} from '@/land/landUseCategories'

interface LandUseActivitySelectProps {
  id?: string
  value?: string
  onChange?: (landUseNm: string) => void
  disabled?: boolean
}

/** 행위제한정보 조회에 넘길 토지이용행위명(용도)을 목록에서 고른다. 분류에 마우스를 올리면 세부 시설이 열린다. */
const LandUseActivitySelect: FunctionComponent<LandUseActivitySelectProps> = ({
  id,
  value,
  onChange,
  disabled,
}) => {
  // 같은 이름이 여러 분류에 있어(휴게음식점 등) 고른 위치를 따로 기억한다.
  const [picked, setPath] = useState<string[]>()
  // 시뮬레이션 값을 건축계획에 반영하는 것처럼 밖에서 값이 바뀌면 그 값의 위치를 다시 찾는다.
  const path =
    picked && picked.at(-1) === value
      ? picked
      : (findLandUsePath(value ?? '') ?? undefined)

  return (
    <Cascader
      id={id}
      className='focus-field w-full'
      size='large'
      disabled={disabled}
      options={LAND_USE_OPTIONS}
      optionRender={({label}) => (
        <div className='max-w-[28vw] whitespace-normal sm:max-w-56'>
          {label}
        </div>
      )}
      expandTrigger='hover'
      // 분류만 골라도 그 이름으로 조회할 수 있다.
      changeOnSelect
      showSearch
      allowClear={false}
      value={path}
      displayRender={(labels) => labels[labels.length - 1]}
      onChange={(selected) => {
        const next = selected as string[]
        setPath(next)
        onChange?.(next[next.length - 1])
      }}
      placeholder='용도 선택'
    />
  )
}

export default LandUseActivitySelect
