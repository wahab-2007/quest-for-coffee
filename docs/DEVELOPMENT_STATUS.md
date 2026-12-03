# Development status

## Ready for review

The static site on `main` contains a linear space-themed study route and the full authored IOOP2 sequence.

- The route lists the beginner lessons and nine IOOP2 weeks. Every lesson and assessment is available from the start by mouse, touch, or keyboard.
- Continuous course mode brings all 117 lessons into one session. It saves each lesson as you finish and uses the same progress and drafts as individual checkpoints.
- The game includes 108 lessons, 774 lesson exercises, 36 exclusive weekly challenge questions, 14 exercise formats, nine weekly challenges and one cumulative final. Every lesson has a practical explanation and a scenario with feedback for each incorrect choice. The lesson bank includes 18 additional Java output puzzles. The Java library includes eight comparison tables. See the curriculum matrices for deck names and slide ranges.
- Save files contain completed lessons, assessment results, drafts, revision history, bookmarks, study statistics and settings. Earlier save files load with their learning progress. Local storage keeps a previous valid save for recovery. The UI exports, imports and resets progress.
- The site uses a dark space palette with static CSS artwork and synthesised music and sound. Audio, contrast and text size are adjustable.

## Verification

| Check | Evidence |
| --- | --- |
| Curriculum | Nine weeks and 108 checkpoints validated. All 810 exercise IDs and canonical answers checked. All 14 formats represented. |
| Node | Tests cover completing lessons in any order, saving progress, and reaching the final with a fresh save. |
| Java lesson examples | All 108 compiled with Java 17 targeting on JDK 21. 107 ran and matched expected output. The JFrame example was compile-only in the headless verifier and opened in a separate virtual-display check. |
| Java output exercises | All 123 prediction questions matched real Java output, including the eight weekly challenge snippets. |
| Browser | Chromium desktop and touch/mobile tests cover opening advanced lessons and the final with a fresh save, draft reload, revision, settings, save import and export, and reviewing assessment answers. A separate fixture exercises all 14 input formats. |
| Visual review | Captured and inspected the course route, lesson and mobile screens. The browser suite writes screenshots to `test-results/`. |
| Production build | Vite built the site for the Pages subpath. The hosted production URL and the GitHub Actions run remain unverified from this machine. |

Full course progression was tested programmatically. Manual play covered representative flows rather than each checkpoint. Browser testing used Chromium. Runtime Java answers use curated checking and precomputed traces. The separate Frappuccino checkout stays the source of university material and its files are excluded from the game repository.

## Network and release

For release, choose GitHub Actions under **Settings → Pages** and dispatch **Verify and build** from `main`. The deployment job checks the branch and manual trigger. Verify the live Pages address after deployment.
