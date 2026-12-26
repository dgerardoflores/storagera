import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { cpus, platform, arch } from 'node:os';
import { chromium } from 'playwright';

const root = new URL('../', import.meta.url);
const files = new Set(['browser.mjs', 'native.mjs', 'store.mjs', 'changes.mjs', 'observable.mjs']);
const server = createServer(async (req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.slice(1);
  if (!name) { res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>Storage benchmark</title>'); return; }
  if (!files.has(name)) { res.writeHead(404).end(); return; }
  try { res.writeHead(200, { 'content-type': 'text/javascript' }).end(await readFile(new URL(name, root))); }
  catch { res.writeHead(500).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const sizes = [100, 1000, 10000, 20000];
const modes = ['native', 'observable', 'store'];
const warmups = 2, samples = 7;
let browser;

function summarize(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const round = n => +n.toFixed(3);
  return { median: round(sorted[Math.floor(sorted.length / 2)]),
    p95: round(sorted[Math.ceil(sorted.length * .95) - 1]) };
}
function metric(metrics, name) {
  const value = metrics.metrics.find(m => m.name === name)?.value;
  if (value === undefined) throw new Error('Missing Chromium metric: ' + name);
  return value;
}
try {
  browser = await chromium.launch();
  const browserCdp = await browser.newBrowserCDPSession();
  const cpuSnapshot = async () => (await browserCdp.send('SystemInfo.getProcessInfo')).processInfo;
  function cpuDelta(before, after) {
    const previous = new Map(before.map(p => [p.id, p.cpuTime]));
    if (before.some(p => !after.some(q => q.id === p.id))) throw new Error('Chromium process exited during measurement');
    return after.reduce((sum, p) => sum + Math.max(0, p.cpuTime - (previous.get(p.id) ?? 0)), 0) * 1000;
  }
  const results = [];
  for (const count of sizes) {
    const sessions = [];
    try {
      for (const mode of modes) {
        // Each mode has its own isolated browser context and native localStorage area.
        const context = await browser.newContext();
        const page = await context.newPage();
        await page.goto(origin);
        await page.evaluate(async ({ mode, count }) => {
          const { createObservableStorage } = await import('/observable.mjs');
          const { createStorageStore } = await import('/store.mjs');
          const keys = Array.from({ length: count }, (_, i) => 'bench:' + i);
          const value = 'x'.repeat(32);
          const storage = mode === 'native' ? localStorage : createObservableStorage(localStorage);
          const stores = mode === 'store' ? keys.map(key => createStorageStore(storage, key)) : null;
          window.bench = {
            clear() { for (const key of keys) localStorage.removeItem(key); },
            write() {
              const start = performance.now();
              if (stores) { for (const store of stores) store.set(value); }
              else { for (const key of keys) storage.setItem(key, value); }
              return performance.now() - start;
            },
            read() {
              const start = performance.now();
              let checksum = 0;
              if (stores) { for (const store of stores) checksum += (store.getSnapshot() ?? '').length; }
              else { for (const key of keys) checksum += (storage.getItem(key) ?? '').length; }
              return { ms: performance.now() - start, checksum };
            }
          };
        }, { mode, count });
        const cdp = await context.newCDPSession(page);
        await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
        sessions.push({ mode, context, page, cdp, write: [], read: [] });
      }
      async function measure(session, operation) {
        const cpuBefore = await cpuSnapshot();
        const before = await session.cdp.send('Performance.getMetrics');
        const result = await session.page.evaluate(operation => window.bench[operation](), operation);
        const after = await session.cdp.send('Performance.getMetrics');
        const cpuAfter = await cpuSnapshot();
        const taskMs = (metric(after, 'TaskDuration') - metric(before, 'TaskDuration')) * 1000;
        if (operation === 'read' && result.checksum !== count * 32) throw new Error('Read checksum mismatch');
        return { wallMs: typeof result === 'number' ? result : result.ms, browserCpuMs: cpuDelta(cpuBefore, cpuAfter), taskThreadMs: taskMs };
      }
      for (let iteration = -warmups; iteration < samples; iteration++) {
        const offset = (iteration + warmups) % sessions.length;
        const order = [...sessions.slice(offset), ...sessions.slice(0, offset)];
        for (const session of order) {
          await session.page.evaluate(() => window.bench.clear());
          await session.cdp.send('HeapProfiler.collectGarbage');
          const write = await measure(session, 'write');
          const read = await measure(session, 'read');
          if (iteration >= 0) { session.write.push(write); session.read.push(read); }
        }
      }
      for (const session of sessions) {
        const aggregate = rows => Object.fromEntries(['wallMs', 'browserCpuMs', 'taskThreadMs']
          .map(key => [key, summarize(rows.map(row => row[key]))]));
        results.push({ keys: count, mode: session.mode, write: aggregate(session.write), read: aggregate(session.read) });
      }
    } finally { await Promise.all(sessions.map(session => session.context.close())); }
  }
  const report = { date: new Date().toISOString(), node: process.version, chromium: browser.version(),
    os: platform() + '/' + arch(), cpu: cpus()[0]?.model, warmups, samples, valueBytes: 32,
    note: 'Real localStorage; precreated keys and stores; no subscribers. CDP SystemInfo reports CPU time across Chromium processes; threadTicks reports renderer task time.', results };
  const directory = new URL('docs/benchmarks/', root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('localstorage.json', directory), JSON.stringify(report, null, 2) + '\n');
  const rows = results.map(r => '| ' + r.keys + ' | ' + r.mode + ' | ' +
    [r.write.wallMs.median, r.read.wallMs.median, r.write.browserCpuMs.median, r.read.browserCpuMs.median].join(' | ') + ' |');
  const markdown = [
    '# LocalStorage benchmark', '',
    'Measured ' + report.date + ' on ' + report.os + ', ' + report.cpu + ', Chromium ' + report.chromium + ', Node ' + report.node + '.', '',
    '| Keys | API | Write wall ms | Read wall ms | Write Chromium CPU ms | Read Chromium CPU ms |',
    '| ---: | --- | ---: | ---: | ---: | ---: |', ...rows, '',
    'Medians of ' + samples + ' measured runs after ' + warmups + ' warmups. See [raw summary](localstorage.json) for p95 and renderer task time.', '',
    'All modes use real Chromium localStorage with 32-character values. Keys and per-key stores are created before timing. The observable and store modes use Storagera; native calls localStorage directly. No subscribers are attached. Each run removes only benchmark keys before writing. Mode order rotates.', '',
    'Wall time is measured inside the page with performance.now(). Chromium CPU time is the delta of cumulative CPU seconds from CDP SystemInfo.getProcessInfo across Chromium processes, converted to milliseconds. It includes automation and background browser activity between snapshots. Renderer task time uses CDP Performance threadTicks. Neither measures total machine CPU or disk latency. Results vary by hardware, browser and load.', '',
    'Reproduce with `pnpm exec playwright install chromium` followed by `pnpm run benchmark:localstorage`. The command replaces the JSON summary and this report.', ''
  ].join('\n');
  await writeFile(new URL('localstorage.md', directory), markdown);
  console.log(markdown);
} finally {
  await browser?.close();
  server.close();
}
