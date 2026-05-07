import SwiftUI

struct WalletView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @State private var showTopup = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    balanceCard
                    transactionList
                }
                .padding(20)
            }
            .navigationTitle(Text(locale.string("wallet.title")))
            .refreshable { await appState.loadAll() }
            .sheet(isPresented: $showTopup) {
                TopupSheet().presentationDetents([.medium])
            }
        }
    }

    private var balanceCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(locale.string("wallet.balance"))
                .font(.system(size: 16))
                .foregroundStyle(.white.opacity(0.85))
            Text("NT$ \(appState.wallet?.balance ?? 0)")
                .font(.system(size: 42, weight: .bold))
                .foregroundStyle(.white)
            HStack {
                Button {
                    showTopup = true
                } label: {
                    Label(locale.string("wallet.topup"), systemImage: "plus.circle.fill")
                        .font(.system(size: 17, weight: .semibold))
                        .padding(.horizontal, 18)
                        .padding(.vertical, 10)
                        .background(.white.opacity(0.25))
                        .foregroundStyle(.white)
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
                Spacer()
            }
        }
        .padding(22)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            LinearGradient(
                colors: [Color.accentColor, Color.accentColor.opacity(0.7)],
                startPoint: .topLeading, endPoint: .bottomTrailing
            )
        )
        .clipShape(RoundedRectangle(cornerRadius: 22))
    }

    private var transactionList: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(locale.string("wallet.transactions"))
                .font(.system(size: 19, weight: .semibold))
            ForEach(appState.wallet?.transactions ?? []) { tx in
                WalletRow(tx: tx)
            }
        }
    }
}

private struct WalletRow: View {
    @EnvironmentObject var locale: LocaleManager
    let tx: WalletTransaction

    var body: some View {
        HStack(alignment: .center, spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 22))
                .foregroundStyle(color)
                .frame(width: 40, height: 40)
                .background(color.opacity(0.15))
                .clipShape(Circle())
            VStack(alignment: .leading, spacing: 2) {
                Text(locale.pick(tx.description))
                    .font(.system(size: 16, weight: .medium))
                Text(formatted(tx.createdAt))
                    .font(.system(size: 12))
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Text(amountText)
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(color)
        }
        .padding(14)
        .background(
            RoundedRectangle(cornerRadius: 14)
                .fill(Color(.secondarySystemBackground))
        )
    }

    private var icon: String {
        switch tx.type {
        case .topup: return "arrow.down.circle.fill"
        case .spend: return "arrow.up.circle.fill"
        case .refund: return "arrow.uturn.left.circle.fill"
        }
    }

    private var color: Color {
        switch tx.type {
        case .topup: return .green
        case .spend: return .red
        case .refund: return .orange
        }
    }

    private var amountText: String {
        let sign = tx.amount > 0 ? "+" : ""
        return "\(sign)\(tx.amount)"
    }

    private func formatted(_ iso: String) -> String {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let date = f.date(from: iso) ?? ISO8601DateFormatter().date(from: iso)
        guard let d = date else { return iso }
        let df = DateFormatter()
        df.dateStyle = .medium
        df.timeStyle = .short
        df.locale = Locale(identifier: LocaleManager.shared.localeId)
        return df.string(from: d)
    }
}

private struct TopupSheet: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @Environment(\.dismiss) private var dismiss
    @State private var amount: Int = 1000
    @State private var source: String = "self"

    private let presets = [500, 1000, 2000, 5000]

    var body: some View {
        NavigationStack {
            VStack(spacing: 22) {
                VStack(alignment: .leading, spacing: 8) {
                    Text(locale.string("wallet.topup.amount"))
                        .font(.system(size: 15))
                        .foregroundStyle(.secondary)
                    Text("NT$ \(amount)")
                        .font(.system(size: 36, weight: .bold))
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                HStack(spacing: 10) {
                    ForEach(presets, id: \.self) { p in
                        Button {
                            amount = p
                        } label: {
                            Text("\(p)")
                                .font(.system(size: 16, weight: .medium))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(amount == p ? Color.accentColor : Color.accentColor.opacity(0.12))
                                .foregroundStyle(amount == p ? .white : Color.accentColor)
                                .clipShape(RoundedRectangle(cornerRadius: 10))
                        }
                        .buttonStyle(.plain)
                    }
                }

                Picker("", selection: $source) {
                    Text(locale.string("wallet.topup.self")).tag("self")
                    Text(locale.string("wallet.topup.family")).tag("family")
                }
                .pickerStyle(.segmented)

                Spacer()

                Button {
                    Task {
                        await appState.topup(amount: amount, source: source)
                        dismiss()
                    }
                } label: {
                    Text(locale.string("wallet.topup.confirm"))
                        .font(.system(size: 18, weight: .semibold))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(Color.accentColor)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                }
                .buttonStyle(.plain)
            }
            .padding(20)
            .navigationTitle(Text(locale.string("wallet.topup")))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(locale.string("common.cancel")) { dismiss() }
                }
            }
        }
    }
}
