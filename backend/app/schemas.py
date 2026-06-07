from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class PropertyBase(BaseModel):
    title: str
    property_type: str
    price_yen: int
    address: str
    station_name: Optional[str] = None
    walking_minutes: Optional[int] = None
    area_sqm: Optional[float] = None
    layout: Optional[str] = None
    building_age_years: Optional[int] = None
    floor: Optional[int] = None
    total_floors: Optional[int] = None
    management_fee_yen: Optional[int] = None
    repair_reserve_fee_yen: Optional[int] = None
    source_site: Optional[str] = None
    source_url: Optional[str] = None
    latitude: float
    longitude: float
    status: Optional[str] = "未検討"
    pros: Optional[str] = None
    cons: Optional[str] = None
    surroundings: Optional[str] = None
    monthly_cost_memo: Optional[str] = None
    viewing_memo: Optional[str] = None
    memo: Optional[str] = None


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    title: Optional[str] = None
    property_type: Optional[str] = None
    price_yen: Optional[int] = None
    address: Optional[str] = None
    station_name: Optional[str] = None
    walking_minutes: Optional[int] = None
    area_sqm: Optional[float] = None
    layout: Optional[str] = None
    building_age_years: Optional[int] = None
    floor: Optional[int] = None
    total_floors: Optional[int] = None
    management_fee_yen: Optional[int] = None
    repair_reserve_fee_yen: Optional[int] = None
    source_site: Optional[str] = None
    source_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: Optional[str] = None
    pros: Optional[str] = None
    cons: Optional[str] = None
    surroundings: Optional[str] = None
    monthly_cost_memo: Optional[str] = None
    viewing_memo: Optional[str] = None
    memo: Optional[str] = None


class PropertyOut(PropertyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    price_per_sqm: Optional[float] = None
    price_per_tsubo: Optional[float] = None


class ParsedText(BaseModel):
    text: str
