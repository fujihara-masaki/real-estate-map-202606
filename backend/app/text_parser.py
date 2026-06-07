"""物件ページからコピーしたテキストの簡易パーサー。

サイト全体を保存するのではなく、よくある記載パターンから
価格・所在地・最寄駅・専有面積などの構造化項目を抽出するだけに留める。
"""
import re
from typing import Optional

PATTERNS = {
    "price_yen": [
        r"価格[:：\s]*([\d,]+)\s*万円",
    ],
    "address": [
        r"所在地[:：\s]*([^\n]+)",
    ],
    "station_name": [
        r"(?:最寄駅|交通)[:：\s]*([^\s\n、,]+?駅)",
    ],
    "walking_minutes": [
        r"徒歩\s*(\d+)\s*分",
    ],
    "area_sqm": [
        r"専有面積[:：\s]*([\d.]+)\s*(?:m2|㎡|平米)",
    ],
    "layout": [
        r"間取り[:：\s]*([0-9A-Za-zＳ-Ｚ\+]+(?:LDK|DK|K|R|SLDK)?)",
    ],
    "building_age_years": [
        r"築\s*(\d+)\s*年",
    ],
    "floor": [
        r"(\d+)\s*階\s*/",
    ],
    "total_floors": [
        r"/\s*(\d+)\s*階建",
    ],
    "management_fee_yen": [
        r"管理費[:：\s]*([\d,]+)\s*円",
    ],
    "repair_reserve_fee_yen": [
        r"修繕積立金[:：\s]*([\d,]+)\s*円",
    ],
    "title": [
        r"^([^\n]+)",
    ],
}


def _to_int(s: str) -> Optional[int]:
    try:
        return int(s.replace(",", ""))
    except (ValueError, AttributeError):
        return None


def parse_property_text(text: str) -> dict:
    result: dict = {}
    for field, patterns in PATTERNS.items():
        for pat in patterns:
            m = re.search(pat, text, re.MULTILINE)
            if m:
                value = m.group(1).strip()
                if field == "price_yen":
                    num = _to_int(value)
                    result[field] = num * 10000 if num is not None else None
                elif field in (
                    "walking_minutes",
                    "building_age_years",
                    "floor",
                    "total_floors",
                    "management_fee_yen",
                    "repair_reserve_fee_yen",
                ):
                    result[field] = _to_int(value)
                elif field == "area_sqm":
                    try:
                        result[field] = float(value)
                    except ValueError:
                        result[field] = None
                else:
                    result[field] = value
                break
    return result
