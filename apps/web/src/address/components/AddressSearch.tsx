import type {Address} from '@archi/types'
import {
  ClockCircleOutlined,
  CloseOutlined,
  EnvironmentOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import {AutoComplete, Button, Input} from 'antd'
import {
  type FunctionComponent,
  type KeyboardEvent,
  type UIEvent,
  useRef,
  useState,
} from 'react'
import {addressText} from '@/address/address'
import {MIN_KEYWORD_LENGTH} from '@/address/juso.queries'
import {useSearchHistoryStore} from '@/address/searchHistory.store'
import {useAddressSearch} from '@/address/useAddressSearch'
import AddressOption from './AddressOption'
import AddressSearchEmpty from './AddressSearchEmpty'
import AddressSearchFooter from './AddressSearchFooter'
import AddressSearchHeader from './AddressSearchHeader'

interface AddressSearchProps {
  onSelect: (address: Address) => void
}

/** 목록 끝에서 이만큼(px) 남으면 다음 쪽을 불러온다. */
const LOAD_MORE_OFFSET = 80
/** 결과 대여섯 개가 보이는 높이(px) */
const LIST_HEIGHT = 340

/** 대지 검색 입력칸. 입력하기 전에는 최근 조회한 주소를, 입력하면 검색 결과를 드롭다운에 보여 준다. */
const AddressSearch: FunctionComponent<AddressSearchProps> = ({onSelect}) => {
  const [open, setOpen] = useState(false)
  // rc-select는 항목을 고르지 않은 Enter에도 목록을 닫는다. 검색하는 Enter를 누르고 있는 동안의 닫기 요청은 무시한다.
  const isSearchEnterDown = useRef(false)
  const {addresses, addAddress, removeAddress, clearAddresses} =
    useSearchHistoryStore()
  const search = useAddressSearch()
  const {text, keyword, isSearching, results, query} = search
  const candidates = isSearching ? results : addresses

  const handleScroll = ({currentTarget}: UIEvent<HTMLElement>) => {
    const {scrollHeight, scrollTop, clientHeight} = currentTarget
    const isNearEnd = scrollHeight - scrollTop - clientHeight < LOAD_MORE_OFFSET
    // 실패한 뒤에는 스크롤할 때마다 다시 부르지 않고 "다시 시도"를 기다린다.
    if (isSearching && isNearEnd && !query.isError) search.loadMore()
  }

  const handlePick = (id: string) => {
    const address = candidates.find((candidate) => candidate.id === id)
    if (!address) return
    search.fillText(addressText(address))
    addAddress(address)
    onSelect(address)
  }

  const handleEnter = ({currentTarget: input}: KeyboardEvent<HTMLElement>) => {
    // 방향키로 고른 항목이 있으면 그 Enter는 onSelect가 처리한다.
    const activeId = input.getAttribute('aria-activedescendant') ?? ''
    const isPicking = open && document.getElementById(activeId) !== null
    if (isPicking || keyword.length < MIN_KEYWORD_LENGTH) return
    isSearchEnterDown.current = true
    setOpen(true)
    search.searchNow()
  }

  const historyRemoveButton = (address: Address) => (
    <Button
      type='text'
      size='small'
      icon={<CloseOutlined />}
      aria-label={`${addressText(address)} 기록 삭제`}
      onClick={(e) => {
        // 항목 클릭(선택)까지 전달되지 않게 한다.
        e.stopPropagation()
        removeAddress(address.id)
      }}
    />
  )

  const options = candidates.map((address) => ({
    value: address.id,
    label: (
      <AddressOption
        icon={isSearching ? <EnvironmentOutlined /> : <ClockCircleOutlined />}
        address={address}
        extra={isSearching ? undefined : historyRemoveButton(address)}
      />
    ),
  }))

  return (
    <AutoComplete
      className='w-full'
      value={text}
      options={options}
      // 직접 입력하고 Enter를 눌렀을 때 첫 번째 항목이 대신 선택되지 않게 한다.
      defaultActiveFirstOption={false}
      allowClear
      // 줄 높이가 주소 길이에 따라 달라 가상 스크롤을 쓰지 않는다.
      virtual={false}
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen || !isSearchEnterDown.current) setOpen(nextOpen)
      }}
      listHeight={LIST_HEIGHT}
      // null이어야 최근 조회한 주소가 없을 때 빈 드롭다운이 열리지 않는다.
      notFoundContent={
        isSearching ? <AddressSearchEmpty search={search} /> : null
      }
      // 항목을 고를 때도 불리는 onChange 대신, 직접 입력할 때만 불리는 onSearch로 받는다.
      showSearch={{onSearch: search.typeText, filterOption: false}}
      onClear={search.clearText}
      onSelect={handlePick}
      onPopupScroll={handleScroll}
      popupRender={(menu) => (
        // 입력칸의 포커스를 유지해 버튼을 누르기 전에 목록이 닫히지 않게 한다.
        <div onMouseDown={(e) => e.preventDefault()}>
          {candidates.length > 0 && (
            <AddressSearchHeader
              search={search}
              onClearHistory={clearAddresses}
            />
          )}
          {menu}
          <AddressSearchFooter search={search} />
        </div>
      )}
    >
      <Input
        size='large'
        autoComplete='off'
        name='land-search'
        aria-label='검토할 주소'
        prefix={<SearchOutlined />}
        placeholder='도로명 또는 지번으로 주소를 검색하세요'
        onPressEnter={handleEnter}
        onKeyUp={(e) => {
          if (e.key === 'Enter') isSearchEnterDown.current = false
        }}
        // keyup 전에 포커스를 잃어도 다음 닫기가 막히지 않게 한다.
        onBlur={() => {
          isSearchEnterDown.current = false
        }}
      />
    </AutoComplete>
  )
}

export default AddressSearch
