import styles from './HomePage.module.css'
import {useSelectSite} from '@/land/useSelectSite'
import AddressSearch from '@/address/components/AddressSearch'
import PageLayout from '@/components/PageLayout'

/** 시작 화면에만 사용하는 장식용 축측도. 실제 대지나 검토 수치를 나타내지 않는다. */
const BuildingDrawing = () => (
  <div className={`${styles.drawing} relative min-w-0 pt-8`} aria-hidden='true'>
    <svg
      className='block w-full'
      viewBox='0 0 520 390'
      fill='none'
      stroke='currentColor'
    >
      <g opacity='.35' strokeWidth='.8'>
        {Array.from({length: 12}, (_, i) => (
          <path
            key={i}
            d={`M${20 + i * 24} ${250 + i * 11}l240 -110 M${20 + i * 24} ${250 - i * 11}l240 110`}
          />
        ))}
      </g>
      <path strokeDasharray='5 4' d='M38 238L263 134 487 236 260 342Z' />
      <g strokeLinejoin='round' strokeWidth='1.2'>
        {[0, 1, 2, 3].map((floor) => (
          <g key={floor} transform={`translate(0 ${-floor * 28})`}>
            <path
              fill='var(--ant-color-bg-layout)'
              d='M110 207l164 74v28l-164 -74Z'
            />
            <path
              fill='var(--ant-color-primary-bg-hover)'
              d='M274 281l126 -57v28l-126 57Z'
            />
            {Array.from({length: 8}, (_, i) => (
              <path
                key={i}
                fill='var(--ant-color-bg-container)'
                d={`M${116 + i * 20} ${214 + i * 9}l14 6v15l-14 -6Z`}
              />
            ))}
            {Array.from({length: 6}, (_, i) => (
              <path
                key={i}
                fill='var(--ant-color-bg-layout)'
                d={`M${280 + i * 20} ${283 - i * 9}l14 -6v15l-14 6Z`}
              />
            ))}
            <path
              fill='var(--ant-color-bg-container)'
              d='M110 207l126 -57 164 74 -126 57Z'
            />
          </g>
        ))}
        <g transform='translate(0 -84)'>
          <path
            fill='var(--ant-color-bg-layout)'
            d='M203 194l65 29v14l-65 -29Z'
          />
          <path
            fill='var(--ant-color-primary-bg-hover)'
            d='M268 223l46 -21v14l-46 21Z'
          />
          <path
            fill='var(--ant-color-bg-container)'
            d='M203 194l46 -21 65 29 -46 21Z'
          />
        </g>
      </g>
      <path strokeDasharray='3 3' d='M110 235V40 M400 252V64 M274 309V100' />
      <g fill='currentColor'>
        <circle cx='38' cy='238' r='4' />
        <circle cx='487' cy='236' r='4' />
        <circle cx='260' cy='342' r='4' />
        <path d='M43 71v-29l-7 21 7-3 7 3-7-21' />
      </g>
      <path d='M110 123 L65 143 V255 L110 235 M61 141 l8 4 M61 253 l8 4 M110 123l-8 4 M400 140l41 18 V270L400 252 M437 155l8 6 M437 267l8 6' />
      {[143, 171, 199, 227, 255].map((y) => (
        <path key={y} d={`M59 ${y}h12`} />
      ))}
      <g fill='currentColor' stroke='none'>
        <text x='422' y='112'>
          4F
        </text>
        <text x='40' y='35'>
          N
        </text>
        <text transform='translate(55 217) rotate(-90)'>14,000</text>
      </g>
    </svg>
    <div className='caption secondary flex justify-between px-4 py-3'>
      <span>ARCHI / AXONOMETRIC</span>
      <span>01 — 04</span>
    </div>
  </div>
)

const HomePage = () => {
  const selectSite = useSelectSite()
  return (
    <PageLayout title='대지·건축 법규 검토' compact>
      <section className={`${styles.intro} grid grid-cols-1 items-center gap-8 py-2 min-[841px]:min-h-[calc(100dvh-152px)] min-[841px]:grid-cols-[50%_45%] min-[841px]:gap-[5%] min-[841px]:py-8`}>
        <div className='min-w-0'>
          <div className='mb-7'>
            <div className={`${styles.eyebrow} strong mb-4 flex items-center gap-2`}>
              대지·건축 법규 검토
            </div>
            <h2 className={`${styles.title} m-0`}>
              이 땅에 얼마나
              <br />
              <span>지을 수 있을까요?</span>
            </h2>
            <p className='secondary mt-5 mb-0'>
              주소로 용도지역과 건폐율·용적률 한도를 확인하고{' '}
              <br className='hidden min-[461px]:block' />
              건축계획에 적용되는 법규를 검토하세요.
            </p>
          </div>

          <AddressSearch landing onSelect={selectSite} />
        </div>
        <BuildingDrawing />
      </section>
    </PageLayout>
  )
}

export default HomePage
