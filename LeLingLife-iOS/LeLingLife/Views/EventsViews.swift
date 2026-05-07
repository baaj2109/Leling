import SwiftUI

private enum EventsTab: String, CaseIterable, Identifiable {
    case all, mine, hosted
    var id: String { rawValue }
    var localizationKey: String { "events.tab.\(rawValue)" }
}

struct EventsListView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @State private var tab: EventsTab = .all
    @State private var showCreate = false

    private var filtered: [AppEvent] {
        let me = appState.user?.id
        let sorted = appState.events.sorted { $0.startsAt < $1.startsAt }
        switch tab {
        case .all: return sorted
        case .mine:
            guard let me else { return [] }
            return sorted.filter { $0.participantIds.contains(me) }
        case .hosted:
            guard let me else { return [] }
            return sorted.filter { $0.hostUserId == me }
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    // Tab segmented control
                    HStack(spacing: 8) {
                        ForEach(EventsTab.allCases) { t in
                            Button {
                                tab = t
                            } label: {
                                Text(locale.string(t.localizationKey))
                                    .font(.system(size: 14, weight: .semibold))
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 7)
                                    .background(tab == t ? Theme.brand : Theme.card)
                                    .foregroundStyle(tab == t ? .white : Theme.textPrimary)
                                    .clipShape(Capsule())
                                    .overlay(
                                        Capsule().stroke(tab == t ? Color.clear : Theme.divider, lineWidth: 1)
                                    )
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.horizontal, 16)

                    if filtered.isEmpty {
                        VStack(spacing: 12) {
                            Image(systemName: "party.popper.fill")
                                .font(.system(size: 44))
                                .foregroundStyle(Theme.brand.opacity(0.6))
                            Text(locale.string("events.empty"))
                                .multilineTextAlignment(.center)
                                .foregroundStyle(Theme.textSecondary)
                                .padding(.horizontal, 24)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 40)
                    } else {
                        LazyVStack(spacing: 14) {
                            ForEach(filtered) { e in
                                NavigationLink {
                                    EventDetailView(eventId: e.id)
                                } label: {
                                    EventCard(event: e)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.horizontal, 16)
                    }
                }
                .padding(.vertical, 12)
            }
            .background(Theme.cream)
            .navigationTitle(Text(locale.string("events.title")))
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showCreate = true
                    } label: {
                        Label(locale.string("events.create"), systemImage: "plus.circle.fill")
                            .font(.system(size: 16, weight: .semibold))
                    }
                }
            }
            .refreshable { await appState.reloadEvents() }
            .sheet(isPresented: $showCreate) {
                EventFormView(initial: nil)
                    .environmentObject(locale)
                    .environmentObject(appState)
            }
        }
    }
}

private struct EventCard: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let event: AppEvent

    var body: some View {
        let tint = Color(hex: event.themeColorHex.isEmpty ? event.category.defaultHex : event.themeColorHex)
        let isHost = appState.user?.id == event.hostUserId
        let joined = (appState.user.map { event.participantIds.contains($0.id) }) ?? false

        VStack(alignment: .leading, spacing: 0) {
            HeroBlock(symbol: event.iconSystemName, color: tint, height: 110)
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    TagChip(text: locale.string(event.category.localizationKey), tint: tint)
                    Spacer()
                    StatusBadge(status: event.status, locale: locale)
                }
                Text(event.title)
                    .font(.system(size: 18, weight: .bold))
                    .foregroundStyle(Theme.navy)
                    .lineLimit(2)
                HStack(spacing: 12) {
                    Label(formattedWhen(event.startsAt), systemImage: "clock")
                    Spacer()
                    Label("\(event.participantIds.count)\(event.maxParticipants > 0 ? "/\(event.maxParticipants)" : "")",
                          systemImage: "person.3.fill")
                        .foregroundStyle(Theme.brand)
                }
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(Theme.textSecondary)
                if !event.location.isEmpty {
                    Label(event.location, systemImage: "mappin.circle.fill")
                        .font(.lelingCaption)
                        .foregroundStyle(Theme.textSecondary)
                        .lineLimit(1)
                }
                Text(isHost ? locale.string("events.host.you")
                            : "\(locale.string("events.host"))：\(event.hostName)")
                    .font(.system(size: 12))
                    .foregroundStyle(joined && !isHost ? Theme.brand : Theme.textMuted)
            }
            .padding(14)
        }
        .background(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .fill(Theme.card)
                .shadow(color: Color.black.opacity(0.05), radius: 6, y: 2)
        )
    }

    private func formattedWhen(_ iso: String) -> String {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let d = f.date(from: iso) ?? ISO8601DateFormatter().date(from: iso) ?? Date()
        let df = DateFormatter()
        df.dateStyle = .short
        df.timeStyle = .short
        df.locale = Locale(identifier: LocaleManager.shared.localeId)
        return df.string(from: d)
    }
}

