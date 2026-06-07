import { useEffect, useState, useCallback } from 'react'
import { api } from './api'
import FilterSidebar from './components/FilterSidebar'
import MapView from './components/MapView'
import CompareTable from './components/CompareTable'
import PropertyModal from './components/PropertyModal'
import CsvImportModal from './components/CsvImportModal'

export default function App() {
  const [view, setView] = useState('map') // 'map' | 'compare'
  const [apiKey, setApiKey] = useState('')
  const [filters, setFilters] = useState({})
  const [properties, setProperties] = useState([])
  const [sortBy, setSortBy] = useState(null)
  const [sortOrder, setSortOrder] = useState('asc')
  const [editingProperty, setEditingProperty] = useState(null)
  const [showCsvModal, setShowCsvModal] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getConfig().then((c) => setApiKey(c.google_maps_api_key)).catch(() => {})
  }, [])

  const load = useCallback(() => {
    const params = { ...filters }
    if (sortBy) {
      params.sort_by = sortBy
      params.sort_order = sortOrder
    }
    api.listProperties(params).then(setProperties).catch((e) => setError(e.message))
  }, [filters, sortBy, sortOrder])

  useEffect(() => { load() }, [load])

  const handleSort = (by, order) => {
    setSortBy(by)
    setSortOrder(order)
  }

  const handleSaved = () => {
    setEditingProperty(null)
    load()
  }

  return (
    <div className="app">
      <header className="header">
        <h1>不動産相場マップ（個人用）</h1>
        <nav>
          <button className={view === 'map' ? 'active' : ''} onClick={() => setView('map')}>地図表示</button>
          <button className={view === 'compare' ? 'active' : ''} onClick={() => setView('compare')}>比較一覧</button>
          <button onClick={() => setEditingProperty({})}>＋ 物件登録</button>
          <button onClick={() => setShowCsvModal(true)}>CSVインポート</button>
        </nav>
      </header>

      {error && <p style={{ color: 'crimson', padding: '4px 16px' }}>{error}</p>}

      <div className="main">
        <FilterSidebar onApply={setFilters} />
        {view === 'map' ? (
          <MapView apiKey={apiKey} properties={properties} onMarkerClick={() => {}} />
        ) : (
          <CompareTable
            properties={properties}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
            onChanged={load}
            onEdit={setEditingProperty}
          />
        )}
      </div>

      {editingProperty !== null && (
        <PropertyModal
          property={editingProperty.id ? editingProperty : null}
          onClose={() => setEditingProperty(null)}
          onSaved={handleSaved}
        />
      )}

      {showCsvModal && (
        <CsvImportModal onClose={() => setShowCsvModal(false)} onImported={load} />
      )}
    </div>
  )
}
