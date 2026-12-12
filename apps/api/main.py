import logging
from pathlib import Path
from typing import Annotated

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query

import juso

load_dotenv(Path(__file__).parent.parent / ".env")
# httpx는 INFO 로그에 키가 든 URL을 남긴다.
logging.getLogger("httpx").setLevel(logging.WARNING)

app = FastAPI()


@app.get("/api/addresses")
async def addresses(
    keyword: Annotated[str, Query(min_length=2, max_length=80)],
    page: Annotated[int, Query(ge=1)] = 1,
    size: Annotated[int, Query(ge=1, le=100)] = 10,
):
    try:
        return await juso.search(keyword, page, size)
    except juso.KeywordError as e:
        raise HTTPException(400, str(e))
    except juso.JusoError as e:
        raise HTTPException(502, str(e))
