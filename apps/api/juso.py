"""도로명주소 검색 API 호출과 PNU 변환."""

import os

import httpx

URL = "https://business.juso.go.kr/addrlink/addrLinkApi.do"
# 키 미승인·만료 등 사용자가 고칠 수 없는 오류. 나머지 코드는 검색어 문제다.
SERVER_ERRORS = {"-999", "E0001", "E0014"}


class KeywordError(Exception):
    """검색어를 고치면 해결되는 오류."""


class JusoError(Exception):
    """키·네트워크 등 서버 쪽 오류."""


def to_pnu(item: dict) -> str:
    # bdMgtSn 앞자리는 옛 지번일 수 있어 쓰지 않는다.
    land = "2" if item["mtYn"] == "1" else "1"  # API: 대지 0/산 1, PNU: 대지 1/산 2
    pnu = f'{item["admCd"]}{land}{int(item["lnbrMnnm"]):04d}{int(item["lnbrSlno"]):04d}'
    if len(pnu) != 19 or not pnu.isdigit():
        raise ValueError(f"잘못된 PNU: {pnu}")
    return pnu


def parse(results: dict) -> dict:
    common = results["common"]
    if common["errorCode"] != "0":
        error = JusoError if common["errorCode"] in SERVER_ERRORS else KeywordError
        raise error(common["errorMessage"])
    return {
        "total": int(common["totalCount"]),
        "items": [
            {
                "id": item["bdMgtSn"],
                "roadAddress": item["roadAddr"],
                "jibunAddress": item["jibunAddr"],
                "zipCode": item["zipNo"],
                "buildingName": item["bdNm"],
                "pnu": to_pnu(item),
            }
            for item in results["juso"] or []
        ],
    }


async def search(keyword: str, page: int, size: int) -> dict:
    key = os.environ.get("JUSO_GO_KR_KEY")
    if not key:
        raise JusoError("JUSO_GO_KR_KEY가 설정되지 않았습니다.")
    params = {
        "confmKey": key,
        "currentPage": page,
        "countPerPage": size,
        "keyword": keyword,
        "resultType": "json",
    }
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(URL, params=params)
            response.raise_for_status()
            results = response.json()["results"]
    except (httpx.HTTPError, ValueError, KeyError):
        # 원본 예외 메시지에는 키가 든 URL이 있어 넘기지 않는다.
        raise JusoError("주소 검색 서버에 연결하지 못했습니다.") from None
    return parse(results)
