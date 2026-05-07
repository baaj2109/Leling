import SwiftUI

@main
struct LeLingLifeApp: App {
    @StateObject private var localeManager = LocaleManager.shared
    @StateObject private var appState = AppState()

    init() {
        // Force tint to brand orange across UIKit-backed surfaces.
        UITabBar.appearance().tintColor = UIColor(Theme.brand)
        let nav = UINavigationBarAppearance()
        nav.configureWithTransparentBackground()
        nav.backgroundColor = UIColor(Theme.cream)
        nav.titleTextAttributes = [.foregroundColor: UIColor(Theme.navy)]
        nav.largeTitleTextAttributes = [.foregroundColor: UIColor(Theme.navy)]
        UINavigationBar.appearance().standardAppearance = nav
        UINavigationBar.appearance().scrollEdgeAppearance = nav
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(localeManager)
                .environmentObject(appState)
                .environment(\.locale, Locale(identifier: localeManager.localeId))
                .tint(Theme.brand)
                .background(Theme.cream.ignoresSafeArea())
                .id(localeManager.localeId)
        }
    }
}
