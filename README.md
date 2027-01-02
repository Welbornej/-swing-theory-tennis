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
| `game/intro.js`, `app/intro/`, `tools/intro/` | The ten opening promos, only in the iPhone app. They play on a fresh start or after 30 minutes away. The pictures go through the phone's own decoder onto a canvas and the sound through the game's, because an ordinary video didn't show on a real iPhone. `tools/intro/edit.py` is the cut list and the words, `shots.py` and `gamefilm.py` are the camera work, `snd.py` the sound |
| `game/gate.js`, `game/shop.js` | What's free, the March 11, 2027 founder date, the offers, and buying |
| `game/modes.js`, `game/card.js` | The screens for tournaments and drills, share pictures, and one-ball links (`#pick=behind.12`) |
| `game/level.js` | The one question before the first match (`ASKS`: tap an answer and the match starts), and the page where you pick any level, 2.0 to 7.0, and can stay on it. `playOn()` always ends on a court that plays |
| `TUNE.lock`, `focus()` in `game/game.js` | Locked In: once a match, a point from losing the game, you get more time and better odds. Rivals rated 1100 or more get theirs on your game point |
| `TUNE.odds`, `real()` in `game/match.js` | The percentages shown after a point. `node tools/odds.cjs` checks them. **Run it after any change to how the game plays** |
| `VIEW` in `engine/src/world.js` | The camera. `low` is every ordinary point, `big` is game, break and match points, held for the whole point. Lower means a flatter court and harder aiming, so check taps on a phone after any change |
| `TUNE.size`, `M.size()` in `game/match.js` | The court plays bigger as your rating goes up: players are full size at 1000, 74% at 1550. It changes the drawing, how far players reach and how much they have to run. Drills use your level's court and ball speed too. Lessons stay full size. In the game's own words it's always "the court is bigger", never "players are smaller" |
| `SLIDE`, `RAW`, `ACTS` in `engine/src/motion.js` and `person.js` | How players slide (W out wide, D for drop shots, X for a ball they can't reach), every swing, and what they do once a ball is dead. `slides()`, `lunge()` and `finish()` in `game/game.js` decide when |
| `TUNE.elo.pick`, `near`, `settle`, `warm`, `board`, `high`, `worth` | The rating behind each level you can choose, 2.0 to 7.0, how strong rivals are next to it for each star, how many points it takes to settle in, how much easier rivals play at the start of that, how many points before it counts on the leaderboard (longer past 5.0), and how much a top rival's rating counts. `hold` in the saved level keeps every match at the level you chose |
| `TUNE.top`, `hisBall()` in `game/match.js` | How topspin flies, yours and his: high, heavy and safe down the middle, flatter and faster when it's aimed wide, then it dips |
| `TUNE.fast` | How much faster everything gets from about 3.0 up to 7.0: the ball, serves, your feet, and the whole point |
| `TUNE.height`, `suits()` in `game/sim.js` | The spin that suits the height you hit it at: slice by the knees, flat at the shoulder, topspin in between |
| `TUNE.thumb`, `thumb()` in `game/game.js` | A press takes the best spot within 6 pixels to the side and 12 above or below the thumb, worked out for the flick that was made |
| `TUNE.drop`, `dropAt()` in `game/sim.js` | Drop shots: a race between the real flight and how far the other player has to run. Overuse them and he starts sooner (`wary`) |
| `TUNE.ways` `drop`, `lvl` `touch` | Each rival's drop shot, 1 to 5: how good it is and how often he tries it. `pace()` in `game/match.js` keeps it near one a match |
| `TUNE.deep`, `deepNow()` in `game/game.js` | How far a deep ball pushes him back, and the "Pushed deep" signs |
| `TUNE.angle` | Pace, dip and height of short topspin angles, yours and his |
| `game/starcam.js`, `TUNE.starcam` | The special shot camera |
| `engine/src/prizes.js` | The 3D trophies. `python3 tools/prizes/make.py` takes their pictures |

**A private preview:** `python3 tools/preview.py` makes `.build/preview`, with a bar at the top to see it as different players.
**Android:** push to the `android-test` branch. Pictures and a report land in `android-results`.
**Quick iPhone build check:** push to the `iphone-build` branch.

**Before this branch goes live:** apply `migrations/0003_cups.sql` to the live database first (a push to `main` doesn't do it), then merge into `main`. When the iPhone app is in the store, put its link in `settings.json` under `ios` and set `web` to "free".
