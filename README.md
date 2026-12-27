# Swing Theory Tennis

One game, two homes: the website at https://play.swingtheorytennis.workers.dev and the iPhone app.

| Folder | What it is |
|---|---|
| `game/` | The game itself. Edit here |
| `engine/` | The 3D engine source that becomes `game/world.js` |
| `site/` | Privacy, help and stats pages, icons |
| `worker/`, `migrations/` | The server and its database tables |
| `public/` | The finished website. Made by `tools/ship.py`, don't edit |
| `app/` | The iPhone project, store pictures and listing text |

**Change the game:** edit `game/`, run `python3 tools/ship.py`, push. Cloudflare puts the site online by itself.
**Try it on a computer:** `npm install`, then `npm run dev`.
**New iPhone build:** on GitHub, open Actions, pick "iPhone app to TestFlight", and press Run workflow. It builds on a free Mac, signs, uploads and fills in the App Store page. It never submits for review.
**Try the iPhone app without uploading:** push to the `iphone-test` branch. Pictures and a report land in `iphone-results`.
**Stats page:** `/stats` on the website.
