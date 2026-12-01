# Development status

## Ready for review

The static site on `main` contains nine pixel-art study trails and the full authored IOOP2 sequence.

- Each week has a scrollable trail of square lesson checkpoints and an assessment gate. Players use the mouse or touch to open checkpoints directly. Passing the assessment opens the next trail.
- The game includes 108 lessons, 774 lesson exercises, 36 exclusive weekly challenge questions, 14 exercise formats, nine weekly challenges and one cumulative final. Every lesson has a practical explanation and a scenario with feedback for each incorrect choice. The lesson bank includes 18 additional Java output puzzles. The Java library includes eight comparison tables. See the curriculum matrices for deck names and slide ranges.
- Save files contain lesson drafts, XP, selected week, unlocked weeks, assessment badges, revision history, bookmarks, statistics and settings. Local storage keeps a previous valid save for recovery. The UI exports, imports and resets progress.
- The site uses a GitHub Dark palette, original Canvas pixel art, and synthesised music and sound. Audio, contrast, text size and the optional campus pointer are adjustable.

## Verification

| Check | Evidence |
| --- | --- |
| Curriculum | Nine weeks and 108 checkpoints validated. All 810 exercise IDs and canonical answers checked. All 14 formats represented. |
| Node | 20 tests passed. The progression test walked the complete dependency chain through all nine weekly gates and the final. |
| Java lesson examples | All 108 compiled with Java 17 targeting on JDK 21. 107 ran and matched expected output. The JFrame example was compile-only in the headless verifier and opened in a separate virtual-display check. |
| Java output exercises | All 123 prediction questions matched real Java output, including the eight weekly challenge snippets. |
| Browser | Chromium desktop and touch/mobile production journeys passed under `/quest-for-coffee/`. The desktop run covered an applied scenario with feedback, a hint, draft reload, reward and unlock, revision, settings, export/import, and answer review after a practice examination. A seeded fixture completed a weekly assessment and unlocked the next week. Checks also cover week selection after reload, locked and completed tiles, the final assessment gate and the mobile toolbar. A separate browser fixture exercised all 14 input formats. |
| Visual review | Captured and inspected the map, lesson, weekly assessment and mobile screens. The browser suite writes screenshots to `test-results/`. |
| Production build | Vite built the site for the Pages subpath. The hosted production URL and the GitHub Actions run remain unverified from this machine. |

Full course progression was tested programmatically. Manual play covered representative flows rather than each checkpoint. Browser testing used Chromium. Runtime Java answers use curated checking and precomputed traces. The separate Frappuccino checkout stays the source of university material and its files are excluded from the game repository.

## Network and release

The reference screenshot informed the use of winding paths and square checkpoints. The trail artwork, layout and text are original. See [development references](development-references.md) and [trail art](campus-art.md).

For release, choose GitHub Actions under **Settings → Pages** and dispatch **Verify and build** from `main`. The deployment job checks the branch and manual trigger. Verify the live Pages address after deployment.
