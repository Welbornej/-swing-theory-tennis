import Capacitor
import StoreKit

// The game sells one thing: the full game, once. Apple keeps the record, so nothing here is trusted unless Apple signed it.
@objc(StorePlugin)
public class StorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StorePlugin"
    public let jsName = "Store"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "state", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "review", returnType: CAPPluginReturnPromise)
    ]
    private var listener: Task<Void, Never>?

    // purchases can finish later, for example when a parent approves one
    override public func load() {
        listener = Task.detached { [weak self] in
            for await update in Transaction.updates {
                guard case .verified(let done) = update else { continue }
                await done.finish()
                self?.notifyListeners("changed", data: ["owned": done.revocationDate == nil])
            }
        }
    }

    deinit { listener?.cancel() }

    private func owned(_ id: String) async -> Bool {
        guard let last = await Transaction.latest(for: id), case .verified(let bought) = last else { return false }
        return bought.revocationDate == nil
    }

    // when this Apple account first got the app, or ordered it early. until is in seconds since 1970
    private func founder(_ until: Double) async -> Bool {
        guard until > 0, let app = try? await AppTransaction.shared, case .verified(let info) = app else { return false }
        let first = min(info.originalPurchaseDate, info.preorderDate ?? info.originalPurchaseDate)
        return first.timeIntervalSince1970 < until
    }

    @objc func state(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { return call.reject("id is missing") }
        let until = call.getDouble("until") ?? 0
        Task {
            var out: [String: Any] = ["owned": await owned(id), "founder": await founder(until)]
            if let product = try? await Product.products(for: [id]).first { out["price"] = product.displayPrice }
            call.resolve(out)
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { return call.reject("id is missing") }
        Task { @MainActor in
            do {
                guard let product = try await Product.products(for: [id]).first else { return call.reject("The store didn't answer") }
                switch try await product.purchase() {
                case .success(let result):
                    guard case .verified(let done) = result else { return call.reject("Apple couldn't check that purchase") }
                    await done.finish()
                    call.resolve(["owned": true])
                case .pending: call.resolve(["owned": false, "pending": true])
                default: call.resolve(["owned": false])
                }
            } catch { call.reject(error.localizedDescription) }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        guard let id = call.getString("id") else { return call.reject("id is missing") }
        let until = call.getDouble("until") ?? 0
        Task {
            try? await AppStore.sync()
            call.resolve(["owned": await owned(id), "founder": await founder(until)])
        }
    }

    @objc func review(_ call: CAPPluginCall) {
        Task { @MainActor in
            if let scene = self.bridge?.viewController?.view.window?.windowScene { AppStore.requestReview(in: scene) }
            call.resolve()
        }
    }
}
