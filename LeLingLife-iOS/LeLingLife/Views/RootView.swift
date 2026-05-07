import SwiftUI

struct RootView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    var body: some View {
        Group {
            if appState.isAuthenticated {
                MainTabs()
            } else {
                LoginView()
            }
        }
        .task {
            // First-time fetch of catalog so login screen can show "demo hint" etc.
            // (Public data only; AppState will load full data after login.)
        }
    }
}

private struct MainTabs: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    var body: some View {
        TabView {
            HomeView()
                .tabItem { Label(locale.string("tab.home"), systemImage: "house.fill") }

            ServiceMarketView()
                .tabItem { Label(locale.string("tab.market"), systemImage: "bag.fill") }

            EventsListView()
                .tabItem { Label(locale.string("tab.events"), systemImage: "party.popper.fill") }

            OrdersView()
                .tabItem { Label(locale.string("tab.orders"), systemImage: "doc.text.fill") }

            ProfileView()
                .tabItem { Label(locale.string("tab.profile"), systemImage: "person.crop.circle.fill") }
        }
        .task { await appState.loadAll() }
    }
}

extension Color {
    /// Legacy alias kept for places still referencing brandAccent.
    static let brandAccent = Theme.brand

    init(hex: String) {
        let trimmed = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var int: UInt64 = 0
        Scanner(string: trimmed).scanHexInt64(&int)
        let r, g, b: Double
        switch trimmed.count {
        case 6:
            r = Double((int >> 16) & 0xFF) / 255
            g = Double((int >> 8) & 0xFF) / 255
            b = Double(int & 0xFF) / 255
        default:
            r = 0; g = 0; b = 0
        }
        self.init(red: r, green: g, blue: b)
    }
}
