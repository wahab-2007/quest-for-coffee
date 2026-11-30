# Quest for Coffee

Explore a fictionalised Gilmorehill campus as a traffic-cone unicorn. Learn Java through 108 IOOP2 checkpoints, nine weekly challenges and a final course challenge. Earn coffee beans as you study, revisit difficult concepts in the library, and spend beans on cosmetics without losing lifetime experience.

## Play locally

Run these commands with Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use WASD, the arrow keys or click/tap to move. Press **E** to interact, **M** for the adventure map and **Esc** for pause. Touch devices also have movement and interaction buttons. Focus Mode goes straight to the next checkpoint. Free Exploration opens the whole campus while lesson progression retains its prerequisites.

Save data stays in your browser. Use **Settings → Export save** to take it to another browser or device. Import replaces the current save. The game checks curated answers locally and shows precomputed traces. It has no live Java runtime or backend.

## Verify

```sh
npm run test:content
npm test
npm run test:java
node scripts/verify-exercise-java.mjs
npm run build
npx playwright install chromium
npm run test:browser
```

The Java checks require a full JDK. They compile with `--release 17` and run with the selected JDK. Set `JAVA_HOME` if needed. The browser checks serve the production build under its real Pages subpath and write screenshots to `test-results/`. They use system Chromium if available.

## Deploy

The build is static and uses the `/quest-for-coffee/` base path. The GitHub Actions workflow tests pushes to `codex` and `main` and uploads the build and browser screenshots. For production deployment after approved integration, select **GitHub Actions** in **Settings → Pages**, then manually run **Verify and build** from `main`. The Pages deployment job is gated to a manual run from that branch.

## Learn about the project

- [Development status](docs/DEVELOPMENT_STATUS.md)
- [Reference research](docs/development-references.md)
- [Campus art and layout](docs/campus-art.md)
- Curriculum coverage for [Weeks 1–3](docs/curriculum-01-03.md), [Weeks 4–6](docs/curriculum-04-06.md), and [Weeks 7–9](docs/curriculum-07-09.md)