private struct StatusBadge: View {
    let status: EventStatus
    let locale: LocaleManager

    var body: some View {
        let color: Color = {
            switch status {
            case .open: return Color(hex: "#059669")
            case .full: return Color(hex: "#D97706")
            case .cancelled: return .red
            case .completed: return Theme.textMuted
            }
        }()
        return Text(locale.string("events.status.\(status.rawValue)"))
            .font(.system(size: 11, weight: .bold))
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .background(color.opacity(0.18))
            .foregroundStyle(color)
            .clipShape(Capsule())
    }
}

// MARK: - Detail

struct EventDetailView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    let eventId: String
    @State private var busy = false
    @State private var showEdit = false
    @Environment(\.dismiss) var dismiss

    private var event: AppEvent? {
        appState.events.first(where: { $0.id == eventId })
    }

    var body: some View {
        ScrollView {
            if let e = event {
                let tint = Color(hex: e.themeColorHex.isEmpty ? e.category.defaultHex : e.themeColorHex)
                let isHost = appState.user?.id == e.hostUserId
                let joined = (appState.user.map { e.participantIds.contains($0.id) }) ?? false
                let closed = e.status == .cancelled || e.status == .completed

                VStack(alignment: .leading, spacing: 18) {
                    HeroBlock(symbol: e.iconSystemName, color: tint, height: 220)

                    VStack(alignment: .leading, spacing: 14) {
                        HStack(spacing: 8) {
                            TagChip(text: locale.string(e.category.localizationKey), tint: tint)
                            StatusBadge(status: e.status, locale: locale)
                        }

                        Text(e.title)
                            .font(.system(size: 26, weight: .heavy))
                            .foregroundStyle(Theme.navy)

                        section(locale.string("events.host"),
                                isHost ? "\(e.hostName)（\(locale.string("events.host.you"))）" : e.hostName)
                        section(locale.string("events.startsAt"), formattedFull(e.startsAt))
                        section(locale.string("events.location"), e.location.isEmpty ? "—" : e.location)
                        section(locale.string("events.description"), e.description.isEmpty ? "—" : e.description)

                        let count = e.participantIds.count
                        let cap = e.maxParticipants > 0 ? " / \(e.maxParticipants)" : "（\(locale.string("events.unlimited"))）"
                        section(locale.string("events.participants"), "👥 \(count)\(cap)")

                        actions(e: e, isHost: isHost, joined: joined, closed: closed)
                            .padding(.top, 6)
                    }
                    .padding(20)
                }
            } else {
                ProgressView().padding(40)
            }
        }
        .background(Theme.cream)
        .ignoresSafeArea(edges: .top)
        .navigationBarTitleDisplayMode(.inline)
        .sheet(isPresented: $showEdit) {
            if let e = event {
                EventFormView(initial: e)
                    .environmentObject(locale)
                    .environmentObject(appState)
            }
        }
    }

    @ViewBuilder
    private func actions(e: AppEvent, isHost: Bool, joined: Bool, closed: Bool) -> some View {
        if isHost {
            VStack(spacing: 10) {
                Button {
                    showEdit = true
                } label: {
                    primaryLabel(locale.string("events.edit"), color: Theme.brand)
                }
                .buttonStyle(.plain)

                if !closed {
                    Button {
                        Task { await cancelEvent(e) }
                    } label: {
                        secondaryLabel(locale.string("events.cancel.host"))
                    }
                    .buttonStyle(.plain)
                    .disabled(busy)
                }

                Button(role: .destructive) {
                    Task { await deleteEvent(e) }
                } label: {
                    secondaryLabel(locale.string("events.delete"))
                        .foregroundStyle(.red)
                }
                .buttonStyle(.plain)
                .disabled(busy)
            }
        } else if closed {
            primaryLabel(locale.string("events.status.\(e.status.rawValue)"), color: Theme.textMuted)
        } else if joined {
            Button {
                Task { await leave(e) }
            } label: {
                secondaryLabel(locale.string("events.leave"))
            }
            .buttonStyle(.plain)
            .disabled(busy)
        } else if e.status == .full {
            primaryLabel(locale.string("events.status.full"), color: Theme.textMuted)
        } else {
            Button {
                Task { await join(e) }
            } label: {
                primaryLabel(locale.string("events.join"), color: Theme.brand)
            }
            .buttonStyle(.plain)
            .disabled(busy)
        }
    }

    private func primaryLabel(_ text: String, color: Color) -> some View {
        Text(text)
            .font(.system(size: 18, weight: .heavy))
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(color)
            .foregroundStyle(.white)
            .clipShape(RoundedRectangle(cornerRadius: 14))
    }

    private func secondaryLabel(_ text: String) -> some View {
        Text(text)
            .font(.system(size: 16, weight: .semibold))
            .frame(maxWidth: .infinity)
            .padding(.vertical, 14)
            .background(Theme.card)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Theme.divider, lineWidth: 1))
    }

    private func section(_ label: String, _ text: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label)
                .font(.lelingCaption)
                .foregroundStyle(Theme.textSecondary)
            Text(text)
                .font(.lelingBody)
                .foregroundStyle(Theme.textPrimary)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    private func join(_ e: AppEvent) async {
        busy = true; defer { busy = false }
        do { _ = try await appState.joinEvent(e.id) }
        catch { appState.lastError = error.localizedDescription }
    }
    private func leave(_ e: AppEvent) async {
        busy = true; defer { busy = false }
        do { _ = try await appState.leaveEvent(e.id) }
        catch { appState.lastError = error.localizedDescription }
    }
    private func cancelEvent(_ e: AppEvent) async {
        busy = true; defer { busy = false }
        do { _ = try await appState.updateEvent(e.id, patch: ["status": "cancelled"]) }
        catch { appState.lastError = error.localizedDescription }
    }
    private func deleteEvent(_ e: AppEvent) async {
        busy = true; defer { busy = false }
        do {
            try await appState.deleteEvent(e.id)
            dismiss()
        } catch {
            appState.lastError = error.localizedDescription
        }
    }

    private func formattedFull(_ iso: String) -> String {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let d = f.date(from: iso) ?? ISO8601DateFormatter().date(from: iso) ?? Date()
        let df = DateFormatter()
        df.dateStyle = .full
        df.timeStyle = .short
        df.locale = Locale(identifier: LocaleManager.shared.localeId)
        return df.string(from: d)
    }
}

