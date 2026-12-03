# Astro Java

Start with nine beginner lessons or follow the IOOP2 route through 108 lessons, nine weekly assessments, and a cumulative final. Read worked Java examples alongside practice, look up terms in the glossary, and revisit difficult concepts in the Java reference.

## Play locally

Run these commands with Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. **Start continuous course** guides you through all 117 lessons, starting with the basics and moving straight to the next lesson after the last question. Both modes share lesson progress and resume saved answers. You can also open any lesson or assessment from the route or use **Next checkpoint** to follow the suggested order.

Choose **Start from zero** for the optional beginner path. Hover over, focus, or tap a dotted term in a lesson for its definition. The **Glossary** menu opens the full searchable dictionary.

**Settings → Theme** changes the interface and floating space art. Your selection stays with your save.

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

The build is static and uses the `/quest-for-coffee/` base path. The GitHub Actions workflow tests pushes to `codex` and `main` and uploads the build and browser screenshots. To deploy a push to `main`, select **GitHub Actions** in **Settings → Pages**, then manually run **Verify and build** from `main`. The Pages deployment job is gated to a manual run from that branch.

## Learn about the project

- [Development status](docs/DEVELOPMENT_STATUS.md)
- [Reference research](docs/development-references.md)
- Curriculum coverage for [Weeks 1–3](docs/curriculum-01-03.md), [Weeks 4–6](docs/curriculum-04-06.md), and [Weeks 7–9](docs/curriculum-07-09.md)
