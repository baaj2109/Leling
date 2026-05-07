# 樂齡生活享老平台 — 會員端網頁 (Next.js)

iOS App 的網頁版，給沒裝 App 或子女在桌面操作的會員使用。Club Tourism 風格（暖橘 + 深藍 + 米白）。

## 啟動

```bash
# 確保後端與 Firestore emulator 已跑（見 ../leling-backend/README.md）
cd leling-client
npm install      # 第一次
npm run dev      # http://localhost:3002
```

如果後端不在預設位置，建立 `.env.local`：

```
NEXT_PUBLIC_API_BASE_URL=http://192.168.1.10:3000/api
```

## 功能（與 iOS App 對齊）

| 路徑 | 內容 |
| --- | --- |
| `/` | 首頁：Hero banner、本週建議、特集橫滑、七大維度、錢包 peek |
| `/services` | 服務超市，按維度篩選 |
| `/services/[id]` | 服務詳情，含 tags / 預約按鈕 |
| `/collections` | 特集列表（大圖卡片） |
| `/collections/[id]` | 特集詳情 + 包含的服務 |
| `/recommendation` | 本週建議清單，逐項勾選 + 一鍵確認 |
| `/wallet` | 錢包餘額 + 交易紀錄 + 儲值 sheet |
| `/profile` | 會員資料 + 語言切換 |

## 三語切換

`LocaleProvider` 用 cookie (`leling_locale`) 記住使用者語系，server-side 由 `layout.tsx` 讀 cookie 決定 `<html lang>`，client-side 由 `setLocale` 改 cookie 後立刻 re-render。

服務 / 特集從後端拿到的 `LocalizedString` 由 `pick(trio)` 依當前語系挑欄位。

## 結構

```
src/
├── app/
│   ├── layout.tsx          # LocaleProvider + TopBar + BottomNav
│   ├── globals.css         # Club Tourism palette / cards / chips
│   ├── page.tsx            # /
│   ├── services/{page,[id]/page}.tsx
│   ├── collections/{page,[id]/page}.tsx
│   ├── recommendation/page.tsx
│   ├── wallet/page.tsx
│   └── profile/page.tsx
├── components/
│   ├── TopBar.tsx          # 標題 + 語言切換
│   ├── BottomNav.tsx       # 5 分頁底部導覽
│   ├── HeroBlock.tsx       # 顏色 + emoji 取代相片
│   └── ServiceCard.tsx     # 大尺寸服務卡
├── i18n/
│   ├── dict.ts             # 三語字典
│   └── LocaleProvider.tsx  # cookie 切語系 + t() / pick()
└── lib/
    ├── api.ts              # fetch wrapper
    └── types.ts            # 與後端對齊
```
