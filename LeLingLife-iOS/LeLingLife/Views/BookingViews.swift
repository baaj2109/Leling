import SwiftUI

struct BookingFormView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @Environment(\.dismiss) var dismiss

    let service: ServiceItem
    @State private var note: String = ""
    @State private var submitting = false
    @State private var booked: Booking?
    @State private var error: String?

    private var tint: Color {
        if let h = service.themeColorHex { return Color(hex: h) }
        return appState.tint(for: service.dimension)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                if let booking = booked {
                    successView(booking)
                } else {
                    formView
                }
            }
            .background(Theme.cream)
            .navigationTitle(Text(locale.string("booking.title")))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(locale.string("common.cancel")) { dismiss() }
                }
            }
        }
    }

    @ViewBuilder
    private var formView: some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 0) {
                HeroBlock(symbol: service.iconSystemName, color: tint, height: 140)
                VStack(alignment: .leading, spacing: 6) {
                    Text(locale.pick(service.name))
                        .font(.system(size: 19, weight: .bold))
                        .foregroundStyle(Theme.navy)
                    Text(locale.pick(service.description))
                        .font(.lelingCaption)
                        .foregroundStyle(Theme.textSecondary)
                    HStack {
                        Text(String(format: locale.string("market.price"), String(service.price)))
                            .font(.system(size: 22, weight: .heavy))
                            .foregroundStyle(Theme.brand)
                        Spacer()
                    }
                }
                .padding(14)
            }
            .background(
                RoundedRectangle(cornerRadius: 18, style: .continuous).fill(Theme.card)
                    .shadow(color: .black.opacity(0.05), radius: 6, y: 2)
            )

            VStack(alignment: .leading, spacing: 8) {
                Text(locale.string("booking.note"))
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.textSecondary)
                TextEditor(text: $note)
                    .frame(minHeight: 110)
                    .padding(8)
                    .background(Theme.card)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                    .overlay(
                        RoundedRectangle(cornerRadius: 12)
                            .stroke(Theme.divider, lineWidth: 1)
                    )
            }

            if let err = error {
                Text(err)
                    .font(.lelingCaption)
                    .foregroundStyle(.red)
            }

            Button {
                Task { await submit() }
            } label: {
                Text(locale.string("booking.confirm"))
                    .font(.system(size: 18, weight: .heavy))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(Theme.brand)
                    .foregroundStyle(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 14))
            }
            .disabled(submitting)
        }
        .padding(16)
    }

    @ViewBuilder
    private func successView(_ b: Booking) -> some View {
        VStack(spacing: 18) {
            ZStack {
                Circle().fill(Color.green.opacity(0.18))
                Image(systemName: "checkmark")
                    .font(.system(size: 40, weight: .bold))
                    .foregroundStyle(Color.green)
            }
            .frame(width: 96, height: 96)
            .padding(.top, 30)

            Text(locale.string("booking.success.title"))
                .font(.system(size: 26, weight: .heavy))
                .foregroundStyle(Theme.navy)
            Text(locale.string("booking.success.body"))
                .font(.lelingBody)
                .foregroundStyle(Theme.textSecondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 24)

            VStack(alignment: .leading, spacing: 4) {
                Text(locale.pick(service.name))
                    .font(.system(size: 17, weight: .bold))
                Text("#\(b.id) · NT$ \(b.priceAtBooking)")
                    .font(.lelingCaption)
                    .foregroundStyle(Theme.textSecondary)
            }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Theme.card)
            .clipShape(RoundedRectangle(cornerRadius: 14))
            .padding(.horizontal, 16)

            Button {
                dismiss()
            } label: {
                Text(locale.string("booking.view.orders"))
                    .font(.system(size: 17, weight: .heavy))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 14)
                    .background(Theme.brand)
                    .foregroundStyle(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
            }
            .padding(.horizontal, 16)
            Spacer()
        }
    }

    private func submit() async {
        submitting = true
        defer { submitting = false }
        error = nil
        do {
            let b = try await appState.createBooking(
                serviceId: service.id,
                note: note.isEmpty ? nil : note
            )
            booked = b
        } catch {
            self.error = error.localizedDescription
        }
    }
}

struct OrdersView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    var body: some View {
        NavigationStack {
            Group {
                if appState.bookings.isEmpty {
                    VStack(spacing: 12) {
                        Image(systemName: "doc.text")
                            .font(.system(size: 44))
                            .foregroundStyle(Theme.textMuted)
                        Text(locale.string("orders.empty"))
                            .foregroundStyle(Theme.textSecondary)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(Theme.cream)
                } else {
                    ScrollView {
                        LazyVStack(spacing: 12) {
                            ForEach(appState.bookings) { b in
                                OrderRow(booking: b)
                            }
                        }
                        .padding(16)
                    }
                    .background(Theme.cream)
                }
            }
            .navigationTitle(Text(locale.string("orders.title")))
            .refreshable { await appState.loadAll() }
        }
    }
}

private struct OrderRow: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let booking: Booking

    var body: some View {
        let svc = appState.service(by: booking.serviceId)
        let tint: Color = {
            if let svc, let h = svc.themeColorHex { return Color(hex: h) }
            if let svc { return appState.tint(for: svc.dimension) }
            return Theme.textMuted
        }()
        return HStack(spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 14).fill(tint)
                Image(systemName: svc?.iconSystemName ?? "questionmark")
                    .font(.system(size: 24))
                    .foregroundStyle(.white)
            }
            .frame(width: 56, height: 56)

            VStack(alignment: .leading, spacing: 2) {
                Text(svc.map { locale.pick($0.name) } ?? booking.serviceId)
                    .font(.system(size: 16, weight: .bold))
                    .foregroundStyle(Theme.navy)
                Text("#\(booking.id)")
                    .font(.system(size: 11))
                    .foregroundStyle(Theme.textMuted)
                Text(formatted(booking.createdAt))
                    .font(.system(size: 11))
                    .foregroundStyle(Theme.textMuted)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 6) {
                Text("NT$ \(booking.priceAtBooking)")
                    .font(.system(size: 15, weight: .heavy))
                    .foregroundStyle(Theme.brand)
                Text(locale.string("orders.status.\(booking.status.rawValue)"))
                    .font(.system(size: 11, weight: .bold))
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(statusColor.opacity(0.18))
                    .foregroundStyle(statusColor)
                    .clipShape(Capsule())
                if booking.status == .pending {
                    Button(locale.string("orders.cancel")) {
                        Task { await appState.cancelBooking(booking.id) }
                    }
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(.red)
                }
            }
        }
        .padding(14)
        .background(Theme.card)
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .shadow(color: .black.opacity(0.04), radius: 4, y: 1)
    }

    private var statusColor: Color {
        switch booking.status {
        case .pending: return Color(hex: "#D97706")
        case .confirmed: return Color(hex: "#059669")
        case .completed: return Theme.textMuted
        case .cancelled: return .red
        }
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
