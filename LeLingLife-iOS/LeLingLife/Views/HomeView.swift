import SwiftUI

struct HomeView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    private let dimGrid: [GridItem] = [
        GridItem(.flexible(), spacing: 10),
        GridItem(.flexible(), spacing: 10),
        GridItem(.flexible(), spacing: 10),
        GridItem(.flexible(), spacing: 10),
    ]

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    heroBanner
                    if let rec = appState.recommendation, !rec.items.isEmpty {
                        recommendationCard(rec)
                    }
                    if !appState.collections.isEmpty {
                        collectionsStrip
                    }
                    dimensionsRow
                    walletPeek
                }
                .padding(.vertical, 8)
            }
            .background(Theme.cream)
            .navigationTitle(Text(locale.string("app.name")))
            .navigationBarTitleDisplayMode(.inline)
            .refreshable { await appState.loadAll() }
        }
    }

    // MARK: Hero

    private var heroBanner: some View {
        ZStack(alignment: .topLeading) {
            LinearGradient(
                colors: [Theme.brand, Color(hex: "#F08C5E")],
                startPoint: .topLeading, endPoint: .bottomTrailing
            )
            // Decorative circles
            GeometryReader { geo in
                Circle().fill(Color.white.opacity(0.12))
                    .frame(width: 220, height: 220)
                    .offset(x: geo.size.width - 140, y: -60)
                Circle().fill(Color.white.opacity(0.08))
                    .frame(width: 140, height: 140)
                    .offset(x: geo.size.width - 80, y: 90)
            }
            VStack(alignment: .leading, spacing: 10) {
                Text(String(format: locale.string("home.greeting"), appState.user?.name ?? ""))
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(.white.opacity(0.92))
                Text(locale.string("home.hero.title"))
                    .font(.system(size: 30, weight: .heavy))
                    .foregroundStyle(.white)
                    .lineLimit(2)
                    .fixedSize(horizontal: false, vertical: true)
                Text(locale.string("home.hero.subtitle"))
                    .font(.lelingBody)
                    .foregroundStyle(.white.opacity(0.92))
                    .padding(.top, 2)
            }
            .padding(.horizontal, 20)
            .padding(.top, 18)
            .padding(.bottom, 22)
        }
        .frame(height: 200)
        .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
        .padding(.horizontal, 16)
        .shadow(color: Theme.brand.opacity(0.18), radius: 12, y: 6)
    }

    // MARK: Recommendation

    private func recommendationCard(_ rec: Recommendation) -> some View {
        NavigationLink {
            RecommendationView()
        } label: {
            HStack(alignment: .top, spacing: 14) {
                ZStack {
                    Circle().fill(Theme.brandSoft)
                    Image(systemName: "checklist")
                        .font(.system(size: 22, weight: .bold))
                        .foregroundStyle(Theme.brand)
                }
                .frame(width: 52, height: 52)

                VStack(alignment: .leading, spacing: 4) {
                    Text(locale.string("home.section.recommendation"))
                        .font(.lelingSection)
                        .foregroundStyle(Theme.navy)
                    Text(String(format: locale.string("rec.subtitle"), rec.plannerName))
                        .font(.lelingCaption)
                        .foregroundStyle(Theme.textSecondary)
                    HStack(spacing: 6) {
                        Text(locale.string("home.recommendation.cta"))
                            .font(.system(size: 14, weight: .semibold))
                        Image(systemName: "arrow.right")
                            .font(.system(size: 12, weight: .bold))
                    }
                    .foregroundStyle(Theme.brand)
                    .padding(.top, 2)
                }
                Spacer()
                Text(appState.label(for: rec.status, locale: locale))
                    .font(.lelingChip)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .background(statusColor(rec.status).opacity(0.16))
                    .foregroundStyle(statusColor(rec.status))
                    .clipShape(Capsule())
            }
            .padding(16)
            .background(
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .fill(Theme.card)
                    .shadow(color: Color.black.opacity(0.05), radius: 6, y: 2)
            )
        }
        .buttonStyle(.plain)
        .padding(.horizontal, 16)
    }

    // MARK: Collections horizontal strip

    private var collectionsStrip: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(locale.string("home.section.collections"))
                    .font(.lelingHeadline)
                    .foregroundStyle(Theme.navy)
                Spacer()
                NavigationLink {
                    CollectionsListView()
                } label: {
                    HStack(spacing: 4) {
                        Text(locale.string("home.section.collections.cta"))
                        Image(systemName: "chevron.right")
                            .font(.system(size: 12, weight: .bold))
                    }
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.brand)
                }
            }
            .padding(.horizontal, 16)

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 14) {
                    ForEach(appState.collections.sorted { $0.order < $1.order }) { col in
                        NavigationLink {
                            CollectionDetailView(collection: col)
                        } label: {
                            CollectionCard(collection: col)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 16)
            }
        }
    }

    // MARK: Dimensions (compact row of 4 + 3, like Club Tourism category icons)

    private var dimensionsRow: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(locale.string("home.section.dimensions"))
                .font(.lelingHeadline)
                .foregroundStyle(Theme.navy)
                .padding(.horizontal, 16)

            LazyVGrid(columns: dimGrid, spacing: 14) {
                ForEach(Dimension.allCases) { dim in
                    NavigationLink { DimensionServicesView(dimension: dim) } label: {
                        DimensionIconTile(dimension: dim, count: countFor(dim))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.horizontal, 16)
        }
    }

    // MARK: Wallet peek

    private var walletPeek: some View {
        NavigationLink { WalletView() } label: {
            HStack {
                Image(systemName: "wallet.pass.fill")
                    .font(.system(size: 26))
                    .foregroundStyle(Theme.brand)
                    .frame(width: 44, height: 44)
                    .background(Theme.brandSoft)
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text(locale.string("home.wallet.balance"))
                        .font(.lelingCaption)
                        .foregroundStyle(Theme.textSecondary)
                    Text("NT$ \(appState.wallet?.balance ?? appState.user?.walletBalance ?? 0)")
                        .font(.system(size: 22, weight: .heavy))
                        .foregroundStyle(Theme.navy)
                }
                Spacer()
                if let exp = appState.user?.yearlyFeeExpiresAt {
                    VStack(alignment: .trailing, spacing: 2) {
                        Text(locale.string("home.wallet.expires").replacingOccurrences(of: "%@", with: ""))
                            .font(.system(size: 11))
                            .foregroundStyle(Theme.textMuted)
                        Text(exp)
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
                Image(systemName: "chevron.right")
                    .foregroundStyle(Theme.textMuted)
            }
            .padding(14)
            .background(
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(Theme.card)
                    .shadow(color: Color.black.opacity(0.04), radius: 4, y: 2)
            )
        }
        .buttonStyle(.plain)
        .padding(.horizontal, 16)
        .padding(.bottom, 16)
    }

    // MARK: Helpers

    private func countFor(_ dim: Dimension) -> Int {
        appState.dimensions.first(where: { $0.id == dim })?.count
            ?? appState.allServices.filter { $0.dimension == dim }.count
    }

    private func statusColor(_ status: RecommendationStatus) -> Color {
        switch status {
        case .pending_confirmation: return Color(hex: "#D97706")
        case .confirmed: return Color(hex: "#059669")
        case .completed: return Theme.textMuted
        }
    }
}

