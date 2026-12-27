# Swing Theory Tennis

One game, two homes: the website at https://play.swingtheorytennis.workers.dev and the iPhone app.

| Folder | What it is |
|---|---|
| `game/` | The game itself. Edit here |
| `engine/` | The 3D engine source that becomes `game/world.js` |
| `site/` | Privacy, help and stats pages, icons |
| `worker/`, `migrations/` | The server and its database tables |
| `public/` | The finished website. Made by `tools/ship.py`, don't edit |
| `app/` | The iPhone and Android projects, the store part (`app/plugins/store`), store pictures and listing text |
| `settings.json` | Web address, version, store links, and `web`: "all" leaves the whole game on the website, "free" leaves only the daily tiebreak and the lessons |

**Change the game:** edit `game/`, run `python3 tools/ship.py`, push. Cloudflare puts the site online by itself.
**Try it on a computer:** `npm install`, then `npm run dev`.
**New iPhone build:** on GitHub, open Actions, pick "iPhone app to TestFlight", and press Run workflow. It builds on a free Mac, signs, uploads and fills in the App Store page. It never submits for review.
**Try the iPhone app without uploading:** push to the `iphone-test` branch. Pictures and a report land in `iphone-results`.
**Stats page:** `/stats` on the website.

## The newer parts

| File | What it holds |
|---|---|
| `game/cups.js` | Tournaments: the five cups, the Weekend Cup, who you meet and how strong they are. The server runs it too |
| `game/drills.js`, `game/drills.json` | The 12 drills, the escape room, and the practice balls. `node tools/drills.cjs` collects new balls. **Run it after any change to how the game plays** (`tune.js`, `match.js`, `sim.js`, `phys.js`) |
| `game/gate.js`, `game/shop.js` | What's free, the March 11, 2027 founder date, the offers, and buying |
| `game/modes.js`, `game/card.js` | The screens for tournaments and drills, share pictures, and one-ball links (`#pick=behind.12`) |
| `engine/src/prizes.js` | The 3D trophies. `python3 tools/prizes/make.py` takes their pictures |

**A private preview:** `python3 tools/preview.py` makes `.build/preview`, with a bar at the top to see it as different players.
**Android:** push to the `android-test` branch. Pictures and a report land in `android-results`.
**Quick iPhone build check:** push to the `iphone-build` branch.

**Before this branch goes live:** apply `migrations/0003_cups.sql` to the live database first (a push to `main` doesn't do it), then merge into `main`. When the iPhone app is in the store, put its link in `settings.json` under `ios` and set `web` to "free".
