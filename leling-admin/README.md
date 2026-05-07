# 樂齡生活享老平台 — 管理後台 (Next.js)

純前端 admin 後台，以 Next.js 15 App Router + TypeScript 撰寫，所有資料操作都打 `leling-backend` 的 REST API。

## 啟動

```bash
# 先確保後端與 Firestore emulator 已跑起來（見 ../leling-backend/README.md）
cd leling-admin
npm install      # 第一次
npm run dev      # http://localhost:3001
```

如果後端不在預設位置，建立 `.env.local`：

```
NEXT_PUBLIC_API_BASE_URL=http://192.168.1.10:3000/api
```

## 功能

| 頁面 | 內容 |
| --- | --- |
| `/services` | 服務列表（按維度過濾），可新增 / 編輯 / 刪除 |
| `/services/new` | 新增服務（含三語名稱、說明、提供商） |
| `/services/[id]` | 編輯既有服務 |
| `/users` | 會員列表 |
| `/users/[id]` | 編輯會員資料、會員等級、錢包餘額、年費到期日 |
| `/recommendations` | 建議清單列表 |
| `/recommendations/new` | 建立新清單（指定週次與規劃師） |
| `/recommendations/[id]` | 編輯清單：改 header、加減項目、切換勾選 |

## 三語編輯

`name`、`description`、`provider`、`plannerNote` 等多語欄位都用 `LocalizedTrioInput` 元件，在同一頁編三個欄位（繁中／簡中／英文）。後端原樣存入 Firestore，iOS App 端依當前語系挑欄位顯示。

## 結構

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                  # 重新導向 /services
│   ├── globals.css
│   ├── services/{page,new/page,[id]/page}.tsx
│   ├── users/{page,[id]/page}.tsx
│   └── recommendations/{page,new/page,[id]/page}.tsx
├── components/
│   ├── Sidebar.tsx
│   ├── LocalizedTrioInput.tsx    # 三語欄位
│   └── ServiceForm.tsx           # 服務新增 / 編輯共用
└── lib/
    ├── api.ts                    # fetch wrapper
    └── types.ts                  # 與後端一致的型別
```

## 沒做的事

- 沒有登入 / 權限控管（本地後台）
- 沒有分頁 / 搜尋（資料量小）
- 錢包交易紀錄不能編輯，只能透過 `/api/wallet/topup` 端點
