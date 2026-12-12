import pytest

import juso

ITEM = {"admCd": "1121510500", "mtYn": "0", "lnbrMnnm": "870", "lnbrSlno": "0"}


def test_pnu():
    assert juso.to_pnu(ITEM) == "1121510500108700000"


def test_pnu_mountain_and_sub_number():
    item = ITEM | {"mtYn": "1", "lnbrMnnm": "12", "lnbrSlno": "3"}
    assert juso.to_pnu(item) == "1121510500200120003"


@pytest.mark.parametrize(
    "code,error", [("E0001", juso.JusoError), ("E0006", juso.KeywordError)]
)
def test_error_kind(code, error):
    with pytest.raises(error):
        juso.parse({"common": {"errorCode": code, "errorMessage": "x"}, "juso": None})