// MARK: - Dimension icon tile (compact)

struct DimensionIconTile: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let dimension: Dimension
    let count: Int

    var body: some View {
        let tint = appState.tint(for: dimension)
        return VStack(spacing: 8) {
            ZStack {
                Circle().fill(tint.opacity(0.15))
                Image(systemName: appState.icon(for: dimension))
                    .font(.system(size: 22, weight: .regular))
                    .foregroundStyle(tint)
            }
            .frame(width: 56, height: 56)

            Text(appState.label(for: dimension, locale: locale))
                .font(.system(size: 14, weight: .semibold))
                .foregroundStyle(Theme.navy)
        }
        .frame(maxWidth: .infinity)
    }
}

// MARK: - Collection card (used on home strip and list)

struct CollectionCard: View {
    @EnvironmentObject var locale: LocaleManager
    let collection: AppCollection
    var width: CGFloat = 240

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HeroBlock(
                symbol: collection.iconSystemName,
                color: Color(hex: collection.heroColorHex),
                height: 130
            )
            VStack(alignment: .leading, spacing: 6) {
                Text(locale.pick(collection.title))
                    .font(.system(size: 18, weight: .bold))
                    .foregroundStyle(Theme.navy)
                    .lineLimit(2)
                Text(locale.pick(collection.subtitle))
                    .font(.lelingCaption)
                    .foregroundStyle(Theme.textSecondary)
                    .lineLimit(2)
                HStack(spacing: 4) {
                    Image(systemName: "list.bullet")
                        .font(.system(size: 11, weight: .bold))
                    Text("\(collection.serviceIds.count)")
                        .font(.system(size: 12, weight: .semibold))
                }
                .foregroundStyle(Color(hex: collection.heroColorHex))
                .padding(.top, 2)
            }
            .padding(14)
        }
        .frame(width: width)
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(Theme.card)
                .shadow(color: Color.black.opacity(0.06), radius: 8, y: 2)
        )
    }
}
