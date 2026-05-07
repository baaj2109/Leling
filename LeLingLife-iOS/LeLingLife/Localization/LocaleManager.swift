import Foundation
import SwiftUI

enum AppLocale: String, CaseIterable, Identifiable {
    case zhHant = "zh-Hant"
    case zhHans = "zh-Hans"
    case en = "en"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .zhHant: return "繁體中文"
        case .zhHans: return "简体中文"
        case .en: return "English"
        }
    }
}

final class LocaleManager: ObservableObject {
    static let shared = LocaleManager()

    private static let storageKey = "app.locale"

    @Published var localeId: String {
        didSet { UserDefaults.standard.set(localeId, forKey: Self.storageKey) }
    }

    private init() {
        let stored = UserDefaults.standard.string(forKey: Self.storageKey)
        let candidate = stored ?? Self.systemDefault()
        self.localeId = AppLocale(rawValue: candidate)?.rawValue ?? AppLocale.zhHant.rawValue
    }

    private static func systemDefault() -> String {
        let preferred = Locale.preferredLanguages.first ?? "zh-Hant"
        if preferred.hasPrefix("zh-Hans") || preferred.hasPrefix("zh-CN") {
            return AppLocale.zhHans.rawValue
        }
        if preferred.hasPrefix("zh") { return AppLocale.zhHant.rawValue }
        if preferred.hasPrefix("en") { return AppLocale.en.rawValue }
        return AppLocale.zhHant.rawValue
    }

    var current: AppLocale {
        AppLocale(rawValue: localeId) ?? .zhHant
    }

    func setLocale(_ locale: AppLocale) {
        guard locale.rawValue != localeId else { return }
        localeId = locale.rawValue
    }

    /// Look up a localized string from the correct .lproj bundle so that
    /// in-app switching takes effect immediately (NSLocalizedString reads
    /// only the system locale at launch).
    func string(_ key: String) -> String {
        guard
            let path = Bundle.main.path(forResource: localeId, ofType: "lproj"),
            let bundle = Bundle(path: path)
        else {
            return NSLocalizedString(key, comment: "")
        }
        return bundle.localizedString(forKey: key, value: key, table: nil)
    }
}

/// Convenience reader for keys: `L10n("home.title")`.
struct L10n: View {
    @EnvironmentObject private var locale: LocaleManager
    private let key: String
    init(_ key: String) { self.key = key }
    var body: some View { Text(locale.string(key)) }
}

extension LocaleManager {
    /// Pick the right field out of a server-supplied multilingual record.
    func pick(_ trio: LocalizedTrio) -> String {
        switch current {
        case .zhHant: return trio.zhHant
        case .zhHans: return trio.zhHans
        case .en: return trio.en
        }
    }
}
