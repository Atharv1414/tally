# Contributing to Tally

Thanks for helping. Tally is small on purpose, so the bar for a new component is that it shows data
and that people using a screen reader, a keyboard or reduced motion get the same information.

## Set up

```bash
npm install
npm run dev
```

Before you open a pull request:

```bash
npm run check                    # lint, typecheck, unit tests, build
PW_CHANNEL=chrome npm run e2e    # or install Playwright's Chromium: npx playwright install chromium
```

## Adding a component

1. Add `registry/tally/<name>.tsx` and `registry/tally/<name>.css`. Import `./tally.css` and, if you
   need it, `./tally-motion`. No other runtime dependencies.
2. Write the props as `export interface <Name>Props` with a one-line `/** comment */` per prop. The
   docs read the props table from it.
3. Add the item to `registry.json`.
4. Add a demo to `site/docs.tsx`: controls, defaults, `render`, `usage` and accessibility notes.
5. Add unit tests to `tests/components.test.tsx`. The docs page is checked by the e2e suite
   automatically.

## The checklist

- [ ] It has a spoken form: an accessible name, a summary, or real text. Nothing relies on colour.
- [ ] Interactive parts follow a WAI-ARIA pattern and work with the keyboard alone.
- [ ] Motion is short, shows change, and is skipped under `prefers-reduced-motion`.
- [ ] It looks right in light and dark, using `--tally-*` tokens.
- [ ] It does not make the page scroll sideways on a 375 px screen.
- [ ] All code is your own. Do not copy from other component libraries, even ones with permissive
      licences; their terms may not allow redistribution.

## Style

Plain words in docs and UI text. No emoji. Prettier-like formatting: 2 spaces, single quotes, no
semicolons.

## Commit messages

Short and in the imperative: "Add a gauge component", "Fix sparkline summary for one value".
