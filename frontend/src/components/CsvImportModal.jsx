import { useState } from 'react'
import { api } from '../api'

export default function CsvImportModal({ onClose, onImported }) {
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleImport = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const res = await api.importCsv(file)
      setResult(res)
      onImported()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ width: 480 }} onClick={(e) => e.stopPropagation()}>
        <h2>CSVインポート</h2>
        <p style={{ fontSize: 13, color: '#555' }}>
          必須列: title, property_type, price_yen, address, latitude, longitude<br />
          その他の列名は DB のカラム名と同じ名前で指定できます（例: station_name, walking_minutes, area_sqm ...）。
        </p>
        <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files[0])} />
        {error && <p style={{ color: 'crimson' }}>{error}</p>}
        {result && (
          <div style={{ marginTop: 10, fontSize: 13 }}>
            <p>登録件数: {result.created}</p>
            {result.errors.length > 0 && (
              <div>
                <p style={{ color: 'crimson' }}>エラー:</p>
                <ul>{result.errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
              </div>
            )}
          </div>
        )}
        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>閉じる</button>
          <button className="btn-primary" onClick={handleImport} disabled={!file || loading}>
            {loading ? 'インポート中...' : 'インポート実行'}
          </button>
        </div>
      </div>
    </div>
  )
}
