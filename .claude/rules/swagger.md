---
paths:
  - 'apps/api/src/**/*.controller.ts'
  - 'apps/api/src/**/*.dto.ts'
---

## Swagger 문서 규칙

설명·예시는 `@nestjs/swagger` 데코레이터로 직접 쓴다. `@nestjs/swagger` CLI 플러그인(`apps/api/nest-cli.json`)은 `*.dto.ts` 파일의 속성 타입·필수 여부·class-validator 제약만 채운다.

- 컨트롤러마다 `@ApiTags('<한국어 도메인 이름>')`를 붙인다.
- 엔드포인트마다 `@ApiOperation({summary, description})`을 붙인다. summary는 "주소 검색"처럼 한 줄로 쓴다.
- DTO 속성마다 `@ApiProperty({description, example})`를 붙인다. 선택 속성은 `@ApiPropertyOptional`을 쓴다. 값이 정해진 문자열은 `enum`도 적는다.
- 요청·응답 DTO 클래스는 `*.dto.ts` 파일에 둔다. 다른 파일에 두면 플러그인이 타입을 읽지 않는다.
- form-urlencoded·multipart로 받는 엔드포인트에는 `@ApiConsumes`를, JSON이 아닌 응답(HTML 등)에는 `@ApiProduces`를 붙인다.
- `@archi/types`의 interface는 런타임에 남지 않아 문서에 나오지 않는다. 응답마다 그 interface를 `implements`하는 응답 DTO 클래스를 `src/<도메인>/dto/`에 두고 `@ApiOkResponse({type: <응답 DTO>})`로 연결한다. 메서드 반환 타입은 그대로 `@archi/types`의 interface로 둔다.
- 컨트롤러의 응답 데코레이터는 `@ApiOkResponse`까지만 붙인다.

```ts
// dto/juso-search-request.dto.ts
export class JusoSearchRequestDto implements JusoSearchRequest {
  @ApiProperty({description: '주소 검색어', example: '세종대로 209'})
  @IsString()
  @IsNotEmpty()
  keyword: string

  @ApiPropertyOptional({
    description: '변동된 주소정보 포함 여부(Y 포함, N 제외)',
    enum: ['Y', 'N'],
    default: 'N',
  })
  @IsOptional()
  @IsIn(['Y', 'N'])
  hstryYn?: 'Y' | 'N'
  // ...
}

// juso.controller.ts
@ApiTags('주소')
@Controller('addresses')
export class JusoController {
  @Get('search')
  @ApiOperation({
    summary: '주소 검색',
    description: '검색어로 juso.go.kr 주소 검색 API를 호출해 ...',
  })
  @ApiOkResponse({type: JusoSearchResultDto})
  search(@Query() request: JusoSearchRequestDto): Promise<JusoSearchResultDto> {
    // ...
  }
}
```
