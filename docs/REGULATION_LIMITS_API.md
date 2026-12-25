# 일반 상한 비교 응답 계약

GET /api/regulation-limits 요청과 응답은 packages/types/src/regulation-limit.ts 기준이다. 신규 면적은 buildingArea, floorAreaForFar, grossFloorArea이며 모두 선택 10진 문자열이다. 빈 문자열은 생략, 명시한 0은 유지한다. 잘못된 값은 400이므로 웹에서 해당 계획값을 제외한 뒤 조회한다.

아래는 합성 예시에서 필요한 필드만 발췌했다. 신규 응답은 comparison, candidates, referenceKind, siteNotes, mixedBasis를 항상 제공한다. 구 응답에서 comparison이 없으면 비교 결과를 추론하지 않는다. 기준일은 referenceDate, 규칙 시행일은 basis[].effectiveFrom, 대조 시행일·개정 결과는 basis[].revision.effectiveFrom 및 result로 구분한다. changes가 비더라도 연결안됨이면 확인필요다. siteReasons는 공통 보류 사유, siteNotes는 안내, comparison.reasons는 지표 사유다. zones[].reasons의 조문별 세부 사유는 같은 문구가 비교 사유에도 있으면 한 번만 표시한다.

## 단일 지역

대지 1,000㎡에 건축면적 550㎡, 산정용 2,150㎡를 입력했다.

```json
{"metrics":[
 {"metric":"건폐율","limitPercent":"60","maxAreaSqm":"600","comparison":{"status":"기준충족","planAreaSqm":"550","planPercent":"55","marginSqm":"50","marginPercentPoint":"5","reasons":[]}},
 {"metric":"용적률","limitPercent":"200","maxAreaSqm":"2000","comparison":{"status":"기준초과","planAreaSqm":"2150","planPercent":"215","marginSqm":"-150","marginPercentPoint":"-15","reasons":[]}}
]}
```

## 한쪽만 보류

```json
{"metrics":[
 {"metric":"건폐율","limitPercent":"60","comparison":{"status":"기준충족"}},
 {"metric":"용적률","limitPercent":null,"maxAreaSqm":null,"comparison":{"status":"직접판단","planAreaSqm":"2150","planPercent":"215","marginSqm":null,"marginPercentPoint":null,"reasons":["서울도심 경계를 확인하세요."]},"zones":[{"referenceKind":"조건별","isReferenceOnly":true,"candidates":[{"condition":"서울도심","limitPercent":"600","sourceArticle":"제48조제8호"},{"condition":"그 밖의 지역","limitPercent":"800","sourceArticle":"제48조제8호"}]}]}
]}
```

## 복수 지역

```json
{"metrics":[{"metric":"건폐율","limitPercent":null,"maxAreaSqm":null,"comparison":{"status":"직접판단","marginSqm":null,"marginPercentPoint":null}},{"metric":"용적률","limitPercent":null,"maxAreaSqm":null,"comparison":{"status":"직접판단"}}],"mixedZoning":{"smallestPart":{"zoningDistrictName":"준주거지역","areaSqm":"330"},"parts":[{"zoningDistrictName":"제2종일반주거지역","areaSqm":"1670","ratioPercent":"83.5"},{"zoningDistrictName":"준주거지역","areaSqm":"330","ratioPercent":"16.5"}]}}
```

도형 조회 실패 시 mixedZoning은 null이고 mixedBasis에 근거가 남는다. 이때 두 지표는 확인필요이며 zones에 속성으로 확인한 지역을 남긴다. 중첩 등으로 최소 부분을 추정할 수 없으면 smallestPart가 null이다. 대지 분모가 불확실하면 planPercent도 null이다.

복수 지역 parts[].areaSqm, parts[].geometryAreaSqm, smallestPart.areaSqm은 ㎡ 단위로 소수 넷째 자리까지 반올림한 문자열이다. 최소 부분은 반올림 전 교차 면적으로 선택한다. 330.003㎡와 330.004㎡는 구분하며 비율은 소수 둘째 자리까지 표시한다.
