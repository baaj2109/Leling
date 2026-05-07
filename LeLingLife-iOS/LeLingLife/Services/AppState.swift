import Foundation
import SwiftUI

@MainActor
final class AppState: ObservableObject {
    @Published var user: AppUser?
    @Published var dimensions: [DimensionSummary] = []
    @Published var allServices: [ServiceItem] = []
    @Published var collections: [AppCollection] = []
    @Published var dimensionInfos: [DimensionInfo] = []
    @Published var tierInfos: [MemberTierInfo] = []
    @Published var statusInfos: [RecommendationStatusInfo] = []
    @Published var recommendation: Recommendation?
    @Published var wallet: WalletSummary?
    @Published var bookings: [Booking] = []
    @Published var events: [AppEvent] = []
    @Published var lastError: String?
    @Published var isLoading = false

    /// Tracks whether the user has a valid token. Drives login gate.
    @Published private(set) var isAuthenticated: Bool = false

    @Published var backendURL: String = "http://localhost:3000/api" {
        didSet {
            if let url = URL(string: backendURL) {
                Task { await APIClient.shared.setBaseURL(url) }
                UserDefaults.standard.set(backendURL, forKey: "app.backendURL")
            }
        }
    }

    init() {
        if let saved = UserDefaults.standard.string(forKey: "app.backendURL"),
           let url = URL(string: saved) {
            backendURL = saved
            Task { await APIClient.shared.setBaseURL(url) }
        }
        // Hydrate auth state from any persisted token.
        Task {
            let hasTok = await APIClient.shared.currentToken() != nil
            await MainActor.run { self.isAuthenticated = hasTok }
            if hasTok {
                await self.loadAll()
            } else {
                await self.loadPublic()
            }
        }
    }

    // MARK: - Auth flows

    func login(email: String, password: String) async throws {
        let resp = try await APIClient.shared.login(email: email, password: password)
        self.user = resp.user
        self.isAuthenticated = true
        await loadAll()
    }

    func signup(
        email: String, password: String, name: String,
        age: Int, phone: String, familyContact: String
    ) async throws {
        let resp = try await APIClient.shared.signup(
            email: email, password: password, name: name,
            age: age, phone: phone, familyContact: familyContact
        )
        self.user = resp.user
        self.isAuthenticated = true
        await loadAll()
    }

    func logout() async {
        await APIClient.shared.logout()
        self.isAuthenticated = false
        self.user = nil
        self.recommendation = nil
        self.wallet = nil
        self.bookings = []
    }

    // MARK: - Loading

    /// Public catalog data shown on login screen / public pages.
    func loadPublic() async {
        do {
            async let services = APIClient.shared.services()
            async let collections = APIClient.shared.collections()
            async let dimInfos = APIClient.shared.dimensionInfos()
            async let tierInfos = APIClient.shared.tierInfos()
            async let statusInfos = APIClient.shared.statusInfos()
            async let events = APIClient.shared.events()
            self.allServices = try await services
            self.collections = try await collections
            self.dimensionInfos = (try? await dimInfos) ?? []
            self.tierInfos = (try? await tierInfos) ?? []
            self.statusInfos = (try? await statusInfos) ?? []
            self.events = (try? await events) ?? []
        } catch {
            self.lastError = error.localizedDescription
        }
    }

    func reloadEvents() async {
        if let list = try? await APIClient.shared.events() {
            self.events = list
        }
    }

    @discardableResult
    func createEvent(
        title: String, description: String, category: EventCategory,
        startsAt: Date, location: String, maxParticipants: Int
    ) async throws -> AppEvent {
        let f = ISO8601DateFormatter()
        let isoStarts = f.string(from: startsAt)
        let evt = try await APIClient.shared.createEvent(
            title: title, description: description, category: category,
            startsAt: isoStarts, location: location, maxParticipants: maxParticipants
        )
        await reloadEvents()
        return evt
    }

    func updateEvent(_ id: String, patch: [String: Any]) async throws -> AppEvent {
        let updated = try await APIClient.shared.updateEvent(id: id, patch: patch)
        await reloadEvents()
        return updated
    }

    func deleteEvent(_ id: String) async throws {
        try await APIClient.shared.deleteEvent(id: id)
        await reloadEvents()
    }

    func joinEvent(_ id: String) async throws -> AppEvent {
        let evt = try await APIClient.shared.joinEvent(id: id)
        await reloadEvents()
        return evt
    }

    func leaveEvent(_ id: String) async throws -> AppEvent {
        let evt = try await APIClient.shared.leaveEvent(id: id)
        await reloadEvents()
        return evt
    }

    func loadAll() async {
        isLoading = true
        defer { isLoading = false }
        await loadPublic()
        do {
            async let user = APIClient.shared.currentUser()
            async let rec = APIClient.shared.currentRecommendation()
            async let wallet = APIClient.shared.walletSummary()
            async let bookings = APIClient.shared.bookings()

            self.user = try await user
            self.recommendation = (try? await rec)
            self.wallet = (try? await wallet)
            self.bookings = (try? await bookings) ?? []
            self.lastError = nil
        } catch APIError.unauthorized {
            // Token expired or revoked.
            await self.logout()
        } catch {
            self.lastError = error.localizedDescription
        }
    }

    // MARK: - Mutations

    func toggleRecommendationItem(_ item: RecommendationItem) async {
        do {
            let updated = try await APIClient.shared.toggleRecommendationItem(
                itemId: item.id,
                selected: !item.selected
            )
            self.recommendation = updated
        } catch {
            self.lastError = error.localizedDescription
        }
    }

    func confirmRecommendation() async {
        do {
            self.recommendation = try await APIClient.shared.confirmRecommendation()
        } catch {
            self.lastError = error.localizedDescription
        }
    }

    func topup(amount: Int, source: String) async {
        do {
            _ = try await APIClient.shared.topup(amount: amount, source: source)
            self.wallet = try await APIClient.shared.walletSummary()
            // Refresh user balance display
            self.user = try await APIClient.shared.currentUser()
        } catch {
            self.lastError = error.localizedDescription
        }
    }

    func createBooking(serviceId: String, note: String?) async throws -> Booking {
        let b = try await APIClient.shared.createBooking(serviceId: serviceId, note: note)
        self.bookings.insert(b, at: 0)
        return b
    }

    func cancelBooking(_ id: String) async {
        do {
            let updated = try await APIClient.shared.cancelBooking(id: id)
            if let i = bookings.firstIndex(where: { $0.id == id }) {
                bookings[i] = updated
            }
        } catch {
            self.lastError = error.localizedDescription
        }
    }

    func updateProfile(name: String?, age: Int?, phone: String?, familyContact: String?) async throws {
        let updated = try await APIClient.shared.updateMe(
            name: name, age: age, phone: phone, familyContact: familyContact
        )
        self.user = updated
    }

    // MARK: - Lookups

    func service(by id: String) -> ServiceItem? {
        allServices.first(where: { $0.id == id })
    }

    func info(for dim: Dimension) -> DimensionInfo? {
        dimensionInfos.first(where: { $0.id == dim })
    }

    func info(for tier: MemberTier) -> MemberTierInfo? {
        tierInfos.first(where: { $0.id == tier })
    }

    func info(for status: RecommendationStatus) -> RecommendationStatusInfo? {
        statusInfos.first(where: { $0.id == status })
    }
}
