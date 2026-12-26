# LocalStorage benchmark

Measured 2026-12-26T19:58:31.546Z on darwin/x64, Intel(R) Core(TM) i5-1038NG7 CPU @ 2.00GHz, Chromium 160.0.8195.19, Node v25.9.0.

| Keys | API | Write wall ms | Read wall ms | Write Chromium CPU ms | Read Chromium CPU ms |
| ---: | --- | ---: | ---: | ---: | ---: |
| 100 | native | 0.8 | 0.1 | 17.093 | 4.011 |
| 100 | observable | 0.9 | 0 | 14.284 | 4.019 |
| 100 | store | 1 | 0.1 | 17.118 | 3.92 |
| 1000 | native | 7.6 | 0.3 | 125.989 | 3.87 |
| 1000 | observable | 7.7 | 0.2 | 120.502 | 3.864 |
| 1000 | store | 8.2 | 0.4 | 123.194 | 4.085 |
| 10000 | native | 395.4 | 2.9 | 1174.842 | 9.919 |
| 10000 | observable | 366.9 | 3.4 | 1422.842 | 9.306 |
| 10000 | store | 364.8 | 3.5 | 1136.353 | 11.177 |
| 20000 | native | 946.5 | 9.6 | 2939.178 | 14.18 |
| 20000 | observable | 1203.1 | 10.6 | 3086.653 | 16.238 |
| 20000 | store | 859 | 7.6 | 2743.173 | 15.775 |

Medians of 7 measured runs after 2 warmups. See [raw summary](localstorage.json) for p95 and renderer task time.

All modes use real Chromium localStorage with 32-character values. Keys and per-key stores are created before timing. The observable and store modes use Storagera; native calls localStorage directly. No subscribers are attached. Each run removes only benchmark keys before writing. Mode order rotates.

Wall time is measured inside the page with performance.now(). Chromium CPU time is the delta of cumulative CPU seconds from CDP SystemInfo.getProcessInfo across Chromium processes, converted to milliseconds. It includes automation and background browser activity between snapshots. Renderer task time uses CDP Performance threadTicks. Neither measures total machine CPU or disk latency. Results vary by hardware, browser and load.

Reproduce with `pnpm exec playwright install chromium` followed by `pnpm run benchmark:localstorage`. The command replaces the JSON summary and this report.
