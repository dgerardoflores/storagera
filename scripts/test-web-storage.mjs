import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';

const routes = new Map([
  ['/web-storage.mjs', new URL('../web-storage.mjs', import.meta.url)],
  ['/browser.mjs', new URL('../browser.mjs', import.meta.url)],
  ['/native.mjs', new URL('../native.mjs', import.meta.url)],
  ['/store.mjs', new URL('../store.mjs', import.meta.url)],
  ['/contract.mjs', new URL('../tests/storage-contract.mjs', import.meta.url)]
]);
const server = createServer(async (request, response) => {
  const file = routes.get(request.url);
  if (!file) { response.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>'); return; }
  response.writeHead(200, { 'content-type': 'text/javascript' }).end(await readFile(file));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
try {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext();
      const a = await context.newPage(), b = await context.newPage();
      await Promise.all([a.goto(origin), b.goto(origin)]);
      for (const kind of ['localStorage', 'sessionStorage']) {
        const { native, wrapped, memory, nativeIdentity } = await a.evaluate(async kind => {
          const api = await import('/browser.mjs');
          const { storageContract } = await import('/contract.mjs');
          return {
            native: storageContract(window[kind]),
            wrapped: storageContract(api.getBrowserStorage(kind)),
            memory: storageContract(api.createMemoryStorage()),
            nativeIdentity: api.getNativeBrowserStorage(kind) === window[kind]
          };
        }, kind);
        assert.deepEqual(wrapped, native, engine.name() + ' ' + kind + ' wrapper');
        assert.deepEqual(memory, native, engine.name() + ' ' + kind + ' memory');
        assert.equal(nativeIdentity, true);
      }
      const named = await a.evaluate(async () => {
        const { createMemoryWebStorage } = await import('/web-storage.mjs');
        const { storageContract, namedStorageContract } = await import('/contract.mjs');
        const memory = createMemoryWebStorage();
        return {
          native: storageContract(localStorage), memory: storageContract(memory),
          nativeNamed: namedStorageContract(localStorage), memoryNamed: namedStorageContract(memory)
        };
      });
      assert.deepEqual(named.memory, named.native);
      assert.deepEqual(named.memoryNamed, named.nativeNamed);
      await b.evaluate(async () => {
        const { getBrowserStorage } = await import('/browser.mjs');
        window.changes = [];
        getBrowserStorage('localStorage').subscribe(event => window.changes.push(event.key));
      });
      await a.evaluate(async () => {
        const { getBrowserStorage } = await import('/browser.mjs');
        getBrowserStorage('localStorage').setItem('shared', 'yes');
        getBrowserStorage('sessionStorage').setItem('tab', 'one');
      });
      await b.waitForFunction(() => window.changes.includes('shared'));
      assert.equal(await b.evaluate(() => localStorage.getItem('shared')), 'yes');
      assert.equal(await b.evaluate(() => sessionStorage.getItem('tab')), null);
      await a.reload();
      assert.equal(await a.evaluate(() => localStorage.getItem('shared')), 'yes');
      assert.equal(await a.evaluate(() => sessionStorage.getItem('tab')), 'one');
      await a.evaluate(() => new Promise(resolve => {
        const frame = document.createElement('iframe');
        frame.src = '/';
        frame.onload = resolve;
        document.body.append(frame);
      }));
      const frame = a.frames().find(candidate => candidate.parentFrame() === a.mainFrame());
      assert.ok(frame);
      await frame.evaluate(async () => {
        const { getBrowserStorage } = await import('/browser.mjs');
        window.sessionChanges = [];
        getBrowserStorage('sessionStorage').subscribe(event => window.sessionChanges.push(event.key));
      });
      await a.evaluate(() => sessionStorage.setItem('frame', 'value'));
      await frame.waitForFunction(() => window.sessionChanges.includes('frame'));
      assert.equal(await frame.evaluate(() => sessionStorage.getItem('frame')), 'value');
      console.log(engine.name() + ': Storage methods, events and tab isolation passed');
      await context.close();
    } finally { await browser.close(); }
  }
} finally { server.close(); }
