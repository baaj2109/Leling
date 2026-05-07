# 樂齡生活享老平台 — 後端 (NestJS + Firestore)

## 啟動（本地開發 / 用 Firestore Emulator）

需要 **Java 21+**（emulator 用）。先一次性裝 Firebase CLI：

```bash
npm install -g firebase-tools
```

接下來兩個 terminal：

```bash
# Terminal A — Firestore Emulator
cd leling-backend
npm run emulator        # listens on 127.0.0.1:8080, UI on http://127.0.0.1:4000
```

```bash
# Terminal B — NestJS 後端
cd leling-backend
npm install             # 第一次
npm run dev             # FIRESTORE_EMULATOR_HOST 已注入
```

第一次啟動會自動 seed（mock 資料寫入 emulator），之後就跑 emulator 內的資料。要重置就停 emulator、重啟即可（emulator 預設不持久化）。

要持久化 emulator 資料：

```bash
firebase emulators:start --only firestore --import=./firebase-data --export-on-exit=./firebase-data
```

## 啟動（連真實 Firebase）

1. 在 Firebase Console 建立專案並啟用 Firestore。
2. 下載 service account JSON。
3. 設定環境變數：

   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
   export FIREBASE_PROJECT_ID=your-project-id
   npm run start:prod
   ```

不要設 `FIRESTORE_EMULATOR_HOST` 即會走真 Firestore。第一次啟動會偵測到 `users` collection 是空的並 seed 種子資料；要避免就先在 Firestore 手動建立任何 `users` 文件。

## API

### 會員端

| Method | Path | 說明 |
| --- | --- | --- |
| GET | `/api/users/me` | 目前會員 |
| GET | `/api/services?dimension=...` | 服務列表（可篩維度） |
| GET | `/api/services/dimensions` | 七大維度與服務數量 |
| GET | `/api/services/:id` | 服務詳情 |
| GET | `/api/recommendations/current` | 當期建議清單 |
| PATCH | `/api/recommendations/items/:itemId` | 切換項目勾選（iOS app 用） |
| POST | `/api/recommendations/confirm` | 會員確認當期清單 |
| GET | `/api/wallet` | 餘額 + 交易紀錄 |
| POST | `/api/wallet/topup` | 儲值 `{ amount, source? }` |

### 後台 (Admin) 端

| Method | Path | 說明 |
| --- | --- | --- |
| POST | `/api/services` | 新增服務 |
| PATCH | `/api/services/:id` | 編輯服務 |
| DELETE | `/api/services/:id` | 刪除服務 |
| GET | `/api/users` | 列出所有會員 |
| GET | `/api/users/:id` | 取得會員 |
| PATCH | `/api/users/:id` | 編輯會員 |
| GET | `/api/recommendations` | 列出所有建議清單 |
| GET | `/api/recommendations/:id` | 取得清單 |
| POST | `/api/recommendations` | 新增清單 |
| PATCH | `/api/recommendations/:id` | 編輯清單 header（週次／規劃師／狀態） |
| DELETE | `/api/recommendations/:id` | 刪除清單 |
| POST | `/api/recommendations/:id/items` | 新增項目 |
| PATCH | `/api/recommendations/:id/items/:itemId` | 切換項目勾選 |
| DELETE | `/api/recommendations/:id/items/:itemId` | 刪除項目 |

## 多語

所有面向使用者的字串以 `LocalizedString` 結構回傳：

```json
{ "zh-Hant": "...", "zh-Hans": "...", "en": "..." }
```

iOS 與後台都依當前語系挑欄位。

## Firestore 結構

```
users/{userId}                            ← User 文件
users/{userId}/transactions/{txId}        ← 交易子集合
services/{serviceId}                      ← Service 文件
recommendations/{recId}                   ← Recommendation 文件 (items 為內嵌陣列)
```
