import Foundation

enum APIError: LocalizedError {
    case badURL
    case http(Int)
    case decoding(Error)
    case transport(Error)
    case unauthorized

    var errorDescription: String? {
        switch self {
        case .badURL: return "Bad URL"
        case .http(let code): return "HTTP \(code)"
        case .decoding(let e): return "Decode: \(e.localizedDescription)"
        case .transport(let e): return e.localizedDescription
        case .unauthorized: return "尚未登入"
        }
    }
}

actor APIClient {
    static let shared = APIClient()

    private static let tokenKey = "app.authToken"

    /// Default points at the local NestJS dev server. The Settings screen
    /// lets the user override this at runtime.
    private(set) var baseURL: URL = URL(string: "http://localhost:3000/api")!
    private var token: String? = UserDefaults.standard.string(forKey: APIClient.tokenKey)

    func setBaseURL(_ url: URL) { baseURL = url }

    func setToken(_ value: String?) {
        token = value
        if let v = value {
            UserDefaults.standard.set(v, forKey: Self.tokenKey)
        } else {
            UserDefaults.standard.removeObject(forKey: Self.tokenKey)
        }
    }

    func currentToken() -> String? { token }

    // MARK: - Auth

    func login(email: String, password: String) async throws -> AuthResponse {
        struct Body: Encodable { let email: String; let password: String }
        let resp: AuthResponse = try await post(
            "auth/login",
            body: Body(email: email, password: password),
            authed: false
        )
        setToken(resp.token)
        return resp
    }

    func signup(email: String, password: String, name: String,
                age: Int? = nil, phone: String? = nil,
                familyContact: String? = nil) async throws -> AuthResponse {
        struct Body: Encodable {
            let email: String; let password: String; let name: String
            let age: Int?; let phone: String?; let familyContact: String?
        }
        let resp: AuthResponse = try await post(
            "auth/signup",
            body: Body(
                email: email, password: password, name: name,
                age: age, phone: phone, familyContact: familyContact
            ),
            authed: false
        )
        setToken(resp.token)
        return resp
    }

    func authMe() async throws -> AppUser {
        try await get("auth/me")
    }

    func logout() {
        setToken(nil)
    }

    // MARK: - Catalog / public-ish

    func dimensions() async throws -> [DimensionSummary] {
        try await get("services/dimensions", authed: false)
    }

    func services(in dimension: Dimension? = nil) async throws -> [ServiceItem] {
        if let dim = dimension {
            return try await get("services?dimension=\(dim.rawValue)", authed: false)
        }
        return try await get("services", authed: false)
    }

    func service(id: String) async throws -> ServiceItem {
        try await get("services/\(id)", authed: false)
    }

    func collections() async throws -> [AppCollection] {
        try await get("collections", authed: false)
    }

    func collection(id: String) async throws -> AppCollection {
        try await get("collections/\(id)", authed: false)
    }

    func dimensionInfos() async throws -> [DimensionInfo] {
        try await get("catalog/dimensions", authed: false)
    }

    func tierInfos() async throws -> [MemberTierInfo] {
        try await get("catalog/tiers", authed: false)
    }

    func statusInfos() async throws -> [RecommendationStatusInfo] {
        try await get("catalog/statuses", authed: false)
    }

    func currentRecommendation() async throws -> Recommendation {
        try await get("recommendations/current", authed: false)
    }

    // MARK: - Authenticated

    func currentUser() async throws -> AppUser {
        try await get("users/me")
    }

    func updateMe(name: String?, age: Int?, phone: String?, familyContact: String?) async throws -> AppUser {
        struct Body: Encodable {
            let name: String?; let age: Int?; let phone: String?; let familyContact: String?
        }
        return try await patch("users/me", body: Body(name: name, age: age, phone: phone, familyContact: familyContact))
    }

    func toggleRecommendationItem(itemId: String, selected: Bool) async throws -> Recommendation {
        try await patch("recommendations/items/\(itemId)", body: ["selected": selected])
    }

    func confirmRecommendation() async throws -> Recommendation {
        try await post("recommendations/confirm", body: EmptyBody())
    }

    func walletSummary() async throws -> WalletSummary {
        try await get("wallet")
    }

    func topup(amount: Int, source: String = "self") async throws -> WalletTransaction {
        struct Body: Encodable { let amount: Int; let source: String }
        return try await post("wallet/topup", body: Body(amount: amount, source: source))
    }

    func bookings() async throws -> [Booking] {
        try await get("bookings")
    }

    func createBooking(serviceId: String, note: String?) async throws -> Booking {
        struct Body: Encodable { let serviceId: String; let note: String? }
        return try await post("bookings", body: Body(serviceId: serviceId, note: note))
    }

    func cancelBooking(id: String) async throws -> Booking {
        try await post("bookings/\(id)/cancel", body: EmptyBody())
    }

    // MARK: - Events

    func events() async throws -> [AppEvent] {
        try await get("events", authed: false)
    }

    func event(id: String) async throws -> AppEvent {
        try await get("events/\(id)", authed: false)
    }

    func createEvent(
        title: String, description: String, category: EventCategory,
        startsAt: String, location: String, maxParticipants: Int
    ) async throws -> AppEvent {
        struct Body: Encodable {
            let title: String; let description: String; let category: String
            let startsAt: String; let location: String; let maxParticipants: Int
        }
        return try await post("events", body: Body(
            title: title, description: description, category: category.rawValue,
            startsAt: startsAt, location: location, maxParticipants: maxParticipants
        ))
    }

    func updateEvent(id: String, patch: [String: Any]) async throws -> AppEvent {
        let data = try JSONSerialization.data(withJSONObject: patch)
        return try await sendRaw(path: "events/\(id)", method: "PATCH", body: data, authed: true)
    }

    func deleteEvent(id: String) async throws {
        struct DeletedResp: Decodable { let deleted: String }
        let _: DeletedResp = try await sendRaw(path: "events/\(id)", method: "DELETE", body: nil, authed: true)
    }

    func joinEvent(id: String) async throws -> AppEvent {
        try await post("events/\(id)/join", body: EmptyBody())
    }

    func leaveEvent(id: String) async throws -> AppEvent {
        try await post("events/\(id)/leave", body: EmptyBody())
    }

    /// Convenience for serializing `[String: Any]` patch bodies.
    private func sendRaw<T: Decodable>(
        path: String, method: String, body: Data?, authed: Bool
    ) async throws -> T {
        try await send(path: path, method: method, body: body, authed: authed)
    }

    // MARK: - Internals

    private struct EmptyBody: Encodable {}

    private func get<T: Decodable>(_ path: String, authed: Bool = true) async throws -> T {
        try await send(path: path, method: "GET", body: nil, authed: authed)
    }

    private func post<B: Encodable, T: Decodable>(
        _ path: String, body: B, authed: Bool = true
    ) async throws -> T {
        try await send(path: path, method: "POST", body: try JSONEncoder().encode(body), authed: authed)
    }

    private func patch<B: Encodable, T: Decodable>(
        _ path: String, body: B, authed: Bool = true
    ) async throws -> T {
        try await send(path: path, method: "PATCH", body: try JSONEncoder().encode(body), authed: authed)
    }

    private func send<T: Decodable>(
        path: String, method: String, body: Data?, authed: Bool
    ) async throws -> T {
        guard let url = URL(string: path, relativeTo: baseURL) else { throw APIError.badURL }
        var req = URLRequest(url: url)
        req.httpMethod = method
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("application/json", forHTTPHeaderField: "Accept")
        if authed, let tok = token {
            req.setValue("Bearer \(tok)", forHTTPHeaderField: "Authorization")
        }
        req.httpBody = body

        let (data, resp): (Data, URLResponse)
        do {
            (data, resp) = try await URLSession.shared.data(for: req)
        } catch {
            throw APIError.transport(error)
        }

        if let http = resp as? HTTPURLResponse, !(200..<300).contains(http.statusCode) {
            if http.statusCode == 401 { throw APIError.unauthorized }
            throw APIError.http(http.statusCode)
        }

        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw APIError.decoding(error)
        }
    }
}
