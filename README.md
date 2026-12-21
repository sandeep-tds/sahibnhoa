# Sahib & Hoa — An Adventure to Remember

A static wedding-adventure game, built one scene at a time.

The main QR destination stays on construction: https://sandeep-tds.github.io/sahibnhoa/

The approved opening preview is at https://sandeep-tds.github.io/sahibnhoa/v2/

## Current opening

- User-provided watercolor cover, with the title below the artwork.
- Portrait phone layout and side-by-side tux/dress character choices.
- Character selection followed by password entry: `stg` for Sahib and `htb` for Hoa, case-insensitively.
- Full-width level jumper, separate level passwords, and no city spoilers before entering a chapter.
- Continue reopens the last unlocked chapter on the same browser after a reload.
- Original groove/chiptune title music synthesized with Web Audio.

The city maps, dialogue, puzzles and puzzle checkpoints will be added scene by scene. Correct passwords currently open labelled scene previews.

## Run locally

```sh
python3 -m http.server 4173 --bind 0.0.0.0 --directory v2
```

Open http://localhost:4173. There is no build step or runtime dependency installation.

## Check

```sh
node --test tests/*.test.*
```

The opening was also checked in Chrome at phone and desktop widths, including character selection, level passwords, keyboard navigation, saved access and music playback.

## Hosting

GitHub Pages serves the root of `gh-pages`. The main QR destination remains on construction until the game is ready. The original prototype remains at `game.html` with its original password.

Original photo references and portrait print PDFs remain local and are excluded from this public check-in. Only the approved game-cover artwork is included.
