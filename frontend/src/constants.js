export const STATUS_OPTIONS = ['未検討', '候補', '見送り', '内見希望', '内見済み']
export const PROPERTY_TYPE_OPTIONS = ['新築', '中古']

export const FIELD_LABELS = {
  title: '物件名',
  property_type: '新築/中古',
  price_yen: '価格（円）',
  address: '所在地',
  station_name: '最寄駅',
  walking_minutes: '徒歩分数',
  area_sqm: '専有面積（㎡）',
  layout: '間取り',
  building_age_years: '築年数',
  floor: '階',
  total_floors: '総階数',
  management_fee_yen: '管理費（円）',
  repair_reserve_fee_yen: '修繕積立金（円）',
  source_site: '掲載サイト',
  source_url: '掲載元URL',
  latitude: '緯度',
  longitude: '経度',
  status: '検討ステータス',
  pros: '良い点',
  cons: '気になる点',
  surroundings: '周辺環境',
  monthly_cost_memo: '月額メモ（ローン・管理費込み）',
  viewing_memo: '内見メモ',
  memo: 'その他メモ',
}

export function formatYen(yen) {
  if (yen === null || yen === undefined) return '-'
  return `${(yen / 10000).toLocaleString()}万円`
}

export function formatNumber(n, unit = '') {
  if (n === null || n === undefined) return '-'
  return `${n.toLocaleString()}${unit}`
}
