import Capacitor
import GameKit

@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "signIn", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "score", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "award", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise)
    ]
    private var waiting: [CAPPluginCall] = []

    // Apple shows its own sign-in sheet if it needs one. Answers with on: true or false
    @objc public func signIn(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated {
                call.resolve(["on": true])
                return
            }
            self.waiting.append(call)
            GKLocalPlayer.local.authenticateHandler = { [weak self] screen, _ in
                guard let self = self else { return }
                if let screen = screen {
                    self.bridge?.viewController?.present(screen, animated: true)
                    return
                }
                let done = self.waiting
                self.waiting = []
                done.forEach { $0.resolve(["on": GKLocalPlayer.local.isAuthenticated]) }
            }
        }
    }

    @objc public func score(_ call: CAPPluginCall) {
        guard GKLocalPlayer.local.isAuthenticated, let board = call.getString("board"), let value = call.getInt("value") else {
            call.resolve(["sent": false])
            return
        }
        GKLeaderboard.submitScore(value, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [board]) { error in
            call.resolve(["sent": error == nil])
        }
    }

    @objc public func award(_ call: CAPPluginCall) {
        let ids = (call.getArray("ids") ?? []).compactMap { $0 as? String }
        guard GKLocalPlayer.local.isAuthenticated, !ids.isEmpty else {
            call.resolve(["sent": false])
            return
        }
        let list = ids.map { id -> GKAchievement in
            let won = GKAchievement(identifier: id)
            won.percentComplete = 100
            won.showsCompletionBanner = true
            return won
        }
        GKAchievement.report(list) { error in
            call.resolve(["sent": error == nil])
        }
    }

    @objc public func show(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else {
                call.resolve(["shown": false])
                return
            }
            GKAccessPoint.shared.trigger(state: .leaderboards) {}
            call.resolve(["shown": true])
        }
    }
}
