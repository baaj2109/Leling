import SwiftUI

struct LoginView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState

    @State private var email = ""
    @State private var password = ""
    @State private var error: String?
    @State private var submitting = false
    @State private var showSignup = false

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Theme.brand, Color(hex: "#F08C5E")],
                startPoint: .topLeading, endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            ScrollView {
                VStack(spacing: 0) {
                    header
                        .padding(.top, 40)
                        .padding(.horizontal, 24)
                        .padding(.bottom, 36)

                    VStack(alignment: .leading, spacing: 18) {
                        Text(locale.string("auth.login.title"))
                            .font(.system(size: 26, weight: .heavy))
                            .foregroundStyle(Theme.navy)

                        if let err = error {
                            Text(err)
                                .font(.lelingCaption)
                                .padding(10)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(Color.red.opacity(0.1))
                                .foregroundStyle(.red)
                                .clipShape(RoundedRectangle(cornerRadius: 8))
                        }

                        formField(label: locale.string("auth.email"), text: $email,
                                  keyboard: .emailAddress, content: .emailAddress)
                        formField(label: locale.string("auth.password"), text: $password,
                                  secure: true, content: .password)

                        Button {
                            Task { await login() }
                        } label: {
                            HStack {
                                if submitting { ProgressView().tint(.white) }
                                Text(locale.string("auth.login"))
                                    .font(.system(size: 17, weight: .heavy))
                                    .foregroundStyle(.white)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 14)
                            .background(Theme.brand)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                        }
                        .disabled(submitting || email.isEmpty || password.isEmpty)
                        .padding(.top, 4)

                        Button {
                            showSignup = true
                        } label: {
                            HStack(spacing: 6) {
                                Text(locale.string("auth.no.account"))
                                    .foregroundStyle(Theme.textSecondary)
                                Text(locale.string("auth.signup"))
                                    .foregroundStyle(Theme.brand)
                                    .fontWeight(.bold)
                            }
                            .font(.lelingCaption)
                            .frame(maxWidth: .infinity)
                            .padding(.top, 6)
                        }

                        Text(locale.string("auth.demo.hint"))
                            .font(.system(size: 11))
                            .foregroundStyle(Theme.textMuted)
                            .frame(maxWidth: .infinity, alignment: .center)
                    }
                    .padding(24)
                    .background(Theme.cream)
                    .clipShape(.rect(cornerRadii: .init(topLeading: 28, topTrailing: 28)))
                }
            }
        }
        .sheet(isPresented: $showSignup) {
            SignupView()
                .environmentObject(locale)
                .environmentObject(appState)
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                RoundedRectangle(cornerRadius: 6)
                    .fill(Color.white)
                    .frame(width: 18, height: 18)
                Text(locale.string("app.name"))
                    .font(.system(size: 22, weight: .heavy))
                    .foregroundStyle(.white)
            }
            Text(locale.string("auth.welcome.title"))
                .font(.system(size: 32, weight: .heavy))
                .foregroundStyle(.white)
                .lineLimit(3)
                .fixedSize(horizontal: false, vertical: true)
            Text(locale.string("auth.welcome.body"))
                .font(.lelingBody)
                .foregroundStyle(.white.opacity(0.92))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func login() async {
        submitting = true
        error = nil
        defer { submitting = false }
        do {
            try await appState.login(email: email, password: password)
        } catch APIError.unauthorized, APIError.http(401) {
            error = locale.string("auth.error.invalid")
        } catch {
            self.error = error.localizedDescription
        }
    }

    @ViewBuilder
    private func formField(
        label: String, text: Binding<String>,
        secure: Bool = false,
        keyboard: UIKeyboardType = .default,
        content: UITextContentType? = nil
    ) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(label)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(Theme.textSecondary)
            Group {
                if secure {
                    SecureField("", text: text)
                } else {
                    TextField("", text: text)
                        .keyboardType(keyboard)
                        .textInputAutocapitalization(content == .emailAddress ? .never : .sentences)
                        .autocorrectionDisabled(content == .emailAddress)
                }
            }
            .textContentType(content)
            .padding(12)
            .background(Color.white)
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(Theme.divider, lineWidth: 1))
            .clipShape(RoundedRectangle(cornerRadius: 10))
        }
    }
}

struct SignupView: View {
    @EnvironmentObject var locale: LocaleManager
    @EnvironmentObject var appState: AppState
    @Environment(\.dismiss) var dismiss

    @State private var email = ""
    @State private var password = ""
    @State private var name = ""
    @State private var age: Int = 65
    @State private var phone = ""
    @State private var familyContact = ""
    @State private var error: String?
    @State private var submitting = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    field(locale.string("auth.email"), text: $email, keyboard: .emailAddress)
                    SecureField(locale.string("auth.password"), text: $password)
                }
                Section {
                    field(locale.string("auth.name"), text: $name)
                    HStack {
                        Text(locale.string("auth.age"))
                        Spacer()
                        TextField("", value: $age, format: .number)
                            .keyboardType(.numberPad)
                            .multilineTextAlignment(.trailing)
                            .frame(width: 80)
                    }
                    field(locale.string("auth.phone"), text: $phone)
                    field(locale.string("auth.familyContact"), text: $familyContact)
                }
                if let err = error {
                    Section { Text(err).foregroundStyle(.red) }
                }
                Section {
                    Button {
                        Task { await submit() }
                    } label: {
                        HStack {
                            Spacer()
                            if submitting { ProgressView() }
                            Text(locale.string("auth.signup"))
                                .fontWeight(.bold)
                            Spacer()
                        }
                    }
                    .disabled(submitting || email.isEmpty || password.count < 6 || name.isEmpty)
                }
            }
            .navigationTitle(Text(locale.string("auth.signup.title")))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button(locale.string("common.cancel")) { dismiss() }
                }
            }
        }
    }

    private func submit() async {
        submitting = true
        error = nil
        defer { submitting = false }
        do {
            try await appState.signup(
                email: email, password: password, name: name,
                age: age, phone: phone, familyContact: familyContact
            )
            dismiss()
        } catch APIError.http(409) {
            error = locale.string("auth.error.exists")
        } catch {
            self.error = error.localizedDescription
        }
    }

    @ViewBuilder
    private func field(_ label: String, text: Binding<String>, keyboard: UIKeyboardType = .default) -> some View {
        HStack {
            Text(label)
                .foregroundStyle(Theme.textSecondary)
                .frame(minWidth: 80, alignment: .leading)
            TextField("", text: text)
                .keyboardType(keyboard)
                .textInputAutocapitalization(keyboard == .emailAddress ? .never : .sentences)
                .autocorrectionDisabled(keyboard == .emailAddress)
                .multilineTextAlignment(.trailing)
        }
    }
}
