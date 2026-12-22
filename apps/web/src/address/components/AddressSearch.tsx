import {CloseOutlined, SearchOutlined} from '@ant-design/icons'
import {AutoComplete, AutoCompleteProps, Button, Input, Space} from 'antd'
import {FunctionComponent, useRef, useState} from 'react'

interface AddressSearchProps {
  /** 입력 중인 검색어 또는 고른 주소. */
  value?: string
  onChange?: (keyword: string) => void
  onSearch: (keyword: string) => void
  recentKeywords: string[]
  onRemoveKeyword: (keyword: string) => void
  onClearKeywords: () => void
}

/** 대지 검색 입력칸. 최근 검색어를 고르면 바로 검색한다. */
const AddressSearch: FunctionComponent<AddressSearchProps> = ({
  value,
  onChange,
  onSearch,
  recentKeywords,
  onRemoveKeyword,
  onClearKeywords,
}) => {
  const [open, setOpen] = useState(false)
  // rc-select는 Enter를 누르면 닫힌 목록을 다시 연다. 키를 누르고 있는 동안의 열기 요청은 무시한다.
  const isEnterDown = useRef(false)
  const options: AutoCompleteProps['options'] = recentKeywords.map(
    (keyword) => ({
      value: keyword,
      label: (
        <div className='flex items-center justify-between gap-2'>
          <span className='truncate'>{keyword}</span>
          <Button
            type='text'
            size='small'
            icon={<CloseOutlined />}
            aria-label={`${keyword} 기록 삭제`}
            onClick={(e) => {
              // 항목 클릭(검색)까지 전달되지 않게 한다.
              e.stopPropagation()
              onRemoveKeyword(keyword)
            }}
          />
        </div>
      ),
    }),
  )
  return (
    <Space.Compact block size='large'>
      <AutoComplete
        className='w-full'
        value={value}
        options={options}
        // 직접 입력하고 Enter를 눌렀을 때 첫 번째 기록이 대신 선택되지 않게 한다.
        defaultActiveFirstOption={false}
        onChange={onChange}
        onSelect={onSearch}
        open={open}
        onOpenChange={(nextOpen) => {
          if (!(nextOpen && isEnterDown.current)) setOpen(nextOpen)
        }}
        popupRender={(menu) => (
          <>
            {menu}
            {recentKeywords.length > 0 && (
              <div className='flex justify-end'>
                <Button
                  type='link'
                  size='small'
                  // 입력칸의 포커스를 유지해 클릭 전에 목록이 닫히지 않게 한다.
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onClearKeywords}
                >
                  전체 삭제
                </Button>
              </div>
            )}
          </>
        )}
      >
        <Input
          autoComplete='off'
          name='land-search'
          prefix={<SearchOutlined />}
          placeholder='도로명 또는 지번으로 주소를 검색하세요'
          onPressEnter={(e) => {
            // 목록에서 항목을 고르는 Enter는 onSelect가 처리한다. 여기서도 검색하면 입력하다 만 값이 기록에 남는다.
            const input = e.currentTarget
            const activeId = input.getAttribute('aria-activedescendant')
            const isPicking =
              input.getAttribute('aria-expanded') === 'true' &&
              document.getElementById(activeId ?? '') !== null
            if (!isPicking) onSearch(input.value)
            isEnterDown.current = true
            setOpen(false)
          }}
          onKeyUp={(e) => {
            if (e.key === 'Enter') isEnterDown.current = false
          }}
          // keyup 전에 포커스를 잃어도 다음 열기가 막히지 않게 한다.
          onBlur={() => {
            isEnterDown.current = false
          }}
        />
      </AutoComplete>
      <Button type='primary' onClick={() => onSearch(value ?? '')}>
        주소 검색
      </Button>
    </Space.Compact>
  )
}

export default AddressSearch
