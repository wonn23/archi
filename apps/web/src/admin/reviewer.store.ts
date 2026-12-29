import {create} from 'zustand'
import {persist} from 'zustand/middleware'

interface ReviewerState {
  /** 처리 기록에 남길 이름 */
  name: string
  setName: (name: string) => void
}

/** 로그인이 없어 확인한 사람을 직접 적는다. 매번 다시 적지 않도록 이 브라우저에 저장한다. */
export const useReviewerStore = create<ReviewerState>()(
  persist((set) => ({name: '', setName: (name) => set({name})}), {
    name: 'admin-reviewer',
  }),
)
