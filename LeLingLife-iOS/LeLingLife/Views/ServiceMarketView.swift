import SwiftUI

struct ServiceMarketView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @State private var selectedDimension: Dimension? = nil

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    filterBar
                    Text(String(format: locale.string("market.servicecount"), filtered.count))
                        .font(.lelingCaption)
                        .foregroundStyle(Theme.textSecondary)
                        .padding(.horizontal, 16)
                        .padding(.bottom, 8)

                    LazyVStack(spacing: 14) {
                        ForEach(filtered) { svc in
                            NavigationLink {
                                ServiceDetailView(service: svc)
                            } label: {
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
            .navigationTitle(Text(locale.string("market.title")))
            .refreshable { await appState.loadAll() }
        }
    }

    private var filtered: [ServiceItem] {
        if let dim = selectedDimension {
            return appState.allServices.filter { $0.dimension == dim }
        }
        return appState.allServices
    }

    private var filterBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                FilterChip(
                    title: locale.string("market.filter.all"),
                    isOn: selectedDimension == nil,
                    color: Theme.brand
                ) {
                    selectedDimension = nil
                }
                ForEach(appState.dimensionInfos.sorted { $0.order < $1.order }) { info in
                    FilterChip(
                        title: locale.pick(info.label),
                        isOn: selectedDimension == info.id,
                        color: Color(hex: info.tintHex)
                    ) {
                        selectedDimension = (selectedDimension == info.id) ? nil : info.id
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
        }
    }
}

private struct FilterChip: View {
    let title: String
    let isOn: Bool
    let color: Color
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 15, weight: .semibold))
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(isOn ? color : Theme.card)
                .foregroundStyle(isOn ? .white : Theme.textPrimary)
                .clipShape(Capsule())
                .overlay(
                    Capsule().stroke(
                        isOn ? Color.clear : Theme.divider, lineWidth: 1
                    )
                )
        }
        .buttonStyle(.plain)
    }
}

/// Big Club Tourism-style service card with hero block, title, tags, price.
struct ServiceCardLarge: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let service: ServiceItem

    private var tint: Color {
        if let h = service.themeColorHex { return Color(hex: h) }
        return appState.tint(for: service.dimension)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HeroBlock(symbol: service.iconSystemName, color: tint, height: 120)
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 6) {
                    Text(appState.label(for: service.dimension, locale: locale))
                        .font(.lelingChip)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(tint.opacity(0.16))
                        .foregroundStyle(tint)
                        .clipShape(Capsule())
                    Spacer()
                    Text(String(format: locale.string("market.price"), String(service.price)))
                        .font(.system(size: 18, weight: .heavy))
                        .foregroundStyle(Theme.brand)
                }
                Text(locale.pick(service.name))
                    .font(.system(size: 19, weight: .bold))
                    .foregroundStyle(Theme.navy)
                Text(locale.pick(service.description))
                    .font(.lelingCaption)
                    .foregroundStyle(Theme.textSecondary)
                    .lineLimit(2)

                if let tags = service.tags, !tags.isEmpty {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 6) {
                            ForEach(tags, id: \.self) { t in
                                TagChip(text: t, tint: tint)
                            }
                        }
                    }
                }
            }
            .padding(14)
        }
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(Theme.card)
                .shadow(color: Color.black.opacity(0.06), radius: 8, y: 2)
        )
    }
}

struct ServiceDetailView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let service: ServiceItem
    @State private var showBooking = false

    private var tint: Color {
        if let h = service.themeColorHex { return Color(hex: h) }
        return appState.tint(for: service.dimension)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HeroBlock(symbol: service.iconSystemName, color: tint, height: 220)

                VStack(alignment: .leading, spacing: 12) {
                    HStack(spacing: 8) {
                        Text(appState.label(for: service.dimension, locale: locale))
                            .font(.lelingChip)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 4)
                            .background(tint.opacity(0.16))
                            .foregroundStyle(tint)
                            .clipShape(Capsule())
                        Spacer()
                        Text(String(format: locale.string("market.price"), String(service.price)))
                            .font(.system(size: 26, weight: .heavy))
                            .foregroundStyle(Theme.brand)
                    }

                    Text(locale.pick(service.name))
                        .font(.system(size: 26, weight: .heavy))
                        .foregroundStyle(Theme.navy)

                    if let tags = service.tags, !tags.isEmpty {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(locale.string("service.tags"))
                                .font(.lelingCaption)
                                .foregroundStyle(Theme.textSecondary)
                            FlexibleTagRow(tags: tags, tint: tint)
                        }
                    }

                    Divider().padding(.vertical, 4)

                    section(title: locale.string("service.about"), text: locale.pick(service.description))
                    section(title: locale.string("service.provider"), text: locale.pick(service.provider))

                    Button {
                        showBooking = true
                    } label: {
                        Text(locale.string("service.book"))
                            .font(.system(size: 18, weight: .heavy))
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 16)
                            .background(Theme.brand)
                            .foregroundStyle(.white)
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                            .shadow(color: Theme.brand.opacity(0.3), radius: 8, y: 4)
                    }
                    .padding(.top, 12)
                }
                .padding(20)
            }
        }
        .background(Theme.cream)
        .ignoresSafeArea(edges: .top)
        .navigationBarTitleDisplayMode(.inline)
        .sheet(isPresented: $showBooking) {
            BookingFormView(service: service)
                .environmentObject(locale)
                .environmentObject(appState)
        }
    }

    private func section(title: String, text: String) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(title)
                .font(.lelingCaption)
                .foregroundStyle(Theme.textSecondary)
            Text(text)
                .font(.lelingBody)
                .foregroundStyle(Theme.textPrimary)
        }
    }
}

/// Lays tags in a wrapping row.
struct FlexibleTagRow: View {
    let tags: [String]
    let tint: Color

    var body: some View {
        // SwiftUI doesn't have a built-in flow layout pre-iOS 16's FlowLayout
        // type; this LazyVGrid with adaptive columns is simpler & works fine.
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 80), spacing: 8)],
                  alignment: .leading, spacing: 8) {
            ForEach(tags, id: \.self) { tag in
                TagChip(text: tag, tint: tint)
            }
        }
    }
}

struct DimensionServicesView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let dimension: Dimension

    var body: some View {
        ScrollView {
            LazyVStack(spacing: 14) {
                ForEach(appState.allServices.filter { $0.dimension == dimension }) { svc in
                    NavigationLink { ServiceDetailView(service: svc) } label: {
                        ServiceCardLarge(service: svc)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(16)
        }
        .background(Theme.cream)
        .navigationTitle(Text(appState.label(for: dimension, locale: locale)))
    }
}
