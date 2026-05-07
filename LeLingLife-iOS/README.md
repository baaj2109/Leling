# 樂齡生活享老平台 — iOS App (SwiftUI)

會員端 MVP，對接 `../leling-backend` 提供的 NestJS API。

## 啟動

1. 先啟動後端：

   ```bash
   cd ../leling-backend
   npm install
   npm run start:dev
   ```

   後端會聽在 `http://localhost:3000/api`。

2. 開啟 Xcode 專案：

   ```bash
   open LeLingLife.xcodeproj
   ```

   選擇任一 iOS Simulator → ⌘R。

   > 若 Simulator 跑不起來，到 Xcode > Settings > Components 下載對應的 iOS Simulator runtime。

3. 在 App 裡的「我的 → 設定 → 後端位址」可以即時改 base URL（例如改成你電腦的 LAN IP，讓實機連得到）。

## 重新產生 Xcode 專案

專案是用 [`xcodegen`](https://github.com/yonaskolb/XcodeGen) 從 `project.yml` 產生的，加檔案後重跑：

```bash
xcodegen generate
```

## 結構

```
LeLingLife/
├── LeLingLifeApp.swift          # @main，注入 LocaleManager / AppState
├── Models/DomainModels.swift    # Codable 對應後端 JSON
├── Services/
│   ├── APIClient.swift          # async/await + URLSession，可換 baseURL
│   └── AppState.swift           # @MainActor ObservableObject store
├── Localization/
│   ├── LocaleManager.swift      # 三語切換，從各 lproj 取字串
│   ├── zh-Hant.lproj/Localizable.strings
│   ├── zh-Hans.lproj/Localizable.strings
│   └── en.lproj/Localizable.strings
└── Views/
    ├── RootView.swift           # TabView (5 tabs)
    ├── HomeView.swift           # 首頁：問候、錢包、本週建議、七大維度
    ├── ServiceMarketView.swift  # 服務超市 + 詳情
    ├── RecommendationView.swift # 規劃師建議清單，會員逐項勾選 + 一鍵確認
    ├── WalletView.swift         # 餘額、交易、儲值（自行/親情付）
    └── ProfileView.swift        # 會員資料 + 設定 (語言切換、後端位址)
```

## 三語切換

`LocaleManager` 用 `Bundle.main.path(forResource: ...lproj)` 直接從對應 lproj 取字串，所以切換不需要重啟 App；後端回傳的 `LocalizedString` 結構 (`{ "zh-Hant", "zh-Hans", "en" }`) 由 `LocaleManager.pick(_:)` 依當前語系挑欄位。

## 後端 API

見 `../leling-backend/README.md`。
