# Development status

## Ready for review

The `codex` branch contains a playable static game and the full authored IOOP2 sequence. Production is reserved for an approved integration into `main`.

- The animated canvas world has nine campus districts and nine enterable landmarks. The James McCune Smith Learning Hub also has a study gallery. Adventure mode opens regions through weekly challenges, Free Exploration opens geography, and Focus Mode goes directly to the next checkpoint.
- The game includes 108 lessons, 648 lesson exercises, 36 exclusive weekly challenge questions, 14 exercise formats, nine weekly challenges and one cumulative final. The Java library includes eight comparison tables. See the curriculum matrices for deck names and slide ranges.
- Save files contain lesson drafts, XP, active location, unlocked regions, inventory, revision history, bookmarks, statistics and settings. Local storage keeps a previous valid save for recovery. The UI exports, imports and resets progress.
- The game uses original pixel art built from Canvas drawing and sprite frames, plus synthesised music and sound. Audio, contrast, text sizing, lighting, weather, reduced motion and optional traffic-cone cursor are adjustable.

## Verification

| Check | Evidence |
| --- | --- |
| Curriculum | Nine weeks and 108 checkpoints validated. All 684 exercise IDs and canonical answers checked. All 14 formats represented. |
| Node | 19 tests passed. The progression test walked the complete dependency chain through all nine weekly gates and the final. |
| Java lesson examples | All 108 compiled with Java 17 targeting on JDK 21. 107 ran and matched expected output. The JFrame example was compile-only in the headless verifier and opened in a separate virtual-display check. |
| Java output exercises | All 105 prediction questions matched real Java output, including the eight weekly challenge snippets. |
| Browser | Chromium desktop and touch/mobile production journeys passed under `/quest-for-coffee/`. The desktop run exercised a first lesson with a mistake, hint, draft reload, reward and unlock, followed by revision, settings, export/import, Focus Mode and a practice examination. A seeded fixture completed a weekly challenge, unlocked the next region, purchased and equipped a cosmetic, and visited the landmarks. A separate browser fixture exercised all 14 input formats. |
| Visual review | Captured and inspected representative title, exterior, lesson, challenge, overview and mobile screens. The browser suite writes screenshots to `test-results/`. |
| Production build | Vite built the site for the Pages subpath. The hosted production URL and the GitHub Actions run remain unverified from this machine. |

Full course progression was tested programmatically. Manual play covered representative flows rather than each checkpoint. Browser testing used Chromium. Runtime Java answers use curated checking and precomputed traces. The separate Frappuccino checkout stays the source of university material and its files are excluded from the game repository.

## Network and release

The cloud proxy blocked the W3Schools demo and official Glasgow visual references. The campus was designed from the written landmark descriptions, with its route compressed for movement between checkpoints. See [development references](development-references.md) and [campus art](campus-art.md).

For release, review the development branch and approve integration into `main`. Choose GitHub Actions under **Settings → Pages** and dispatch **Verify and build** from `main`. The deployment job checks the branch and manual trigger. Verify the live Pages address after deployment.
