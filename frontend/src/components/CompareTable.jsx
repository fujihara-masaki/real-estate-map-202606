import { useState } from 'react'
import { api } from '../api'
import { STATUS_OPTIONS, formatYen, formatNumber } from '../constants'

const COLUMNS = [
  { key: 'title', label: '物件名' },
  { key: 'property_type', label: '新築/中古' },
  { key: 'price_yen', label: '価格', sort: 'price', render: (p) => formatYen(p.price_yen) },
  { key: 'address', label: '所在地' },
  { key: 'station_name', label: '最寄駅' },
  { key: 'walking_minutes', label: '徒歩', sort: 'walking_minutes', render: (p) => formatNumber(p.walking_minutes, '分') },
  { key: 'area_sqm', label: '専有面積', render: (p) => formatNumber(p.area_sqm, '㎡') },
  { key: 'layout', label: '間取り' },
  { key: 'building_age_years', label: '築年数', render: (p) => formatNumber(p.building_age_years, '年') },
  { key: 'price_per_sqm', label: '㎡単価', sort: 'price_per_sqm', render: (p) => p.price_per_sqm ? `${Math.round(p.price_per_sqm).toLocaleString()}円` : '-' },
  { key: 'price_per_tsubo', label: '坪単価', render: (p) => p.price_per_tsubo ? `${Math.round(p.price_per_tsubo).toLocaleString()}円` : '-' },
  { key: 'management_fee_yen', label: '管理費', render: (p) => formatYen(p.management_fee_yen) },
  { key: 'repair_reserve_fee_yen', label: '修繕積立金', render: (p) => formatYen(p.repair_reserve_fee_yen) },
  { key: 'status', label: 'ステータス' },
  { key: 'source_url', label: '掲載元', render: (p) => p.source_url ? <a href={p.source_url} target="_blank" rel="noopener noreferrer">開く</a> : '-' },
]

export default function CompareTable({ properties, onSort, sortBy, sortOrder, onChanged, onEdit }) {
  const [savingId, setSavingId] = useState(null)

  const handleStatusChange = async (prop, status) => {
    setSavingId(prop.id)
    try {
      await api.updateProperty(prop.id, { status })
      onChanged()
    } finally {
      setSavingId(null)
    }
  }

  const headerClick = (col) => {
    if (!col.sort) return
    if (sortBy === col.sort) {
      onSort(col.sort, sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      onSort(col.sort, 'asc')
    }
  }

  return (
    <div className="compare-wrap">
      <table>
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th key={col.key} onClick={() => headerClick(col)}>
                {col.label}{col.sort && sortBy === col.sort ? (sortOrder === 'asc' ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
            <th>編集</th>
          </tr>
        </thead>
        <tbody>
          {properties.map((p) => (
            <tr key={p.id}>
              {COLUMNS.map((col) => (
                <td key={col.key}>
                  {col.key === 'status' ? (
                    <select value={p.status} disabled={savingId === p.id}
                      onChange={(e) => handleStatusChange(p, e.target.value)}>
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : col.render ? col.render(p) : (p[col.key] ?? '-')}
                </td>
              ))}
              <td><button className="btn-secondary" onClick={() => onEdit(p)}>編集</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {properties.length === 0 && <p style={{ marginTop: 12 }}>該当する物件がありません。</p>}
    </div>
  )
}
