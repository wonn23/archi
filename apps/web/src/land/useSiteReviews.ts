import {useHeightRegulationsQuery} from '@/height-regulations/heightRegulations.queries'
import {useBuildingUseReviewQuery} from '@/building-use/buildingUseReview.queries'
import {useOpenSpaceReviewQuery} from '@/open-space/openSpaceReview.queries'
import {useParkingRequirementQuery} from '@/parking-requirements/parkingRequirement.queries'
import {useSetbackReviewQuery} from '@/setback/setbackReview.queries'
import {
  type DesignValues,
  toBuildingUseQuery,
  toOpenSpaceQuery,
  toParkingQuery,
  toSetbackQuery,
} from './designValues'

// 검토 화면과 Excel이 같은 시점의 조회 결과를 사용한다.
export const useSiteReviews = (pnu: string | null, design: DesignValues) => {
  const height = useHeightRegulationsQuery(pnu)
  const buildingUse = useBuildingUseReviewQuery(toBuildingUseQuery(pnu, design))
  const openSpace = useOpenSpaceReviewQuery(toOpenSpaceQuery(pnu, design))
  const setback = useSetbackReviewQuery(toSetbackQuery(pnu, design))
  const parkingQuery = toParkingQuery(pnu, design)
  const parking = useParkingRequirementQuery(parkingQuery)
  return {height, buildingUse, openSpace, setback, parkingQuery, parking}
}

export type SiteReviews = ReturnType<typeof useSiteReviews>
