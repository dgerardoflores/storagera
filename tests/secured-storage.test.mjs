import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { createMemoryWebStorage } from '@gerardofloresdev/dom-storage/web-storage';
import { createSecureStorage } from 'secured-storage/modern';
import { createSecureVault } from 'secured-storage/vault';

const passphrase = 'a long integration test passphrase';

test('published secured-storage encrypts and reopens a Web Storage instance', async () => {
  const storage = createMemoryWebStorage();
  const options = { namespace: 'integration', storage, crypto: webcrypto, requireWebLocks: false };
  const simple = await createSecureStorage({ ...options, passphrase });
  await simple.set('theme', 'dark');
  assert.equal(await simple.get('theme'), 'dark');
  await simple.clear();

  const vault = await createSecureVault({ ...options, driver: 'localStorage' });
  try {
    await vault.initialize(passphrase);
    await vault.set('profile', { name: 'Ana' });
    const raw = Array.from({ length: storage.length }, (_, i) => storage.getItem(storage.key(i)));
    assert.ok(!JSON.stringify(raw).includes('Ana'));
    vault.lock();
    await assert.rejects(vault.unlock('an incorrect test passphrase'));
    await vault.unlock(passphrase);
    assert.deepEqual(await vault.get('profile'), { name: 'Ana' });
  } finally { vault.dispose(); }
});
