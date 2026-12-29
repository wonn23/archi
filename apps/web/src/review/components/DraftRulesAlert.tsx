import ArchiAlert from '@/components/ArchiAlert'

/** 사람이 확인하지 않은 규칙으로 낸 결과라는 안내. 모든 검토 화면이 같은 말을 쓴다. */
const DraftRulesAlert = () => (
  <ArchiAlert
    type='warning'
    title='원문 확인 전'
    description='아직 사람이 원문과 대조하지 않은 규칙으로 계산했습니다. 법적 근거의 원문을 확인한 뒤 사용하세요.'
  />
)

export default DraftRulesAlert
