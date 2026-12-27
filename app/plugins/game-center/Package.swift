// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "SwingTheoryGameCenter",
    platforms: [.iOS(.v16)],
    products: [
        .library(name: "SwingTheoryGameCenter", targets: ["GameCenterPlugin"])
    ],
    dependencies: [
        .package(name: "capacitor-ios", path: "../../ios/App/CapApp-SPM/symlinks/capacitor-ios")
    ],
    targets: [
        .target(
            name: "GameCenterPlugin",
            dependencies: [.product(name: "Capacitor", package: "capacitor-ios")],
            path: "ios/Sources/GameCenterPlugin")
    ]
)
