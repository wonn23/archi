import {MakeErrorClass} from 'fejl'

export class ChatVisitorLimitError extends MakeErrorClass(
  '질문을 너무 자주 보냈습니다. 1분 뒤에 다시 질문하세요',
  {
    statusCode: 429,
  },
) {}

export class ChatVisitorDailyLimitError extends MakeErrorClass(
  '하루에 할 수 있는 질문 수를 모두 썼습니다. 오전 9시가 지나면 다시 질문할 수 있습니다',
  {
    statusCode: 429,
  },
) {}

export class ChatDailyLimitError extends MakeErrorClass(
  '오늘 법규 질문을 더 받을 수 없습니다. 오전 9시가 지나면 다시 질문할 수 있습니다',
  {
    statusCode: 429,
  },
) {}

export class ChatBusyError extends MakeErrorClass(
  '다른 질문에 답하고 있습니다. 잠시 후 다시 질문하세요',
  {
    statusCode: 503,
  },
) {}
