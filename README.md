# Sahib & Hoa — A little wedding adventure

A free, mobile-friendly pixel-art wedding game. Pure HTML, CSS, Canvas and JavaScript: no build, backend, tracking, paid services or external assets.

## Play

Live site: https://sandeep-tds.github.io/sahibnhoa/

Envelope password: **`sahibandhoa`** (case insensitive).

Until **25 December 2026, 00:00 in Hanoi (UTC+7)**, the QR destination displays a construction meme and countdown. `launch.js` switches visitors to `game.html` automatically at that time, using their device clock. The printed QR URL does not change.

To keep refining and previewing the game before Christmas, open https://sandeep-tds.github.io/sahibnhoa/game.html directly. The game stays password protected. Future game improvements still need to be committed and deployed.

Move with the on-screen arrows or **← / → / A / D**. Jump with **JUMP / Space / ↑ / W**. Collect all three hearts and reach the flag to open each puzzle. Hints and chapter skipping are available. Progress saves on the current device; “Start over” resets it. Sound is optional and starts off.

The six chapters follow Sahib from Mumbai, Hoa from Hanoi, their meeting in Leipzig, Hoa in Mannheim, Sahib in Heidenheim, and their wedding in Hanoi. The final chest reveals that their cash gift has already reached their bank account. No amount or bank information is stored.

## Personalise

- Change `PASSWORD` near the top of `game.js`. The password is a casual gate and is visible in the source.
- Edit the gift message in the `gift` section of `game.html`.
- City captions and puzzle details live in `game.js`.
- `qr-code.png` and `qr-code.svg` point to the live URL. Open `envelope.html` to print a gift card with the QR code and password.

## Develop and verify

```sh
python3 -m http.server 8000
node --test tests/*.test.cjs
```

Open http://localhost:8000. No dependencies are needed to run the game.

## Publish

GitHub Pages serves the repository root from **`gh-pages`**. `.nojekyll` keeps the files untouched. After editing on `main`, commit and push, then update the deployment branch:

```sh
git push origin main
git push origin main:gh-pages
```

The printable card is for the envelope; the game’s reveal happens only at the end of the adventure.
