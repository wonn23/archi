import type {UncollectedParkingOrdinance} from '@archi/types'
import {Typography} from 'antd'
import ArchiAlert from '@/components/ArchiAlert'

interface UncollectedOrdinancesProps {
  ordinances: UncollectedParkingOrdinance[]
}

const UncollectedOrdinances = ({ordinances}: UncollectedOrdinancesProps) => {
  if (!ordinances.length) return null
  return (
    <ArchiAlert
      type='warning'
      className='rule-evidence'
      title={`설치기준 미수집 ${ordinances.length}곳`}
      description={
        <details>
          <summary className='cursor-pointer py-1 max-[841px]:py-3'>
            {ordinances.map(({jurisdiction}) => jurisdiction).join(' · ')}{' '}
            미수집 사유
          </summary>
          <ul className='m-0 list-none p-0'>
            {ordinances.map(({jurisdiction, title, sourceUrl, reason}) => (
              <li
                key={jurisdiction}
                className='separated flex flex-col gap-1 py-2'
              >
                <div className='flex flex-wrap gap-x-2'>
                  <span className='strong'>{jurisdiction}</span>
                  {sourceUrl ? (
                    <Typography.Link
                      href={sourceUrl}
                      target='_blank'
                      rel='noreferrer'
                    >
                      {title} ↗
                    </Typography.Link>
                  ) : (
                    title
                  )}
                </div>
                <span className='secondary'>{reason}</span>
              </li>
            ))}
          </ul>
        </details>
      }
    />
  )
}

export default UncollectedOrdinances
