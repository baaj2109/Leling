import SwiftUI

struct RecommendationView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @State private var showConfirmedToast = false

    var body: some View {
        NavigationStack {
            content
                .navigationTitle(Text(locale.string("rec.title")))
                .refreshable { await appState.loadAll() }
                .overlay(alignment: .top) {
                    if showConfirmedToast {
                        ToastBanner(text: locale.string("rec.confirmed.toast"))
                            .padding(.top, 8)
                            .transition(.move(edge: .top).combined(with: .opacity))
                    }
                }
        }
    }

    @ViewBuilder
    private var content: some View {
        if let rec = appState.recommendation {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    header(rec)
                    ForEach(rec.items) { item in
                        if let svc = appState.service(by: item.serviceId) {
                            RecommendationCard(item: item, service: svc) {
                                Task { await appState.toggleRecommendationItem(item) }
                            }
                        }
                    }
                    confirmButton(rec)
                }
                .padding(20)
            }
        } else {
            VStack(spacing: 16) {
                Image(systemName: "tray")
                    .font(.system(size: 48))
                    .foregroundStyle(.secondary)
                Text(locale.string("rec.empty"))
                    .font(.system(size: 18))
                    .foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    private func header(_ rec: Recommendation) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(String(format: locale.string("rec.subtitle"), rec.plannerName))
                    .font(.system(size: 16))
                Spacer()
                Text(appState.label(for: rec.status, locale: locale))
                    .font(.system(size: 14, weight: .semibold))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)
                    .background(statusColor(rec.status).opacity(0.18))
                    .foregroundStyle(statusColor(rec.status))
                    .clipShape(Capsule())
            }
            Text(String(format: locale.string("rec.weekof"), rec.weekOf))
                .font(.system(size: 14))
                .foregroundStyle(.secondary)
        }
    }

    private func confirmButton(_ rec: Recommendation) -> some View {
        Button {
            Task {
                await appState.confirmRecommendation()
                withAnimation { showConfirmedToast = true }
                try? await Task.sleep(nanoseconds: 2_500_000_000)
                withAnimation { showConfirmedToast = false }
            }
        } label: {
            Text(locale.string("rec.confirm"))
                .font(.system(size: 19, weight: .semibold))
                .frame(maxWidth: .infinity)
                .padding(.vertical, 16)
                .background(rec.status == .confirmed ? Color.gray.opacity(0.4) : Color.accentColor)
                .foregroundStyle(.white)
                .clipShape(RoundedRectangle(cornerRadius: 16))
        }
        .disabled(rec.status == .confirmed)
        .padding(.top, 8)
    }

    private func statusColor(_ status: RecommendationStatus) -> Color {
        switch status {
        case .pending_confirmation: return .orange
        case .confirmed: return .green
        case .completed: return .gray
        }
    }
}

private struct RecommendationCard: View {
    @EnvironmentObject var locale: LocaleManager
    let item: RecommendationItem
    let service: ServiceItem
    let toggle: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: service.iconSystemName)
                    .font(.system(size: 24))
                    .foregroundStyle(Color(hex: service.displayThemeHex))
                    .frame(width: 44, height: 44)
                    .background(
                        RoundedRectangle(cornerRadius: 12)
                            .fill(Color(hex: service.displayThemeHex).opacity(0.15))
                    )
                VStack(alignment: .leading, spacing: 2) {
                    Text(locale.pick(service.name))
                        .font(.system(size: 18, weight: .semibold))
                    Text(String(format: locale.string("market.price"), String(service.price)))
                        .font(.system(size: 14))
                        .foregroundStyle(.secondary)
                }
                Spacer()
                Button(action: toggle) {
                    Image(systemName: item.selected ? "checkmark.circle.fill" : "circle")
                        .font(.system(size: 32))
                        .foregroundStyle(item.selected ? Color.accentColor : Color.gray)
                }
                .buttonStyle(.plain)
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(locale.string("rec.note"))
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(.secondary)
                Text(locale.pick(item.plannerNote))
                    .font(.system(size: 15))
            }
            .padding(12)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(
                RoundedRectangle(cornerRadius: 12)
                    .fill(Color.yellow.opacity(0.12))
            )
        }
        .padding(16)
        .background(
            RoundedRectangle(cornerRadius: 18)
                .fill(Color(.systemBackground))
                .shadow(color: Color.black.opacity(0.06), radius: 6, y: 2)
        )
    }
}

private struct ToastBanner: View {
    let text: String
    var body: some View {
        Text(text)
            .font(.system(size: 16, weight: .medium))
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
            .background(Color.green.opacity(0.95))
            .foregroundStyle(.white)
            .clipShape(Capsule())
            .shadow(radius: 6)
    }
}
