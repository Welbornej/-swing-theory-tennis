Pictures for the social pages, shot in the real game.
1. Serve public/ on port 8801: `python3 -m http.server 8801` from public/.
2. `python3 art.py W H SCALE '[["name","you","opp","court",pose]]'` renders a scene to /home/claude/art. Poses 0 to 5.
3. `python3 cover.py` lays them out. It needs a0 b0 c0 (800 760 1.5, pose 0: chip+lobbo beach, nova+ace neon, dasi+hana river), d0 chip+nova beach and d1 dasi+ace neon (pose 2), na nb (400 760 1.5, pose 0) and nc (540 760 1.5, pose 0).
X crops the header to 2.5 to 1 and zooms it about a fifth, so keep faces and the logo away from the edges. Facebook puts the round photo over the bottom middle.
