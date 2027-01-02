import XCTest

// Real fingers on a simulated iPhone. Nothing here stops at the first problem: it writes down what it saw and moves on
final class Play: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "app.swingtheory.tennis")
    let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    typealias S = [String: Any]

    override func setUp() { continueAfterFailure = true; Play.hurry }
    // Apple's tester waits for everything on the screen to stop moving before each tap, up to two minutes. A game never stops moving
    static let hurry: Void = {
        guard let c: AnyClass = NSClassFromString("XCUIApplicationProcess") else { return }
        for (n, mine) in [("waitForQuiescenceIncludingAnimationsIdle:", #selector(Play.go1(_:))), ("waitForQuiescenceIncludingAnimationsIdle:isPreEvent:", #selector(Play.go2(_:_:)))] {
            if let theirs = class_getInstanceMethod(c, NSSelectorFromString(n)), let m = class_getInstanceMethod(Play.self, mine) { method_setImplementation(theirs, method_getImplementation(m)) }
        }
    }()
    @objc func go1(_ a: Bool) {}
    @objc func go2(_ a: Bool, _ b: Bool) -> Bool { true }

    // MARK: talking to the go-between
    @discardableResult func web(_ path: String, _ body: String? = nil, wait: TimeInterval = 70) -> String {
        var r = URLRequest(url: URL(string: "http://127.0.0.1:9009" + path)!); r.timeoutInterval = wait
        if let b = body { r.httpMethod = "POST"; r.httpBody = b.data(using: .utf8) }
        let sem = DispatchSemaphore(value: 0); var out = ""
        URLSession.shared.dataTask(with: r) { d, _, _ in if let d = d { out = String(data: d, encoding: .utf8) ?? "" }; sem.signal() }.resume()
        _ = sem.wait(timeout: .now() + wait + 5); return out
    }
    func state() -> S { (try? JSONSerialization.jsonObject(with: web("/state").data(using: .utf8)!)) as? S ?? [:] }
    func note(_ t: String) { web("/note", t) }
    func check(_ ok: Bool, _ what: String, _ extra: String = "") { note((ok ? "PASS " : "FAIL ") + what + (extra.isEmpty ? "" : "  [" + extra + "]")); if !ok { let n = what.lowercased().filter { $0.isLetter || $0 == " " }.replacingOccurrences(of: " ", with: "-"); shot("fail-" + String(n.prefix(40))) } }
    func shot(_ n: String) { web("/shot?name=" + n) }
    func sleepFor(_ s: Double) { Thread.sleep(forTimeInterval: s) }
    @discardableResult func js(_ code: String, _ sec: Double = 12) -> String {
        web("/js", code); let t = Date(); while Date().timeIntervalSince(t) < sec { sleepFor(0.2); let a = web("/answer"); if !a.isEmpty { return a } }; return "no answer"
    }
    @discardableResult func until(_ sec: Double, _ f: (S) -> Bool) -> S? { let t = Date(); while Date().timeIntervalSince(t) < sec * Play.calm { let s = state(); if num(s, "age") < 4 * Play.calm, f(s) { return s }; sleepFor(0.12) }; return nil }
    static let calm = Double(ProcessInfo.processInfo.environment["CALM"] ?? "1") ?? 1    // more patience on a slow Mac

    func str(_ s: S, _ k: String) -> String { s[k] as? String ?? "" }
    func num(_ s: S, _ k: String) -> Double { (s[k] as? NSNumber)?.doubleValue ?? 0 }
    func yes(_ s: S, _ k: String) -> Bool { (s[k] as? NSNumber)?.boolValue ?? false }
    func arr(_ s: S, _ k: String) -> [Double] { (s[k] as? [Any])?.map { ($0 as? NSNumber)?.doubleValue ?? 0 } ?? [] }
    func brief(_ s: S) -> String { "\(str(s, "mode")):\(str(s, "phase")) pt \(num(s, "pt")) log \(num(s, "log")) frozen \(yes(s, "frozen")) sheet \(yes(s, "sheet")) hint \(str(s, "hint").prefix(60)) errs \(num(s, "errs"))" }

    // MARK: fingers
    // an iPad shows an iPhone app bigger, in the middle of the screen, so taps have to be moved and stretched the same way
    static var pad: (Double, Double)? = nil
    static let big = XCUIScreen.main.screenshot().image.size
    func at(_ x: Double, _ y: Double) -> XCUICoordinate {
        guard Play.big.width > 700 else { return app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y)) }
        if Play.pad == nil { let z = arr(state(), "size"), c = Play.big, k = min(Double(c.width) / z[0], Double(c.height) / z[1]); Play.pad = (k, (Double(c.width) - z[0] * k) / 2); note("  iPad: screen \(c.width) x \(c.height), app \(z), \(k) times bigger") }
        let (k, ox) = Play.pad!; return board.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: ox + x * k, dy: y * k))
    }
    func flick(_ x: Double, _ y: Double, _ dy: Double) { at(x, y).press(forDuration: 0.03, thenDragTo: at(x, y + dy), withVelocity: XCUIGestureVelocity(1500), thenHoldForDuration: 0) }
    func hit(_ s: S) { let p = arr(s, "at"); guard p.count > 1 else { return }
        switch str(s, "want") { case "top": flick(p[0], p[1], -110); case "slice": flick(p[0], p[1], 110); case "double": at(p[0], p[1]).doubleTap(); default: at(p[0], p[1]).tap() } }
    func buttons(_ s: S) -> [(String, Double, Double, String, Bool)] { (s["btn"] as? [[Any]] ?? []).map { ($0[0] as? String ?? "", ($0[1] as? NSNumber)?.doubleValue ?? 0, ($0[2] as? NSNumber)?.doubleValue ?? 0, $0[5] as? String ?? "", ($0[6] as? NSNumber)?.boolValue ?? false) } }
    @discardableResult func tap(_ label: String, _ sec: Double = 8) -> Bool {
        var hitIt: (Double, Double)?
        until(sec) { s in if let b = self.buttons(s).first(where: { $0.0.range(of: label, options: .caseInsensitive) != nil && !$0.4 }) { hitIt = (b.1, b.2); return true }; return false }
        guard let p = hitIt else { note("  (no button called \(label): \(buttons(state()).map { $0.0 }.joined(separator: " | ").prefix(300)))"); return false }
        at(p.0, p.1).tap(); sleepFor(0.5); return true
    }
    // plays with real fingers until something is true
    var tries = 0, landed = 0, wrong: [String] = []
    @discardableResult func play(_ sec: Double, _ stop: (S) -> Bool) -> S? {
        let t = Date()
        while Date().timeIntervalSince(t) < sec {
            let s = state(); if num(s, "age") > 6 { sleepFor(0.3); continue }; if stop(s) { return s }
            if yes(s, "sheet") { sleepFor(0.3); continue }
            if yes(s, "held") { let g = arr(s, "stage"); at(g[0] + g[2] / 2, g[1] + g[3] * 0.7).tap(); sleepFor(0.5); continue }
            let ph = str(s, "phase")
            if ph == "result" { if let b = buttons(s).first(where: { $0.3 == "next" || $0.3 == "train" }) { at(b.1, b.2).tap(); sleepFor(0.5) } else { sleepFor(0.2) }; continue }
            if ph == "after", num(s, "t") > 0.8 { let g = arr(s, "stage"); at(g[0] + g[2] / 2, g[1] + g[3] / 2).tap(); sleepFor(0.4); continue }
            if ph == "out", yes(s, "need") { let g = arr(s, "stage"); flick(g[0] + g[2] / 2, g[1] + g[3] * 0.8, -110); sleepFor(0.4); continue }
            if !arr(s, "at").isEmpty {
                let log = num(s, "log"), want = str(s, "want"), p = arr(s, "at"); tries += 1; hit(s)
                var got = ""; let ok = until(2.5) { q in if let k = q["pick"] as? [Any] { got = "\(k[0])"; let dx = ((k[1] as? NSNumber)?.doubleValue ?? 0) - p[2], dy = ((k[2] as? NSNumber)?.doubleValue ?? 0) - p[3]; if abs(dx) > 0.8 || abs(dy) > 1.6 { got += String(format: " off by %.1f,%.1f", dx, dy) }; return true }; return self.num(q, "log") > log || self.str(q, "phase") != ph }
                if ok != nil { landed += 1; let w = want == "double" ? "power" : want; if !got.isEmpty, !got.hasPrefix(w) || got.contains("off") { wrong.append("\(want)->\(got)") } } else { wrong.append("\(want) ignored: \(str(state(), "hint").prefix(50))") }
                continue
            }
            sleepFor(0.08)
        }
        return nil
    }
    func still(_ s: S) -> Bool { let c = arr(s, "scroll"), v = arr(s, "vv"); return c.reduce(0) { $0 + abs($1) } == 0 && (v.isEmpty || (v[0] == 0 && v[1] == 1)) }

    // MARK: the tests
    func test08_Intro() {
        for k in 1...3 {
            app.launch(); note("--- opening \(k)")
            for i in 0..<8 { shot("08-\(k)-\(i)"); sleepFor(0.25) }
            let s = until(90) { self.yes($0, "ready") }; check(s != nil, "opening \(k): the court loads")
            sleepFor(2); note(js("return '\\n'+window.__tl.join('\\n')")); app.terminate(); sleepFor(1)
        }
        app.launch(); until(90) { self.yes($0, "ready") }; sleepFor(12)
        let blob = "URL.createObjectURL(new Blob([await(await fetch('intro/night.mp4')).arrayBuffer()],{type:'video/mp4'}))"
        note("blob, sound: " + js("return await __try(\(blob),false)", 25)); note("blob, muted: " + js("return await __try(\(blob),true)", 25))
        note("file, sound: " + js("return await __try('intro/night.mp4',false)", 25)); note("file, muted: " + js("return await __try('intro/night.mp4',true)", 25))
        note("bytes: " + js("const r=await fetch('intro/night.mp4');const b=await r.arrayBuffer();return [r.status,r.type,b.byteLength,r.headers.get('content-type')].join(' ')", 25))
    }
    func test01_NewPlayer() {
        app.launch(); let s = until(150) { self.yes($0, "ready") }; check(s != nil, "The court loads", "\(num(state(), "n")) \(s.map { "\($0["size"] ?? "")" } ?? "")"); sleepFor(3); shot("01-first-open")
        note("  buttons: " + buttons(state()).map { $0.0 }.joined(separator: " | "))
        check(until(40) { self.str($0, "mode") == "lesson" } != nil, "Left alone, the first point starts by itself", brief(state())); sleepFor(2); shot("01b-by-itself"); tap("Home"); check(until(10) { self.str($0, "phase") == "home" } != nil, "Home from there"); sleepFor(1)
        check(tap("Played before? Open your game"), "Played before can be tapped"); check(until(8) { self.yes($0, "sheet") } != nil, "It asks for a name")
        tap("First name"); let b = buttons(state()).first { $0.3 == "nm" }; if let b = b { at(b.1, b.2).tap() }; sleepFor(1.5)
        let up = app.keyboards.firstMatch.waitForExistence(timeout: 6); check(up, "The keyboard comes up"); shot("02-name-keyboard")
        let k = state(); note("  with the keyboard up: \(k["vv"] ?? "") \(k["scroll"] ?? "") focus \(str(k, "focus"))"); note("  still reachable: " + buttons(k).map { "\($0.0) @\($0.2)" }.joined(separator: " | "))
        if up { app.typeText("Tess") }; sleepFor(0.6); shot("03-name-typed"); tap("Let's play"); var h = until(15) { !self.yes($0, "sheet") && self.str($0, "name") == "Tess" }; for _ in 0..<3 where h == nil { note("  tapping Let's play again"); tap("Let's play"); h = until(20) { !self.yes($0, "sheet") && self.str($0, "name") == "Tess" } }
        check(h != nil, "Typing a name signs in", brief(state())); check(tap("Start playing"), "Start playing can be tapped"); let m = until(20) { self.str($0, "mode") == "lesson" }
        check(m != nil, "Start playing goes straight to the first point", brief(state())); sleepFor(1.5); check(still(state()), "The screen is back in place after typing", "\(state()["scroll"] ?? "") \(state()["vv"] ?? "")"); shot("04-lesson")
        check(play(120) { self.str($0, "mode") == "spins" } != nil, "The first point, played with fingers", brief(state())); shot("05-spins")
        check(play(150) { self.str($0, "mode") == "spins" && self.str($0, "phase") == "result" } != nil, "The three spins, played with fingers", brief(state())); sleepFor(1); shot("06-spins-end")
        // the coach sits in on the first game of the first match
        var on = until(6) { self.str($0, "mode") == "set" }; for i in 0..<4 where on == nil { if i > 0 { note("  tapping For fun again") }; tap("For fun"); on = until(20) { self.str($0, "mode") == "set" } }; check(on != nil, "The spins lead into the first match", brief(state())); check(play(420) { self.str($0, "mode") == "set" && self.str($0, "games") != "0-0" && !self.str($0, "games").isEmpty } != nil, "The first game with the coach", brief(state())); sleepFor(1); shot("07-coached")
        let sn = until(20) { let q = $0["snd"] as? S ?? [:]; return self.yes(q, "music") && self.num(q, "loud") > 0.001 && self.str(q, "ctx") == "running" }?["snd"] as? S; check(sn != nil, "The music is playing", "\(sn ?? state()["snd"] as? S ?? [:])"); check(yes(sn ?? state()["snd"] as? S ?? [:], "voices"), "The voices arrived")
        note("  fingers so far: \(tries) tries, \(landed) landed. Not as meant: \(wrong.prefix(14).joined(separator: "; "))"); let e = state(); check(num(e, "errs") == 0, "No errors in the lessons", "\(e["errList"] ?? "")")
    }
    func test02_MatchWithFingers() {
        let t0 = tries, l0 = landed; wrong = []; let r = play(480) { self.str($0, "mode") == "set" && self.str($0, "phase") == "final" }
        check(r != nil, "A whole match with fingers", brief(state())); sleepFor(2); shot("10-match-over"); note("  \(tries - t0) tries, \(landed - l0) landed. Not as meant (\(wrong.count)): \(wrong.prefix(20).joined(separator: "; "))")
        let s = state(); check(num(s, "over") <= 1, "The end screen fits", "\(num(s, "over"))"); check(num(s, "errs") == 0, "No errors in the match", "\(s["errList"] ?? "")"); note("  network \(str(s, "net")) unsent \(num(s, "unsent")) number \(num(s, "no")) fps \(num(s, "fps"))")
    }
    func test02b_Pause() {
        js("__roo.home();return 1"); js("__roo.newMatch('set',{riv:'nova'});return 1"); until(40) { self.str($0, "phase") == "aim" }; check(tap("Pause"), "Pause can be tapped"); let a = until(10) { self.yes($0, "sheet") }; shot("16-paused"); sleepFor(4); let c = state()
        check(a != nil && num(c, "t") == num(a!, "t") && str(c, "phase") == str(a!, "phase"), "The point waits while paused", "\(num(a ?? [:], "t")) \(num(c, "t")) sound \(str(c, "audio"))"); check(tap("Keep playing"), "Keep playing can be tapped"); check(until(10) { !self.yes($0, "sheet") } != nil, "The point goes on", brief(state())); js("__roo.home();return 1")
    }
    // only for a quick look at sound and video: opens the game, skips the lessons and plays a little
    func test00_SoundQuick() {
        app.launch(); let s = until(150) { self.yes($0, "ready") }; check(s != nil, "The court loads"); sleepFor(3)
        js("const B=__roo;Object.assign(B.st,{taught:true,coached:true,spun:1,anon:1});B.newMatch('train');B.match.gate=0;return 1"); sleepFor(2); let g = arr(state(), "stage"); if g.count > 3 { at(g[0] + g[2] / 2, g[1] + 40).tap() }
        let q = until(60) { let q = $0["snd"] as? S ?? [:]; return self.yes(q, "music") && self.num(q, "loud") > 0.001 && self.str(q, "ctx") == "running" && self.yes(q, "voices") }; let sn = (q ?? state())["snd"] as? S ?? [:]
        check(yes(sn, "music") && num(sn, "loud") > 0.001 && str(sn, "ctx") == "running", "The music is playing", "\(sn)"); check(yes(sn, "voices"), "The voices arrived")
        play(400) { self.str($0, "phase") == "final" }
    }
    func test03_ReplayAndSaveVideo() {
        let g = arr(state(), "stage"); if g.count > 3 { at(g[0] + g[2] / 2, g[1] + 30).tap() }                       // stays on this screen
        if str(state(), "phase") != "final" { note("  not on an end screen, skipping ahead"); js("__roo.home();const B=__roo;B.newMatch('train');B.match.gate=0;return 1") ; play(400) { self.str($0, "phase") == "final" } }
        check(tap("Replay", 10), "Replay can be tapped"); check(until(10) { self.str($0, "phase") == "replay" } != nil, "The replay plays"); sleepFor(3); shot("11-replay")
        // it's only made once somebody asks, in one quick go
        check(tap("Save video"), "Save video can be tapped")
        let v = until(120) { let r = $0["rep"] as? S ?? [:]; return self.yes(r, "ready") || self.yes(r, "fail") }; let rep = v?["rep"] as? S ?? [:]; check(yes(rep, "ready"), "The video gets made", "\(str(state(), "video")) \(rep)"); let made = rep["made"] as? S ?? [:]; note("  made: \(made)"); shot("12-video-ready")
        guard yes(rep, "ready") else { tap("Done"); return }
        check(num(made, "secs") > 0 && num(made, "secs") <= 5, "The video takes 5 seconds or less", "\(num(made, "secs"))")
        // opens the file like Photos would and looks at the first picture and the length
        let look = js("""
            const b=__roo.Rep.on.blob,v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(b);
            await new Promise((y,n)=>{v.onloadeddata=y;v.onerror=()=>n(Error('will not open'));setTimeout(()=>n(Error('slow to open')),20000);v.load()});
            const c=document.createElement('canvas');c.width=40;c.height=60;const x=c.getContext('2d');x.drawImage(v,0,0,40,60);const d=x.getImageData(0,0,40,60).data;let q=0;for(let i=0;i<d.length;i+=4)q+=d[i]+d[i+1]+d[i+2];
            return{light:+(q/(2400*765)).toFixed(3),long:+v.duration.toFixed(2),w:v.videoWidth,h:v.videoHeight,at:v.currentTime,sound:v.audioTracks?.length??null,type:b.type,mb:+(b.size/1e6).toFixed(2)}
            """, 40)
        let lk = (try? JSONSerialization.jsonObject(with: look.data(using: .utf8)!)) as? S ?? [:]
        check(num(lk, "light") > 0.15, "The first picture isn't black", look); check(num(lk, "long") > 3 && num(lk, "sound") > 0, "The video opens, with sound")
        sleepFor(4); shot("13-share-sheet"); let by = app.buttons["Save Video"].exists || app.cells["Save Video"].exists; note("  share sheet by itself: \(by)"); if !by { tap("Save video", 6); sleepFor(5); shot("13b-share-sheet") }; var found = false
        for host in [app, board, XCUIApplication(bundleIdentifier: "com.apple.SharingUIService")] { for q in [host.cells["Save Video"], host.buttons["Save Video"], host.otherElements["Save Video"], host.staticTexts["Save Video"]] where !found && q.exists && q.isHittable { q.tap(); found = true } }
        check(found, "Save Video is in the share sheet"); sleepFor(3); shot("14-photos-question"); allow(); sleepFor(3); check(app.state == .runningForeground, "The app survives saving to Photos", "\(app.state.rawValue)"); if !found { closeSheet() }
        shot("15-after-saving"); check(until(8) { self.num($0, "age") < 2 } != nil, "The game still answers after sharing", brief(state())); tap("Done"); tap("Home")
    }
    func allow() { for a in [board, app] { for n in ["Allow", "OK", "Allow Full Access", "Add Photos Only", "Allow Add Only"] { let b = a.buttons[n]; if b.exists { note("  pressed \(n): " + a.alerts.firstMatch.label); b.tap(); return } } }; note("  nothing to allow") }
    func closeSheet() { for a in [app, board] { for n in ["Close", "Cancel", "Done"] { let b = a.buttons[n]; if b.exists && b.isHittable { b.tap(); sleepFor(1); return } } }; at(200, 90).press(forDuration: 0.05, thenDragTo: at(200, 800)); sleepFor(1) }
    func test04_LeaveAndComeBack() {
        js("__roo.home();const B=__roo;B.st.live=null;B.newMatch('set',{riv:'lobbo'});return 1"); play(90) { self.str($0, "phase") == "out" }; let a = state(); shot("20-before-leaving")
        XCUIDevice.shared.press(.home); sleepFor(8); let away = state(); note("  while away: last word \(num(away, "age"))s ago, sound \(str(away, "audio")) hidden \(yes(away, "hidden"))"); app.activate(); sleepFor(3); let b = state(); shot("21-back")
        check(num(b, "age") < 3 && str(b, "mode") == str(a, "mode"), "Comes back to the same match", brief(b)); check(!yes(b, "lost"), "The 3D view is there after coming back"); note("  sound after coming back: \(str(b, "audio"))"); play(25) { self.num($0, "won") > 99 }; check(str(state(), "audio") == "running", "Sound runs again after a touch", str(state(), "audio"))
        check(play(200) { self.str($0, "phase") == "after" } != nil, "The point can be finished", brief(state()))
        app.terminate(); sleepFor(2); app.launch(); let c = until(120) { self.yes($0, "ready") && self.str($0, "phase") == "home" }; sleepFor(2); shot("22-reopened")
        check(c.map { self.str($0, "name") == "Tess" } ?? false, "It remembers the player after closing the app", str(state(), "name")); check(buttons(state()).contains { $0.0.contains("Finish your match") }, "It offers to finish the match", buttons(state()).first { $0.0.contains("this next") }?.0 ?? "")
    }
    func test05_IPhoneTakesThingsAway() {
        js("const B=__roo;B.newMatch('spins');return 1"); sleepFor(4); web("/sh?what=kill-drawing"); sleepFor(6); shot("30-drawing-lost"); let s = until(20) { !self.yes($0, "lost") && self.num($0, "age") < 2 }; check(s != nil, "The court comes back when iOS drops the 3D view", brief(state())); sleepFor(3); shot("31-drawing-back")
        js("return 1"); web("/sh?what=kill-page"); sleepFor(4); shot("32-page-lost"); let r = until(90) { self.yes($0, "ready") && self.num($0, "age") < 2 }; check(r != nil, "The game reopens when iOS drops the page", brief(state())); sleepFor(2); shot("33-page-back"); check(str(state(), "name") == "Tess", "Nothing is forgotten", str(state(), "name"))
    }
    func test06_ReminderAndGameCenter() {
        js("__roo.home();return 1"); check(tap("Who's playing"), "My page opens"); sleepFor(1); shot("40-me"); note("  " + str(state(), "sheetText").prefix(260))
        check(tap("Daily reminder"), "Daily reminder opens"); sleepFor(1); shot("41-reminder"); check(tap("Turn it on"), "The reminder can be turned on"); sleepFor(3); shot("42-reminder-question"); allow(); sleepFor(2); shot("43-reminder-set")
        let n = js("const r=await Capacitor.Plugins.LocalNotifications.getPending();return r.notifications.map(x=>x.id+' '+x.title+' '+JSON.stringify(x.schedule?.at||x.schedule||'')).slice(0,3).concat([r.notifications.length])"); check(n.contains("14") || n.contains("13"), "Two weeks of reminders are set", String(n.prefix(300))); note("  now it says: " + str(state(), "sheetText").prefix(160))
        js("document.getElementById('sheet').close();return 1"); tap("Who's playing"); sleepFor(1); tap("Game Center"); sleepFor(5); shot("44-game-center"); note("  Game Center: " + str(state(), "sheetText").prefix(200)); closeSheet(); sleepFor(1); let e = state(); check(app.state == .runningForeground && num(e, "age") < 3, "The game still answers after Game Center", brief(e)); js("document.getElementById('sheet').close();return 1")
    }
    func test07_LinksAndSharing() {
        js("__roo.home();return 1"); tap("Who's playing"); check(tap("Privacy"), "Privacy can be tapped"); let p = until(12) { self.str($0, "page").contains("privacy") }; check(p != nil, "The privacy page opens inside the app", str(state(), "page")); sleepFor(1); shot("50-privacy"); tap("Back to the game"); check(until(60) { self.yes($0, "ready") } != nil, "The way back works", brief(state()))
        sleepFor(1); tap("Who's playing"); tap("Help"); check(until(12) { self.str($0, "page").contains("help") } != nil, "The help page opens", str(state(), "page")); sleepFor(1); shot("51-help"); tap("Back to the game"); until(60) { self.yes($0, "ready") }
        js("const B=__roo;const d=new Date,D=d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();B.home();B.st.daily={day:D,score:77,won:5,fin:[5,3],riv:'nova',lvl:1,foe:760};B.side();return 1"); check(tap("Challenge a friend"), "Challenge a friend can be tapped"); sleepFor(3); shot("52-share"); closeSheet(); sleepFor(1); check(until(6) { self.num($0, "age") < 2 } != nil, "The game still answers after the share sheet")
        tap("Leaderboard"); sleepFor(3); shot("53-leaderboard"); note("  board: " + str(state(), "sheetText").prefix(260)); js("document.getElementById('sheet').close();return 1")
    }
    func test08_RoughHands() {
        js("__roo.home();return 1"); at(200, 60).doubleTap(); sleepFor(0.6); app.pinch(withScale: 2.2, velocity: 2); sleepFor(1); check(still(state()), "Pinching and double taps don't zoom", "\(state()["vv"] ?? "") \(state()["scroll"] ?? "")")
        at(200, 300).press(forDuration: 1.6); at(120, 640).press(forDuration: 1.4); sleepFor(0.6); check(num(state(), "sel") == 0, "Long presses don't select text", "\(num(state(), "sel"))"); shot("60-long-press"); js("document.getElementById('sheet').close();return 1")
        at(200, 300).press(forDuration: 0.05, thenDragTo: at(200, 700)); at(200, 700).press(forDuration: 0.05, thenDragTo: at(200, 200)); sleepFor(1); check(still(state()), "The page doesn't slide around", "\(state()["scroll"] ?? "")")
        at(2, 400).press(forDuration: 0.05, thenDragTo: at(300, 400)); sleepFor(1); check(num(state(), "age") < 2 && str(state(), "page").count < 14, "A swipe from the edge doesn't leave the game", str(state(), "page"))
        let z = "\(state()["size"] ?? "")"; XCUIDevice.shared.orientation = .landscapeLeft; sleepFor(2); shot("61-sideways"); check("\(state()["size"] ?? "")" == z, "Stays upright when the phone turns", "\(state()["size"] ?? "")"); XCUIDevice.shared.orientation = .portrait; sleepFor(1)
        js("const B=__roo;B.st.live=null;B.newMatch('set',{riv:'nova'});return 1"); play(60) { self.str($0, "phase") == "in" || self.str($0, "phase") == "aim" }; let g = arr(state(), "stage"); for i in 0..<14 { at(g[0] + g[2] * Double((i * 37) % 100) / 100, g[1] + g[3] * Double((i * 53) % 100) / 100).tap() }; sleepFor(1); check(num(state(), "age") < 2 && num(state(), "errs") == 0, "Tapping wildly breaks nothing", "\(state()["errList"] ?? "")")
    }
    func test09_DarkAndBigText() {
        js("__roo.home();__roo.st.live=null;__roo.side();return 1"); web("/sh?what=dark"); sleepFor(2); shot("70-dark-home"); check(yes(state(), "dark"), "Dark mode is noticed"); tap("Who's playing"); sleepFor(1); shot("71-dark-me"); js("document.getElementById('sheet').close();return 1"); tap("World tour"); sleepFor(1); shot("72-dark-tour"); js("document.getElementById('sheet').close();return 1")
        js("const B=__roo;B.newMatch('set',{riv:'lobbo'});const m=B.match;m.games=[2,0];m.over=true;m.av=[70];m.rec=null;B.finishMatch();return 1"); sleepFor(2); shot("73-dark-end"); let g = arr(state(), "stage"); at(g[0] + 200, g[1] + 20).tap(); web("/sh?what=light"); web("/sh?what=text-accessibility-extra-large"); sleepFor(2); js("__roo.home();return 1"); sleepFor(1); shot("74-big-text"); let s = state(); check(num(s, "over") <= 1, "Home still fits with the biggest text", "\(num(s, "over"))"); web("/sh?what=text-medium")
    }
    func test10_LongRun() {
        js("__roo.home();__auto(1);return 1"); web("/sh?what=mem"); let mins = Double(ProcessInfo.processInfo.environment["LONG"] ?? "6") ?? 6; let t = Date(); var bad = 0
        while Date().timeIntervalSince(t) < mins * 60 { sleepFor(30); web("/sh?what=mem"); if num(state(), "age") > 8 { bad += 1 } }
        js("__auto(0);return 1"); shot("80-after-long-run"); let s = state(); check(bad == 0 && num(s, "errs") == 0, "Still fine after \(Int(mins)) minutes", "\(s["errList"] ?? "") quiet \(bad)")
    }
    func test11_Accessibility() {
        guard #available(iOS 17.0, *) else { return }
        js("__roo.home();return 1"); sleepFor(1); var found: [String] = []
        try? app.performAccessibilityAudit(for: [.sufficientElementDescription, .hitRegion, .trait]) { i in found.append("\(i.compactDescription) \(i.element?.label.prefix(40) ?? "")"); return true }
        note("  Apple's accessibility check: \(found.count) remarks. " + found.prefix(12).joined(separator: "; "))
    }
}
