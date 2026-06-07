import { useEffect, useRef } from 'react'
import { formatYen, formatNumber } from '../constants'

function buildInfoContent(p) {
  return `
    <div class="info-window-content">
      <h3>${p.title}</h3>
      <div>${p.property_type} / ${formatYen(p.price_yen)}</div>
      <div>所在地: ${p.address}</div>
      <div>最寄駅: ${p.station_name || '-'} 徒歩${formatNumber(p.walking_minutes, '分')}</div>
      <div>専有面積: ${formatNumber(p.area_sqm, '㎡')} / 間取り: ${p.layout || '-'}</div>
      <div>築年数: ${formatNumber(p.building_age_years, '年')}</div>
      <div>管理費: ${formatYen(p.management_fee_yen)} / 修繕積立金: ${formatYen(p.repair_reserve_fee_yen)}</div>
      <div>㎡単価: ${p.price_per_sqm ? formatNumber(Math.round(p.price_per_sqm)) + '円/㎡' : '-'}</div>
      <div>坪単価: ${p.price_per_tsubo ? formatNumber(Math.round(p.price_per_tsubo)) + '円/坪' : '-'}</div>
      ${p.source_url ? `<div><a href="${p.source_url}" target="_blank" rel="noopener noreferrer">掲載元ページを見る</a></div>` : ''}
    </div>
  `
}

export default function MapView({ apiKey, properties, onMarkerClick }) {
  const mapDiv = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])
  const infoWindowRef = useRef(null)

  useEffect(() => {
    if (!apiKey) return
    if (window.google && window.google.maps) {
      initMap()
      return
    }
    const existing = document.getElementById('google-maps-script')
    if (existing) {
      existing.addEventListener('load', initMap)
      return
    }
    const script = document.createElement('script')
    script.id = 'google-maps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.onload = initMap
    document.head.appendChild(script)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey])

  function initMap() {
    if (mapRef.current || !mapDiv.current) return
    mapRef.current = new window.google.maps.Map(mapDiv.current, {
      center: { lat: 35.6812, lng: 139.7671 },
      zoom: 12,
    })
    infoWindowRef.current = new window.google.maps.InfoWindow()
    renderMarkers()
  }

  function clearMarkers() {
    markersRef.current.forEach((m) => m.setMap(null))
    markersRef.current = []
  }

  function renderMarkers() {
    if (!mapRef.current) return
    clearMarkers()
    const bounds = new window.google.maps.LatLngBounds()
    properties.forEach((p) => {
      const marker = new window.google.maps.Marker({
        position: { lat: p.latitude, lng: p.longitude },
        map: mapRef.current,
        title: p.title,
      })
      marker.addListener('click', () => {
        infoWindowRef.current.setContent(buildInfoContent(p))
        infoWindowRef.current.open(mapRef.current, marker)
        if (onMarkerClick) onMarkerClick(p)
      })
      markersRef.current.push(marker)
      bounds.extend(marker.getPosition())
    })
    if (properties.length > 0) {
      mapRef.current.fitBounds(bounds)
    }
  }

  useEffect(() => {
    if (mapRef.current) renderMarkers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [properties])

  if (!apiKey) {
    return (
      <div className="map-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>GOOGLE_MAPS_API_KEY が設定されていないため地図を表示できません。<br />
          バックエンドの環境変数を設定してください。</p>
      </div>
    )
  }

  return (
    <div className="map-container">
      <div id="map" ref={mapDiv}></div>
    </div>
  )
}
