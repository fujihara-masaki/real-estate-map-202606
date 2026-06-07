import csv
import io
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import models, schemas
from .database import Base, engine, SessionLocal, get_db
from .seed_data import SAMPLE_PROPERTIES
from .text_parser import parse_property_text

Base.metadata.create_all(bind=engine)

app = FastAPI(title="不動産相場マップ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _seed_if_empty():
    db = SessionLocal()
    try:
        if db.query(models.Property).count() == 0:
            for data in SAMPLE_PROPERTIES:
                db.add(models.Property(**data))
            db.commit()
    finally:
        db.close()


_seed_if_empty()


def _with_unit_prices(prop: models.Property) -> schemas.PropertyOut:
    out = schemas.PropertyOut.model_validate(prop)
    if prop.area_sqm and prop.area_sqm > 0:
        out.price_per_sqm = round(prop.price_yen / prop.area_sqm, 1)
        out.price_per_tsubo = round(prop.price_yen / (prop.area_sqm / 3.30578), 1)
    return out


@app.get("/api/properties", response_model=List[schemas.PropertyOut])
def list_properties(
    db: Session = Depends(get_db),
    station_name: Optional[str] = None,
    walking_minutes_max: Optional[int] = None,
    price_min: Optional[int] = None,
    price_max: Optional[int] = None,
    area_min: Optional[float] = None,
    area_max: Optional[float] = None,
    property_type: Optional[str] = None,
    building_age_max: Optional[int] = None,
    status: Optional[str] = None,
    sort_by: Optional[str] = Query(None, pattern="^(price|walking_minutes|price_per_sqm)$"),
    sort_order: Optional[str] = Query("asc", pattern="^(asc|desc)$"),
):
    q = db.query(models.Property)
    if station_name:
        q = q.filter(models.Property.station_name.ilike(f"%{station_name}%"))
    if walking_minutes_max is not None:
        q = q.filter(models.Property.walking_minutes <= walking_minutes_max)
    if price_min is not None:
        q = q.filter(models.Property.price_yen >= price_min)
    if price_max is not None:
        q = q.filter(models.Property.price_yen <= price_max)
    if area_min is not None:
        q = q.filter(models.Property.area_sqm >= area_min)
    if area_max is not None:
        q = q.filter(models.Property.area_sqm <= area_max)
    if property_type:
        q = q.filter(models.Property.property_type == property_type)
    if building_age_max is not None:
        q = q.filter(models.Property.building_age_years <= building_age_max)
    if status:
        q = q.filter(models.Property.status == status)

    items = [_with_unit_prices(p) for p in q.all()]

    if sort_by == "price":
        items.sort(key=lambda x: x.price_yen, reverse=(sort_order == "desc"))
    elif sort_by == "walking_minutes":
        items.sort(key=lambda x: (x.walking_minutes is None, x.walking_minutes or 0),
                   reverse=(sort_order == "desc"))
    elif sort_by == "price_per_sqm":
        items.sort(key=lambda x: (x.price_per_sqm is None, x.price_per_sqm or 0),
                   reverse=(sort_order == "desc"))

    return items


@app.get("/api/properties/{property_id}", response_model=schemas.PropertyOut)
def get_property(property_id: int, db: Session = Depends(get_db)):
    prop = db.get(models.Property, property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="物件が見つかりません")
    return _with_unit_prices(prop)


@app.post("/api/properties", response_model=schemas.PropertyOut, status_code=201)
def create_property(payload: schemas.PropertyCreate, db: Session = Depends(get_db)):
    prop = models.Property(**payload.model_dump())
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return _with_unit_prices(prop)


@app.put("/api/properties/{property_id}", response_model=schemas.PropertyOut)
def update_property(property_id: int, payload: schemas.PropertyUpdate, db: Session = Depends(get_db)):
    prop = db.get(models.Property, property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="物件が見つかりません")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(prop, field, value)
    db.commit()
    db.refresh(prop)
    return _with_unit_prices(prop)


@app.delete("/api/properties/{property_id}", status_code=204)
def delete_property(property_id: int, db: Session = Depends(get_db)):
    prop = db.get(models.Property, property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="物件が見つかりません")
    db.delete(prop)
    db.commit()
    return None


REQUIRED_CSV_FIELDS = {"title", "property_type", "price_yen", "address", "latitude", "longitude"}
NUMERIC_FIELDS = {
    "price_yen", "walking_minutes", "building_age_years", "floor", "total_floors",
    "management_fee_yen", "repair_reserve_fee_yen",
}
FLOAT_FIELDS = {"area_sqm", "latitude", "longitude"}


@app.post("/api/properties/import-csv")
async def import_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    raw = await file.read()
    text = raw.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))

    if reader.fieldnames is None or not REQUIRED_CSV_FIELDS.issubset(set(reader.fieldnames)):
        missing = REQUIRED_CSV_FIELDS - set(reader.fieldnames or [])
        raise HTTPException(status_code=400, detail=f"CSVに必須列が不足しています: {sorted(missing)}")

    valid_columns = {c.name for c in models.Property.__table__.columns}
    created = 0
    errors: List[str] = []
    for i, row in enumerate(reader, start=2):
        try:
            data = {}
            for key, value in row.items():
                if key not in valid_columns or value is None or value == "":
                    continue
                if key in NUMERIC_FIELDS:
                    data[key] = int(float(value))
                elif key in FLOAT_FIELDS:
                    data[key] = float(value)
                else:
                    data[key] = value
            if not REQUIRED_CSV_FIELDS.issubset(data.keys()):
                raise ValueError("必須項目が空です")
            db.add(models.Property(**data))
            created += 1
        except Exception as exc:
            errors.append(f"{i}行目: {exc}")

    db.commit()
    return {"created": created, "errors": errors}


@app.post("/api/parse-text")
def parse_text(payload: schemas.ParsedText):
    return parse_property_text(payload.text)


@app.get("/api/config")
def get_config():
    import os
    return {"google_maps_api_key": os.environ.get("GOOGLE_MAPS_API_KEY", "")}
