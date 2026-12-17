import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const directory = new URL('../tests/wpt/webstorage/', import.meta.url);
const files = (await readdir(directory)).filter(name => name.endsWith('.window.js')).sort();
const assets = new Map([
  ['/harness.js', new URL('../tests/wpt/resources/testharness.js', import.meta.url)],
  ['/web-storage.mjs', new URL('../web-storage.mjs', import.meta.url)],
  ...files.map(name => ['/wpt/' + name, new URL(name, directory)])
]);
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const asset = assets.get(url.pathname);
  if (asset) {
    response.writeHead(200, { 'content-type': 'text/javascript' }).end(await readFile(asset));
    return;
  }
  if (url.pathname !== '/case' || !files.includes(url.searchParams.get('file')) ||
      !['native', 'memory'].includes(url.searchParams.get('mode'))) {
    response.writeHead(404).end(); return;
  }
  const file = url.searchParams.get('file');
  const mode = url.searchParams.get('mode');
  response.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html>
<script src="/harness.js"></script>
<script type="module">
setup({ explicit_done: true });
add_completion_callback((tests, status) => {
  window.result = { status: status.status, tests: tests.map(t => ({ name: t.name, status: t.status, message: t.message })) };
});
try {
  if (${JSON.stringify(mode)} === 'memory') {
    const { createMemoryWebStorage } = await import('/web-storage.mjs');
    const local = createMemoryWebStorage(), session = createMemoryWebStorage();
    Object.defineProperty(window, 'localStorage', { value: local, configurable: true });
    Object.defineProperty(window, 'sessionStorage', { value: session, configurable: true });
    Object.defineProperty(window, 'Storage', { value: Object.getPrototypeOf(local).constructor, configurable: true });
  }
  const script = document.createElement('script');
  script.src = '/wpt/' + ${JSON.stringify(file)};
  script.onload = () => done();
  script.onerror = () => { window.loadError = script.src; done(); };
  document.head.append(script);
} catch (error) { window.loadError = String(error); done(); }
</script>`);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const engines = [chromium, firefox, webkit].filter(engine =>
  !process.env.WPT_ENGINES || process.env.WPT_ENGINES.split(',').includes(engine.name()));
let failures = 0;
try {
  for (const engine of engines) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage();
      let passed = 0;
      for (const mode of ['native', 'memory']) {
        for (const file of files) {
          await page.goto(origin + '/case?mode=' + mode + '&file=' + file);
          await page.waitForFunction(() => !!window.result, null, { timeout: 15000 });
          const result = await page.evaluate(() => ({ ...window.result, loadError: window.loadError }));
          const bad = result.tests.filter(test => test.status !== 0);
          passed += result.tests.length - bad.length;
          if (result.status !== 0 || result.loadError || bad.length || !result.tests.length) {
            failures++;
            console.error(engine.name(), mode, file, JSON.stringify({ ...result, tests: bad }));
          }
        }
      }
      console.log(engine.name() + ': ' + passed + ' WPT subtests passed');
    } finally { await browser.close(); }
  }
} finally { server.close(); }
if (failures) process.exitCode = 1;
