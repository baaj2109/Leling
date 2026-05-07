import SwiftUI

/// Centralised palette & typography inspired by Club Tourism
/// (warm orange-red brand, deep navy text/icons, cream background).
enum Theme {
    // Brand
    static let brand     = Color(hex: "#E94E1B") // Club Tourism warm coral
    static let brandSoft = Color(hex: "#FCE5D9")
    static let navy      = Color(hex: "#1F3554") // headings, secondary brand
    static let navySoft  = Color(hex: "#E5EAF2")

    // Surfaces
    static let cream      = Color(hex: "#FAF6EE") // app background
    static let card       = Color(hex: "#FFFFFF")
    static let divider    = Color(hex: "#EDE6D8")

    // Text
    static let textPrimary   = Color(hex: "#1F3554")
    static let textSecondary = Color(hex: "#5C6678")
    static let textMuted     = Color(hex: "#94A0B5")

    /// Generic fallback used when catalog isn't loaded yet.
    static let fallbackDim = Color(hex: "#888888")
}

/// View-side helpers that resolve catalog values from AppState.
extension AppState {
    func tint(for dim: Dimension) -> Color {
        Color(hex: info(for: dim)?.tintHex ?? "#888888")
    }
    func icon(for dim: Dimension) -> String {
        info(for: dim)?.iconSystemName ?? "questionmark.circle"
    }
    func label(for dim: Dimension, locale: LocaleManager) -> String {
        guard let info = info(for: dim) else { return dim.rawValue }
        return locale.pick(info.label)
    }
    func subtitle(for dim: Dimension, locale: LocaleManager) -> String {
        guard let info = info(for: dim) else { return "" }
        return locale.pick(info.subtitle)
    }
    func label(for tier: MemberTier, locale: LocaleManager) -> String {
        guard let info = info(for: tier) else { return tier.rawValue }
        return locale.pick(info.label)
    }
    func label(for status: RecommendationStatus, locale: LocaleManager) -> String {
        guard let info = info(for: status) else { return status.rawValue }
        return locale.pick(info.label)
    }
}

extension Font {
    static let lelingTitle    = Font.system(size: 28, weight: .heavy)
    static let lelingHeadline = Font.system(size: 22, weight: .bold)
    static let lelingSection  = Font.system(size: 19, weight: .bold)
    static let lelingBody     = Font.system(size: 17)
    static let lelingCaption  = Font.system(size: 13)
    static let lelingChip     = Font.system(size: 13, weight: .semibold)
}

/// Pill / tag chip used for service tags.
struct TagChip: View {
    let text: String
    var tint: Color = Theme.brand
    var body: some View {
        Text(text)
            .font(.lelingChip)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(tint.opacity(0.14))
            .foregroundStyle(tint)
            .clipShape(Capsule())
    }
}

/// Decorative coloured square placeholder used as a "photo" for cards.
struct HeroBlock: View {
    let symbol: String
    let color: Color
    var height: CGFloat = 120
    var body: some View {
        ZStack {
            LinearGradient(
                colors: [color, color.opacity(0.78)],
                startPoint: .topLeading, endPoint: .bottomTrailing
            )
            // Subtle pattern dots
            GeometryReader { geo in
                ForEach(0..<3, id: \.self) { i in
                    Circle()
                        .fill(Color.white.opacity(0.08))
                        .frame(width: 90, height: 90)
                        .offset(
                            x: CGFloat(i) * 70 - 20,
                            y: CGFloat(i) * 30 + (geo.size.height - 80)
                        )
                }
            }
            Image(systemName: symbol)
                .font(.system(size: height * 0.42, weight: .regular))
                .foregroundStyle(.white)
                .shadow(color: color.opacity(0.3), radius: 4, y: 2)
        }
        .frame(height: height)
        .clipped()
    }
}
