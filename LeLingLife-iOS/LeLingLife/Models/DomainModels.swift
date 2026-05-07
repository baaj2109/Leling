import Foundation

/// Backend's `LocalizedString` shape: `{ "zh-Hant": "...", "zh-Hans": "...", "en": "..." }`.
struct LocalizedTrio: Codable, Hashable {
    let zhHant: String
    let zhHans: String
    let en: String

    enum CodingKeys: String, CodingKey {
        case zhHant = "zh-Hant"
        case zhHans = "zh-Hans"
        case en
    }
}

enum Dimension: String, Codable, CaseIterable, Identifiable {
    case food, housing, transport, travel, entertainment, health, endoflife

    var id: String { rawValue }
}

/// Server-supplied definition (label / icon / colour) for one dimension.
struct DimensionInfo: Codable, Identifiable, Hashable {
    let id: Dimension
    let label: LocalizedTrio
    let subtitle: LocalizedTrio
    let iconSystemName: String
    let emoji: String
    let tintHex: String
    let order: Int
}

struct MemberTierInfo: Codable, Identifiable, Hashable {
    let id: MemberTier
    let label: LocalizedTrio
    let order: Int
}

struct RecommendationStatusInfo: Codable, Identifiable, Hashable {
    let id: RecommendationStatus
    let label: LocalizedTrio
}

struct DimensionSummary: Codable, Identifiable {
    let id: Dimension
    let count: Int
}

struct ServiceItem: Codable, Identifiable, Hashable {
    let id: String
    let dimension: Dimension
    let name: LocalizedTrio
    let description: LocalizedTrio
    let provider: LocalizedTrio
    let price: Int
    let iconSystemName: String
    let tags: [String]?
    let themeColorHex: String?

    /// Fallback colour when service has no explicit theme. Caller should
    /// prefer `appState.tint(for: service.dimension)` to get the catalog
    /// colour; this exists for SwiftUI Previews / loose contexts.
    var displayThemeHex: String {
        themeColorHex ?? "#888888"
    }
}

struct AppCollection: Codable, Identifiable, Hashable {
    let id: String
    let title: LocalizedTrio
    let subtitle: LocalizedTrio
    let serviceIds: [String]
    let iconSystemName: String
    let heroColorHex: String
    let order: Int
}

enum MemberTier: String, Codable {
    case basic, silver, gold
}

struct AppUser: Codable, Identifiable {
    let id: String
    let email: String
    let name: String
    let age: Int
    let phone: String
    let tier: MemberTier
    let walletBalance: Int
    let yearlyFeeExpiresAt: String
    let familyContact: String
}

struct AuthResponse: Codable {
    let user: AppUser
    let token: String
}

enum BookingStatus: String, Codable {
    case pending, confirmed, completed, cancelled
}

struct Booking: Codable, Identifiable, Hashable {
    let id: String
    let userId: String
    let serviceId: String
    let priceAtBooking: Int
    var status: BookingStatus
    let note: String?
    let createdAt: String
}

enum EventCategory: String, Codable, CaseIterable, Identifiable {
    case walking, reading, dining, exercise, learning, social, travel, other
    var id: String { rawValue }
    var localizationKey: String { "events.cat.\(rawValue)" }

    var iconSystemName: String {
        switch self {
        case .walking: return "figure.walk"
        case .reading: return "book.fill"
        case .dining: return "fork.knife"
        case .exercise: return "figure.run"
        case .learning: return "graduationcap.fill"
        case .social: return "person.3.fill"
        case .travel: return "airplane"
        case .other: return "sparkles"
        }
    }
    var defaultHex: String {
        switch self {
        case .walking: return "#81B29A"
        case .reading: return "#0077B6"
        case .dining: return "#E07A5F"
        case .exercise: return "#D62828"
        case .learning: return "#3D405B"
        case .social: return "#F4A261"
        case .travel: return "#0077B6"
        case .other: return "#6A4C93"
        }
    }
}

enum EventStatus: String, Codable {
    case open, full, cancelled, completed
}

struct AppEvent: Codable, Identifiable, Hashable {
    let id: String
    let hostUserId: String
    let hostName: String
    let title: String
    let description: String
    let category: EventCategory
    let startsAt: String
    let location: String
    let maxParticipants: Int
    let participantIds: [String]
    let status: EventStatus
    let iconSystemName: String
    let themeColorHex: String
    let createdAt: String
}

enum RecommendationStatus: String, Codable {
    case pending_confirmation, confirmed, completed
}

struct RecommendationItem: Codable, Identifiable, Hashable {
    let id: String
    let serviceId: String
    let plannerNote: LocalizedTrio
    var selected: Bool
}

struct Recommendation: Codable, Identifiable {
    let id: String
    let weekOf: String
    let plannerName: String
    var status: RecommendationStatus
    let createdAt: String
    var items: [RecommendationItem]
}

enum WalletTxType: String, Codable {
    case topup, spend, refund
    var localizationKey: String { "wallet.tx.\(rawValue)" }
}

struct WalletTransaction: Codable, Identifiable {
    let id: String
    let type: WalletTxType
    let amount: Int
    let description: LocalizedTrio
    let createdAt: String
}

struct WalletSummary: Codable {
    let balance: Int
    let transactions: [WalletTransaction]
}
