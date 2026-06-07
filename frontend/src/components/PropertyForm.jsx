import { useState } from 'react'
import { api } from '../api'
import { STATUS_OPTIONS, PROPERTY_TYPE_OPTIONS } from '../constants'

const EMPTY_FORM = {
  title: '', property_type: '中古', price_yen: '', address: '',
  station_name: '', walking_minutes: '', area_sqm: '', layout: '',
  building_age_years: '', floor: '', total_floors: '',
  management_fee_yen: '', repair_reserve_fee_yen: '',
  source_site: '', source_url: '', latitude: '', longitude: '',
  status: '未検討', pros: '', cons: '', surroundings: '',
  monthly_cost_memo: '', viewing_memo: '', memo: '',
}

const NUMERIC_KEYS = [
  'price_yen', 'walking_minutes', 'area_sqm', 'building_age_years',
  'floor', 'total_floors', 'management_fee_yen', 'repair_reserve_fee_yen',
  'latitude', 'longitude',
]

export default function PropertyForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(() => {
    if (!initial) return EMPTY_FORM
    const f = { ...EMPTY_FORM }
    Object.keys(EMPTY_FORM).forEach((k) => {
      if (initial[k] !== undefined && initial[k] !== null) f[k] = initial[k]
    })
    return f
  })
  const [pasteText, setPasteText] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleParse = async () => {
    if (!pasteText.trim()) return
    try {
      const parsed = await api.parseText(pasteText)
      setForm((f) => ({ ...f, ...Object.fromEntries(Object.entries(parsed).map(([k, v]) => [k, v ?? f[k]])) }))
    } catch (e) {
      setError(e.message)
    }
  }

  const buildPayload = () => {
    const payload = {}
    Object.entries(form).forEach(([k, v]) => {
      if (v === '' ) {
        payload[k] = null
      } else if (NUMERIC_KEYS.includes(k)) {
        const num = Number(v)
        payload[k] = Number.isNaN(num) ? null : num
      } else {
        payload[k] = v
      }
    })
    return payload
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.title || !form.address || form.price_yen === '' || form.latitude === '' || form.longitude === '') {
      setError('物件名・所在地・価格・緯度・経度は必須です')
      return
    }
    setSaving(true)
    try {
      const payload = buildPayload()
      let saved
      if (initial && initial.id) {
        saved = await api.updateProperty(initial.id, payload)
      } else {
        saved = await api.createProperty(payload)
      }
      onSaved(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="full" style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 12, color: '#555' }}>物件概要テキスト貼り付け（自動入力を試みます。サイト全文の保存は行いません）</label>
        <textarea rows={4} style={{ width: '100%' }} value={pasteText} onChange={(e) => setPasteText(e.target.value)}
          placeholder="物件ページからコピーしたテキストを貼り付けて「自動入力」を押してください" />
        <button type="button" className="btn-secondary" onClick={handleParse} style={{ marginTop: 6 }}>自動入力を試す</button>
      </div>

      <div className="form-grid">
        <label className="full">物件名 *
          <input value={form.title} onChange={update('title')} required />
        </label>
        <label>新築/中古 *
          <select value={form.property_type} onChange={update('property_type')}>
            {PROPERTY_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label>価格（円）*
          <input type="number" value={form.price_yen} onChange={update('price_yen')} required />
        </label>
        <label className="full">所在地 *
          <input value={form.address} onChange={update('address')} required />
        </label>
        <label>緯度 *
          <input type="number" step="any" value={form.latitude} onChange={update('latitude')} required />
        </label>
        <label>経度 *
          <input type="number" step="any" value={form.longitude} onChange={update('longitude')} required />
        </label>
        <label>最寄駅
          <input value={form.station_name} onChange={update('station_name')} />
        </label>
        <label>徒歩分数
          <input type="number" value={form.walking_minutes} onChange={update('walking_minutes')} />
        </label>
        <label>専有面積（㎡）
          <input type="number" step="any" value={form.area_sqm} onChange={update('area_sqm')} />
        </label>
        <label>間取り
          <input value={form.layout} onChange={update('layout')} />
        </label>
        <label>築年数
          <input type="number" value={form.building_age_years} onChange={update('building_age_years')} />
        </label>
        <label>階 / 総階数
          <span className="row" style={{ display: 'flex', gap: 6 }}>
            <input type="number" value={form.floor} onChange={update('floor')} />
            <input type="number" value={form.total_floors} onChange={update('total_floors')} />
          </span>
        </label>
        <label>管理費（円）
          <input type="number" value={form.management_fee_yen} onChange={update('management_fee_yen')} />
        </label>
        <label>修繕積立金（円）
          <input type="number" value={form.repair_reserve_fee_yen} onChange={update('repair_reserve_fee_yen')} />
        </label>
        <label>掲載サイト
          <input value={form.source_site} onChange={update('source_site')} />
        </label>
        <label>掲載元URL
          <input value={form.source_url} onChange={update('source_url')} placeholder="https://..." />
        </label>
        <label>検討ステータス
          <select value={form.status} onChange={update('status')}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>

        <label className="full">良い点
          <textarea rows={2} value={form.pros} onChange={update('pros')} />
        </label>
        <label className="full">気になる点
          <textarea rows={2} value={form.cons} onChange={update('cons')} />
        </label>
        <label className="full">周辺環境
          <textarea rows={2} value={form.surroundings} onChange={update('surroundings')} />
        </label>
        <label className="full">月額メモ（ローン・管理費込み）
          <textarea rows={2} value={form.monthly_cost_memo} onChange={update('monthly_cost_memo')} />
        </label>
        <label className="full">内見メモ
          <textarea rows={2} value={form.viewing_memo} onChange={update('viewing_memo')} />
        </label>
        <label className="full">その他メモ
          <textarea rows={2} value={form.memo} onChange={update('memo')} />
        </label>
      </div>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <div className="modal-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>キャンセル</button>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? '保存中...' : '保存'}</button>
      </div>
    </form>
  )
}
