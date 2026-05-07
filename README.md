# 樂齡生活享老平台 — MVP

根據 `note.txt` 的產品規劃，分四個元件，視覺風格參考 Club Tourism（暖橘 + 深藍 + 米白）。

| 目錄 | 角色 | 技術 |
| --- | --- | --- |
| `leling-backend/` | REST API + 資料層 | NestJS + Firebase Firestore |
| `LeLingLife-iOS/` | 會員端 iOS App | SwiftUI（iOS 17+） |
| `leling-client/` | 會員端網頁版 | Next.js 15 App Router + TypeScript |
| `leling-admin/` | 內部管理後台 | Next.js 15 App Router + TypeScript |

```
                       leling-admin   leling-client   LeLingLife-iOS
                       (Next:3001)    (Next:3002)     (SwiftUI)
                            \             |              /
                             \            |             /
                              ▼           ▼            ▼
                       ┌─────────────────────────────────────┐
                       │    leling-backend  (Nest:3000)      │
                       └─────────────────────────────────────┘
                                          │
                                          ▼
                              ┌──────────────────────┐
                              │ Firestore (Emulator) │
                              │ 127.0.0.1:8080       │
                              └──────────────────────┘
```

## 一鍵啟動

```bash
make doctor      # 確認 node / java / firebase / xcodegen 就緒
make install     # 第一次安裝 backend + admin + client 依賴
make run         # 編譯後啟動 emulator + 後端 + 後台 + 會員網頁
make ios         # 重產 Xcode 專案並打開
make stop        # 結束所有服務
make clean       # 刪 build 與 node_modules
make help        # 看全部指令
```

四個 port：

- `:3000` — Backend API (`/api/*`)
- `:3001` — Admin 後台
- `:3002` — Client 會員網頁
- `:4000` — Firestore Emulator UI（debug 用）

## 畫面預覽

### 會員端 Web (`leling-client`, port 3002)

| 登入 | 首頁（暖橘 hero） |
| --- | --- |
| ![Login](docs/screenshots/client-login.png) | ![Home](docs/screenshots/client-home.png) |

| 服務超市 | 活動列表 |
| --- | --- |
| ![Services](docs/screenshots/client-services.png) | ![Events](docs/screenshots/client-events.png) |

| 發起活動 | 我的訂單 |
| --- | --- |
| ![New event](docs/screenshots/client-events-new.png) | ![Orders](docs/screenshots/client-orders.png) |

| 錢包 | 我的 |
| --- | --- |
| ![Wallet](docs/screenshots/client-wallet.png) | ![Profile](docs/screenshots/client-profile.png) |

#### 手機尺寸（同一份程式自動切換 bottom nav）

<p align="center">
  <img src="docs/screenshots/client-home-mobile.png" alt="Mobile home" width="280" />
  <img src="docs/screenshots/client-events-mobile.png" alt="Mobile events" width="280" />
</p>

### 管理後台 (`leling-admin`, port 3001)

| 服務管理 | 特集管理 |
| --- | --- |
| ![Admin services](docs/screenshots/admin-services.png) | ![Admin collections](docs/screenshots/admin-collections.png) |

| 活動管理（可強制編輯／刪除） | 會員管理 |
| --- | --- |
| ![Admin events](docs/screenshots/admin-events.png) | ![Admin users](docs/screenshots/admin-users.png) |

| 系統選單（catalog 編輯維度／等級／狀態） |
| --- |
| ![Admin catalog](docs/screenshots/admin-catalog.png) |

> 截圖由 `tools/screenshots/screenshot.js` 自動產生，跑 `make run` 後在 `tools/screenshots/` 跑 `npm i && npm run shoot` 即可重產。

## 各端能做什麼

**會員端（iOS / Web）— 兩端功能對齊**
- **登入 / 註冊**：JWT-based，token 存在 localStorage（web）/ UserDefaults（iOS）
- 首頁：個人化問候、Hero banner + 快捷連結、本週規劃師建議、精選特集橫向滾動、七大維度入口
- 服務超市：篩選 + 大卡片（圖示色塊 + 標籤 + 價格）
- 特集：跨維度的主題集合（如「慢遊溫泉特集」「本週居家關懷」）
- 服務詳情 → **預約頁**（建立訂單）→ 訂單成功頁
- **訂單管理**：查看自己的所有預約、可取消 pending 訂單
- **發起活動**（會員自發）：列表 / 詳情 / 報名 / 取消報名；主辦人可編輯 / 取消 / 刪除自己的活動；八種分類（散步、讀書會、聚餐、運動、學習、聯誼、旅遊、其他）
- 建議清單：規劃師代勾選的項目 → 一鍵確認 → 確認頁
- 錢包：餘額、交易紀錄、儲值（自行 / 親情付）
- 我的：會員資料、編輯個資、語言切換、登出

**Demo 帳號**：`demo@leling.local` / `demo1234`（首次啟動 emulator 時自動 seed）

**Admin 後台**
- 服務管理：CRUD + 標籤（tags）+ 主題色
- 特集管理：CRUD + 勾選包含的服務
- **活動管理**：列出所有會員自發活動、可**強制編輯**（無視主辦人）任何欄位與狀態、**強制刪除**違規活動
- 會員管理：編輯個資、會員等級、錢包餘額、年費到期日
- 建議清單：建立、改 header、加減項目、改狀態
- 系統選單（catalog）：編輯七大維度的標籤 / 顏色 / 圖示、會員等級標籤、清單狀態標籤

## Club Tourism 風格元素

- **配色**：暖橘 `#E94E1B` 為主（CTA、品牌）、深藍 `#1F3554` 為文字、米白 `#FAF6EE` 為底
- **卡片**：圖文並重，上方為色塊或圖示，下方為標題 / 描述 / 標籤 / 價格
- **特集（テーマ）**：Club Tourism 主導覽方式，跨類別主題集合
- **大字體**：適老化保留，標題 26-30pt，內文 16-17pt
- **柔和陰影**、**圓角 16-22**

## 切換到真實 Firebase

`leling-backend/README.md` 有詳細步驟。把 `GOOGLE_APPLICATION_CREDENTIALS` 設好、不設 `FIRESTORE_EMULATOR_HOST` 就會走真 Firestore。

## MVP 邊界

- 沒有真實第三方串接（美團、京東健康等）
- 沒有支付閘道（錢包儲值是模擬的）
- 沒有家屬端小程序（不過子女可以直接用會員網頁的「親情付」儲值）
- Admin 後台沒有登入閘（純本地部署，靠 network 隔離保護）
