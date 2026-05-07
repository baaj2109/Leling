import SwiftUI

struct CollectionsListView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    var body: some View {
        NavigationStack {
            ScrollView {
                if appState.collections.isEmpty {
                    VStack(spacing: 12) {
                        Image(systemName: "sparkles")
                            .font(.system(size: 48))
                            .foregroundStyle(Theme.textMuted)
                        Text(locale.string("collections.empty"))
                            .font(.lelingBody)
                            .foregroundStyle(Theme.textSecondary)
                    }
                    .frame(maxWidth: .infinity, minHeight: 320)
                } else {
                    LazyVStack(spacing: 16) {
                        ForEach(appState.collections.sorted { $0.order < $1.order }) { col in
                            NavigationLink {
                                CollectionDetailView(collection: col)
                            } label: {
                                CollectionListCard(collection: col)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(16)
                }
            }
            .background(Theme.cream)
            .navigationTitle(Text(locale.string("collections.title")))
            .refreshable { await appState.loadAll() }
        }
    }
}

private struct CollectionListCard: View {
    @EnvironmentObject var locale: LocaleManager
    let collection: AppCollection

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HeroBlock(
                symbol: collection.iconSystemName,
                color: Color(hex: collection.heroColorHex),
                height: 160
            )
            VStack(alignment: .leading, spacing: 8) {
                Text(locale.pick(collection.title))
                    .font(.system(size: 22, weight: .bold))
                    .foregroundStyle(Theme.navy)
                Text(locale.pick(collection.subtitle))
                    .font(.lelingBody)
                    .foregroundStyle(Theme.textSecondary)
                HStack(spacing: 6) {
                    Image(systemName: "list.bullet")
                    Text(String(format: locale.string("collections.included"), collection.serviceIds.count))
                }
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(Color(hex: collection.heroColorHex))
                .padding(.top, 2)
            }
            .padding(18)
        }
        .background(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .fill(Theme.card)
                .shadow(color: Color.black.opacity(0.06), radius: 10, y: 3)
        )
    }
}

struct CollectionDetailView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let collection: AppCollection

    private var services: [ServiceItem] {
        collection.serviceIds.compactMap { id in
            appState.allServices.first(where: { $0.id == id })
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                ZStack(alignment: .bottomLeading) {
                    HeroBlock(
                        symbol: collection.iconSystemName,
                        color: Color(hex: collection.heroColorHex),
                        height: 220
                    )
                    LinearGradient(
                        colors: [Color.black.opacity(0.0), Color.black.opacity(0.35)],
                        startPoint: .top, endPoint: .bottom
                    )
                    .frame(height: 220)
                    VStack(alignment: .leading, spacing: 6) {
                        Text(locale.pick(collection.title))
                            .font(.system(size: 28, weight: .heavy))
                            .foregroundStyle(.white)
                        Text(locale.pick(collection.subtitle))
                            .font(.lelingBody)
                            .foregroundStyle(.white.opacity(0.92))
                    }
                    .padding(20)
                }
                .clipShape(RoundedRectangle(cornerRadius: 0))

                Text(String(format: locale.string("collections.included"), services.count))
                    .font(.lelingSection)
                    .foregroundStyle(Theme.navy)
                    .padding(.horizontal, 16)

                VStack(spacing: 14) {
                    ForEach(services) { svc in
                        NavigationLink { ServiceDetailView(service: svc) } label: {
                            ServiceCardLarge(service: svc)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 24)
            }
        }
        .background(Theme.cream)
        .ignoresSafeArea(edges: .top)
        .navigationBarTitleDisplayMode(.inline)
    }
}
