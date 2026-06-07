# 不動産相場マップ（個人用）

新築・中古の分譲マンション候補を Google Map 上にピン表示し、相場の比較・検討状況の管理を行うための個人学習用 Web アプリです。
不特定多数への公開は想定していません。

## 設計方針

- SUUMO や HOME'S 等への自動巡回・大量スクレイピングは行いません。
- 物件情報はユーザーが手入力 / CSV インポート / 物件ページからコピーしたテキストの貼り付けにより登録します。
- 画像・説明文の丸ごと保存は行わず、価格や所在地などの構造化された項目のみを保持します。
- 各物件の詳細確認は「掲載元URL」を開いて元サイトで行う設計です。

## 技術構成

- Frontend: React (Vite)
- Backend: FastAPI
- DB: SQLite
- Map: Google Maps JavaScript API

## ディレクトリ構成

```
backend/   FastAPI バックエンド（API・DB）
frontend/  React フロントエンド
```

## セットアップ・起動手順

### 1. Google Maps API キーの準備

Google Cloud Console で「Maps JavaScript API」を有効化し、API キーを発行してください。

### 2. バックエンドの起動

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export GOOGLE_MAPS_API_KEY="あなたのAPIキー"
uvicorn app.main:app --reload --port 8000
```

初回起動時に `real_estate.db`（SQLite）が自動作成され、サンプルデータ10件が登録されます。

### 3. フロントエンドの起動

別ターミナルで:

```bash
cd frontend
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開いてください（API へのリクエストは Vite のプロキシ経由で `http://localhost:8000` に転送されます）。

## 主な機能

1. **物件登録**: 手入力フォーム / CSV インポート / 物件概要テキスト貼り付け（簡易自動入力）/ 掲載元URL登録
2. **地図表示**: Google Map 上に Marker を表示し、クリックで物件情報を InfoWindow に表示
3. **検索・絞り込み**: 駅名・徒歩分数・価格帯・専有面積帯・新築/中古・築年数・検討ステータス
4. **比較一覧**: 表形式表示、㎡単価・坪単価の自動計算、価格/徒歩分数/㎡単価でのソート、検討ステータスの変更
5. **メモ機能**: 良い点・気になる点・周辺環境・月額メモ・内見メモ

## CSV インポート形式

必須列: `title, property_type, price_yen, address, latitude, longitude`

その他、`station_name, walking_minutes, area_sqm, layout, building_age_years, floor, total_floors,
management_fee_yen, repair_reserve_fee_yen, source_site, source_url, status, pros, cons, surroundings,
monthly_cost_memo, viewing_memo, memo` などの列も DB のカラム名と同じ名前で指定できます。

サンプル CSV: `backend/sample_import.csv`

## 物件概要テキスト貼り付けについて

物件ページからコピーしたテキストを貼り付けると、「価格」「所在地」「最寄駅」「専有面積」など、
よくある記載パターンに一致する項目だけを抽出してフォームに自動入力します（テキスト全文は保存しません）。
抽出されなかった項目は手動で入力してください。

## DB テーブル（properties）

`id, title, property_type, price_yen, address, station_name, walking_minutes, area_sqm, layout,
building_age_years, floor, total_floors, management_fee_yen, repair_reserve_fee_yen, source_site,
source_url, latitude, longitude, status, pros, cons, surroundings, monthly_cost_memo, viewing_memo,
memo, created_at, updated_at`
