import SwiftUI

struct ProfileView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    var body: some View {
        NavigationStack {
            List {
                if let user = appState.user {
                    Section {
                        userHeader(user)
                            .listRowInsets(EdgeInsets())
                            .listRowBackground(Color.clear)
                    }

                    Section {
                        infoRow(label: locale.string("profile.age"),
                                value: String(format: locale.string("common.years_old"), user.age))
                        infoRow(label: locale.string("profile.phone"), value: user.phone)
                        infoRow(label: locale.string("profile.family"), value: user.familyContact)
                        infoRow(label: locale.string("profile.expires"), value: user.yearlyFeeExpiresAt)
                    }
                }

                Section {
                    NavigationLink {
                        WalletView()
                    } label: {
                        Label(locale.string("wallet.title"), systemImage: "wallet.pass.fill")
                            .font(.system(size: 17))
                    }
                    NavigationLink {
                        SettingsView()
                    } label: {
                        Label(locale.string("profile.settings"), systemImage: "gearshape.fill")
                            .font(.system(size: 17))
                    }
                }

                Section {
                    Button(role: .destructive) {
                        Task { await appState.logout() }
                    } label: {
                        Label(locale.string("auth.logout"), systemImage: "rectangle.portrait.and.arrow.right")
                            .font(.system(size: 17))
                    }
                }
            }
            .navigationTitle(Text(locale.string("profile.title")))
        }
    }

    private func userHeader(_ user: AppUser) -> some View {
        VStack(spacing: 12) {
            Image(systemName: "person.crop.circle.fill")
                .font(.system(size: 80))
                .foregroundStyle(Color.accentColor)
            Text(user.name)
                .font(.system(size: 26, weight: .bold))
            Text(appState.label(for: user.tier, locale: locale))
                .font(.system(size: 14, weight: .semibold))
                .padding(.horizontal, 14)
                .padding(.vertical, 5)
                .background(tierColor(user.tier).opacity(0.18))
                .foregroundStyle(tierColor(user.tier))
                .clipShape(Capsule())
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 24)
    }

    private func infoRow(label: String, value: String) -> some View {
        HStack {
            Text(label)
                .font(.system(size: 16))
                .foregroundStyle(.secondary)
            Spacer()
            Text(value)
                .font(.system(size: 16, weight: .medium))
        }
    }

    private func tierColor(_ tier: MemberTier) -> Color {
        switch tier {
        case .basic: return .gray
        case .silver: return Color(hex: "#A0A8B0")
        case .gold: return Color(hex: "#C9A227")
        }
    }
}

struct SettingsView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    var body: some View {
        Form {
            Section(header: Text(locale.string("settings.language"))) {
                ForEach(AppLocale.allCases) { lang in
                    Button {
                        locale.setLocale(lang)
                    } label: {
                        HStack {
                            Text(lang.displayName)
                                .font(.system(size: 17))
                                .foregroundStyle(.primary)
                            Spacer()
                            if locale.current == lang {
                                Image(systemName: "checkmark")
                                    .foregroundStyle(Color.accentColor)
                            }
                        }
                    }
                }
            }

            Section(header: Text(locale.string("settings.about"))) {
                HStack {
                    Text(locale.string("settings.version"))
                    Spacer()
                    Text(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "0.1.0")
                        .foregroundStyle(.secondary)
                }
                HStack(alignment: .top) {
                    Text(locale.string("settings.backend"))
                    Spacer()
                    TextField("", text: $appState.backendURL)
                        .multilineTextAlignment(.trailing)
                        .font(.system(size: 14))
                        .autocorrectionDisabled()
                        .textInputAutocapitalization(.never)
                        .keyboardType(.URL)
                }
            }
        }
        .navigationTitle(Text(locale.string("settings.title")))
    }
}
