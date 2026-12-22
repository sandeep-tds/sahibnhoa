# Sahib & Hoa — An Adventure to Remember

A personal, portrait-friendly wedding game. Static HTML, CSS, Canvas and JavaScript, with illustrated characters, original city art and browser-synthesized music.

## Play

https://sandeep-tds.github.io/sahibnhoa/

The root URL opens the finished game. Existing QR codes still work.

Starting passwords are **stg** for Sahib and **htb** for Hoa, case-insensitive. Choose a character, enter the invitation code and play that beginning. Each person can play on a separate phone: after completing either arc, enter both ticket codes to continue together. **GET CODE** optionally replays a beginning to find a missing code.

Tap paths to walk and characters to talk. Keyboard movement and puzzle inputs also work. Music is enabled by default and starts on touch release, click or key press; an explicit mute choice is remembered. Continue restores saved checkpoints on the same browser. Reset all progress clears the game's own save.

## The adventure

Delhi and Hanoi have distinct landmarks and street scenes. Sahib has a legal midgame chess challenge; Hoa has an operations-themed pipe puzzle. Their Leipzig arrival and graduation lead to a later movie memory and hangman. They then surf together to a wedding island using swipe-up to jump, swipe-down to duck, or the existing buttons, exchange rings and a kiss, and join a ballroom dinner. Sandeep delivers an envelope; **Read the letter** reveals the final message. WhatsApp and copy-message options let them send a completion signal manually.

The game performs no bank transfer. Original photo references and local print files are excluded from this public repository; the approved derived illustrations are included.

## Develop

The source lives in **v2/**. The root entry point loads that same app, so both the root and /v2/ URLs work.

Run a local static server from this public checkout on port 4173, then open http://localhost:4173. There is no build step or application dependency installation.

Run checks with **node --test tests/*.test.***.

The full story and design notes are in **docs/GAME_DESIGN.md**. Configuration is in **v2/scripts/config.mjs**. The original early prototype remains at /game.html.

## Publishing

GitHub Pages serves **gh-pages**, at the repository root. Public main contains the same release. The game is shipped with **.nojekyll** and a WhatsApp-friendly link preview.

## Credits

Chess rules use the vendored chess.js module and its included license. The Anton font includes its Open Font License. Artwork and sound are bundled locally; the wedding arrangement uses the public-domain Bridal Chorus.
