import {MakeErrorClass} from 'fejl'

/** 저장된 규칙의 조건을 화면 형식으로 옮기지 못함. 조건을 빠뜨린 채 보여 주지 않으려고 오류로 알린다 */
export class RuleConditionError extends MakeErrorClass(
  '저장된 규칙의 조건을 읽지 못했습니다',
  {statusCode: 500},
) {}

export class RuleSetStateError extends MakeErrorClass(
  '이미 처리됐거나 상태를 바꿀 수 없는 규칙 묶음입니다. 목록을 다시 조회하세요',
  {statusCode: 409},
) {}

export class DeletedBasisError extends MakeErrorClass(
  '근거 조문이 삭제되거나 폐지돼 영향없음으로 처리할 수 없습니다. 새 규칙 묶음을 만들어 교체해야 합니다',
  {statusCode: 409},
) {}

export class ReplacementMissingError extends MakeErrorClass(
  '교체할 새 규칙 묶음이 아직 없습니다. 같은 지역과 종류의 새 묶음을 먼저 만들어야 합니다',
  {statusCode: 409},
) {}
