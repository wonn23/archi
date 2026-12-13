---
paths:
  - "apps/api/src/**/*.controller.ts"
  - "apps/api/src/**/*.dto.ts"
---

## Swagger 문서 규칙

문서는 `@nestjs/swagger` CLI 플러그인(`apps/api/nest-cli.json`, `introspectComments: true`)이 만든다. 플러그인은 `*.dto.ts` 파일의 클래스 속성 타입·필수 여부·class-validator 제약과 `/** */` 주석을 읽어 문서로 옮긴다.

- 컨트롤러마다 `@ApiTags('<한국어 도메인 이름>')`를 붙인다.
- 엔드포인트 설명은 메서드 위 `/** */` 주석 첫 줄에 "주소 검색"처럼 한 줄로 쓴다. 플러그인이 이 주석을 summary로 옮기므로 `@ApiOperation`은 쓰지 않는다.
- DTO 속성 설명은 속성 위 `/** */` 주석으로 쓰고 `@example`을 단다. `@ApiProperty`는 플러그인이 추론하지 못하는 경우(예: `enum`, 유니온 타입)에만 쓴다.
- 기본값이 있는 속성은 `page?: number = 1`처럼 타입과 `?`를 함께 적는다. `page = 1`만 쓰면 플러그인이 타입을 `Object`로, 필수 여부를 `required`로 잘못 문서화한다.
- 요청·응답 DTO 클래스는 `*.dto.ts` 파일에 둔다. 다른 파일에 두면 플러그인이 읽지 않는다.
- `@archi/types`의 interface는 런타임에 남지 않아 문서에 나오지 않는다. 응답마다 그 interface를 `implements`하는 응답 DTO 클래스를 `src/<도메인>/`에 두고 `@ApiOkResponse({type: <응답 DTO>})`로 연결한다. 메서드 반환 타입은 그대로 `@archi/types`의 interface로 둔다.
- 엔드포인트가 던질 수 있는 오류의 statusCode마다 `@Api<상태>Response({description})`를 붙인다. description에는 오류 클래스의 기본 메시지를 쓴다.

```ts
// address-search-result.dto.ts
export class AddressDto implements Address {
  /**
   * 도로명주소
   * @example '서울특별시 종로구 세종대로 209'
   */
  roadAddress: string
  // ...
}

export class AddressSearchResultDto implements AddressSearchResult {
  /** 전체 검색 결과 수 */
  total: number
  items: AddressDto[]
}

// address.controller.ts
@ApiTags('주소')
@Controller('addresses')
export class AddressController {
  /** 주소 검색 */
  @Get()
  @ApiOkResponse({type: AddressSearchResultDto})
  @ApiBadRequestResponse({description: '검색어를 확인해 주세요'})
  @ApiBadGatewayResponse({description: '주소 검색 서버에 연결하지 못했습니다'})
  search(@Query() dto: SearchAddressDto): Promise<AddressSearchResult> {
    // ...
  }
}
```
