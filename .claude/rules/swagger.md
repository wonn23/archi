---
paths:
  - "apps/api/src/**/*.controller.ts"
  - "apps/api/src/**/*.dto.ts"
---

## Swagger 문서 규칙

설명·예시는 `@nestjs/swagger` 데코레이터로 직접 쓴다. `@nestjs/swagger` CLI 플러그인(`apps/api/nest-cli.json`)은 `*.dto.ts` 파일의 속성 타입·필수 여부·class-validator 제약만 채운다.

- 컨트롤러마다 `@ApiTags('<한국어 도메인 이름>')`를 붙인다.
- 엔드포인트마다 `@ApiOperation({summary, description})`을 붙인다. summary는 "주소 검색 팝업 열기"처럼 한 줄로 쓴다.
- DTO 속성마다 `@ApiProperty({description, example})`를 붙인다. 선택 속성은 `@ApiPropertyOptional`을 쓴다. 값이 정해진 문자열은 `enum`도 적는다.
- 요청·응답 DTO 클래스는 `*.dto.ts` 파일에 둔다. 다른 파일에 두면 플러그인이 타입을 읽지 않는다.
- form-urlencoded·multipart로 받는 엔드포인트에는 `@ApiConsumes`를, JSON이 아닌 응답(HTML 등)에는 `@ApiProduces`를 붙인다.
- `@archi/types`의 interface는 런타임에 남지 않아 문서에 나오지 않는다. 응답마다 그 interface를 `implements`하는 응답 DTO 클래스를 `src/<도메인>/dto/`에 두고 `@ApiOkResponse({type: <응답 DTO>})`로 연결한다. 메서드 반환 타입은 그대로 `@archi/types`의 interface로 둔다.
- 엔드포인트가 던질 수 있는 오류의 statusCode마다 `@Api<상태>Response({description})`를 붙인다. description에는 오류 클래스의 기본 메시지를 쓴다.

```ts
// dto/juso-popup-result.dto.ts
export class JusoPopupResultDto implements JusoPopupResult {
  @ApiProperty({description: '법정동코드(10자리)', example: '1111011900'})
  @Matches(/^\d{10}$/)
  admCd: string

  @ApiProperty({description: '산 여부(0 대지, 1 산)', enum: ['0', '1'], example: '0'})
  @Matches(/^[01]$/)
  mtYn: string
  // ...
}

// address.controller.ts
@ApiTags('주소')
@Controller('addresses')
export class AddressController {
  @Get('popup')
  @ApiOperation({
    summary: '주소 검색 팝업 열기',
    description: 'web이 팝업 창으로 여는 페이지. ...',
  })
  @ApiProduces('text/html')
  @ApiOkResponse({description: 'juso.go.kr 주소 검색 화면으로 넘어가는 HTML'})
  @ApiInternalServerErrorResponse({description: 'JUSO_GO_KR_POPUP_KEY가 설정되지 않았습니다'})
  popupOpen(): string {
    // ...
  }
}
```
