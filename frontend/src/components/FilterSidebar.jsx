import { useState } from 'react'
import { STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from '../constants'

const EMPTY = {
  station_name: '',
  walking_minutes_max: '',
  price_min: '',
  price_max: '',
  area_min: '',
  area_max: '',
  property_type: '',
  building_age_max: '',
  status: '',
}

export default function FilterSidebar({ onApply }) {
  const [filters, setFilters] = useState(EMPTY)

  const update = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }))

  const apply = () => onApply(filters)
  const reset = () => {
    setFilters(EMPTY)
    onApply(EMPTY)
  }

  return (
    <div className="sidebar">
      <h2>検索・絞り込み</h2>

      <label>駅名</label>
      <input value={filters.station_name} onChange={update('station_name')} placeholder="例: 渋谷" />

      <label>徒歩分数（以内）</label>
      <input type="number" value={filters.walking_minutes_max} onChange={update('walking_minutes_max')} />

      <label>価格（万円）</label>
      <div className="row">
        <input type="number" placeholder="下限" value={filters.price_min ? filters.price_min / 10000 : ''}
          onChange={(e) => setFilters((f) => ({ ...f, price_min: e.target.value ? Number(e.target.value) * 10000 : '' }))} />
        <input type="number" placeholder="上限" value={filters.price_max ? filters.price_max / 10000 : ''}
          onChange={(e) => setFilters((f) => ({ ...f, price_max: e.target.value ? Number(e.target.value) * 10000 : '' }))} />
      </div>

      <label>専有面積（㎡）</label>
      <div className="row">
        <input type="number" placeholder="下限" value={filters.area_min} onChange={update('area_min')} />
        <input type="number" placeholder="上限" value={filters.area_max} onChange={update('area_max')} />
      </div>

      <label>新築/中古</label>
      <select value={filters.property_type} onChange={update('property_type')}>
        <option value="">指定なし</option>
        {PROPERTY_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>

      <label>築年数（以内）</label>
      <input type="number" value={filters.building_age_max} onChange={update('building_age_max')} />

      <label>検討ステータス</label>
      <select value={filters.status} onChange={update('status')}>
        <option value="">指定なし</option>
        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      <button className="apply" onClick={apply}>絞り込む</button>
      <button className="reset" onClick={reset}>リセット</button>
    </div>
  )
}