// MARK: - Form (create / edit)

struct EventFormView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @Environment(\.dismiss) var dismiss

    let initial: AppEvent?

    @State private var title: String = ""
    @State private var description: String = ""
    @State private var category: EventCategory = .social
    @State private var startsAt: Date = Calendar.current.date(byAdding: .day, value: 7, to: Date()) ?? Date()
    @State private var location: String = ""
    @State private var maxParticipants: Int = 0
    @State private var submitting = false
    @State private var error: String?

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField(locale.string("events.title.placeholder"), text: $title)
                    Picker(locale.string("events.category"), selection: $category) {
                        ForEach(EventCategory.allCases) { c in
                            Text(locale.string(c.localizationKey)).tag(c)
                        }
                    }
                }

                Section(locale.string("events.startsAt")) {
                    DatePicker("", selection: $startsAt, displayedComponents: [.date, .hourAndMinute])
                        .labelsHidden()
                }

                Section(locale.string("events.location")) {
                    TextField(locale.string("events.location.placeholder"), text: $location)
                }

                Section(locale.string("events.description")) {
                    TextEditor(text: $description)
                        .frame(minHeight: 90)
                }

                Section {
                    Stepper(value: $maxParticipants, in: 0...100) {
                        HStack {
                            Text(locale.string("events.maxParticipants"))
                            Spacer()
                            Text(maxParticipants == 0
                                 ? locale.string("events.unlimited")
                                 : String(maxParticipants))
                                .foregroundStyle(Theme.textSecondary)
                        }
                    }
                }

                if let err = error {
                    Section { Text(err).foregroundStyle(.red) }
                }
            }
            .navigationTitle(Text(initial == nil
                                  ? locale.string("events.create")
                                  : locale.string("events.edit")))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(locale.string("common.cancel")) { dismiss() }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        Task { await save() }
                    } label: {
                        if submitting { ProgressView() }
                        else { Text(locale.string("common.save")).fontWeight(.bold) }
                    }
                    .disabled(submitting || title.isEmpty)
                }
            }
            .onAppear {
                if let e = initial {
                    title = e.title
                    description = e.description
                    category = e.category
                    location = e.location
                    maxParticipants = e.maxParticipants
                    let f = ISO8601DateFormatter()
                    f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
                    if let d = f.date(from: e.startsAt) ?? ISO8601DateFormatter().date(from: e.startsAt) {
                        startsAt = d
                    }
                }
            }
        }
    }

    private func save() async {
        submitting = true; defer { submitting = false }
        error = nil
        do {
            if let e = initial {
                let f = ISO8601DateFormatter()
                let patch: [String: Any] = [
                    "title": title,
                    "description": description,
                    "category": category.rawValue,
                    "startsAt": f.string(from: startsAt),
                    "location": location,
                    "maxParticipants": maxParticipants,
                ]
                _ = try await appState.updateEvent(e.id, patch: patch)
            } else {
                _ = try await appState.createEvent(
                    title: title, description: description, category: category,
                    startsAt: startsAt, location: location, maxParticipants: maxParticipants
                )
            }
            dismiss()
        } catch {
            self.error = error.localizedDescription
        }
    }
}
