# Web Platform Tests

Unmodified selection from [web-platform-tests/wpt](https://github.com/web-platform-tests/wpt/tree/04f51da234c5c4224cc5c785dab844131cb047c8/webstorage), pinned to commit `04f51da234c5c4224cc5c785dab844131cb047c8`.

The selected `webstorage/*.window.js` files and `resources/testharness.js` are distributed under the accompanying [BSD 3-Clause license](./LICENSE.md). They are used only for development tests and are excluded from the npm package.

Run `pnpm test:wpt` after installing Playwright browsers. The harness runs each selected test against native storage and the in-memory emulator in Chromium, Firefox and WebKit. This is a subset of WPT; browser-only events, quotas, partitioning and navigation are covered separately where applicable by `pnpm test:browser`.
