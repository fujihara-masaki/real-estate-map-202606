from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from sqlalchemy.sql import func

from .database import Base


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    property_type = Column(String, nullable=False)  # "新築" or "中古"
    price_yen = Column(Integer, nullable=False)
    address = Column(String, nullable=False)
    station_name = Column(String)
    walking_minutes = Column(Integer)
    area_sqm = Column(Float)
    layout = Column(String)
    building_age_years = Column(Integer)
    floor = Column(Integer)
    total_floors = Column(Integer)
    management_fee_yen = Column(Integer)
    repair_reserve_fee_yen = Column(Integer)
    source_site = Column(String)
    source_url = Column(String)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    status = Column(String, default="未検討")  # 未検討/候補/見送り/内見希望/内見済み
    pros = Column(Text)
    cons = Column(Text)
    surroundings = Column(Text)
    monthly_cost_memo = Column(Text)
    viewing_memo = Column(Text)
    memo = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
