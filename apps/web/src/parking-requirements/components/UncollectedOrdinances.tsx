import type {UncollectedParkingOrdinance} from '@archi/types'
import {Alert, Typography} from 'antd'
import type {FunctionComponent} from 'react'

interface UncollectedOrdinancesProps {
  ordinances: UncollectedParkingOrdinance[]
}

/** 표에 없는 지역과 그 까닭. 빠진 지역을 모르고 지나치지 않게 표 위에 둔다. */
const UncollectedOrdinances: FunctionComponent<UncollectedOrdinancesProps> = ({
  ordinances,
}) => {
  if (ordinances.length === 0) return null
  return (
    <Alert
      type='warning'
      showIcon
      title={`미수집 ${ordinances.length}곳`}
      description={
        <ul className='flex flex-col gap-1'>
          {ordinances.map(({jurisdiction, title, sourceUrl, reason}) => (
            <li key={jurisdiction}>
              {jurisdiction}{' '}
              <Typography.Link
                href={sourceUrl}
                target='_blank'
                rel='noreferrer'
              >
                {title}
              </Typography.Link>
              : {reason}
            </li>
          ))}
        </ul>
      }
    />
  )
}

export default UncollectedOrdinances
