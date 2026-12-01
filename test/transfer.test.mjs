import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { MemoryStore } from '../src/memory.mjs';

test('move committed WAL data, reviewed summaries and tombstones across homes without copying config', t => {
  const dir = mkdtempSync(join(tmpdir(), 'memory transfer '));
  const source = join(dir, 'source'), target = join(dir, 'target'), archive = join(dir, 'my backup');
  const store = new MemoryStore(join(source, 'memory.sqlite'));
  t.after(() => { store.close(); rmSync(dir, { recursive: true, force: true }); });
  const cli = (home, ...args) => spawnSync(process.execPath,
    [fileURLToPath(new URL('../bin/sleep.mjs', import.meta.url)), ...args], {
      encoding: 'utf8', env: { ...process.env, DSH_SLEEP_HOME: home, DSH_SLEEP_CONFIG: join(home, 'config.json') }
    });
  const ok = (...args) => {
    const result = cli(...args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  const event = { scope: 'private', source: 'fixture', text: '原定星期四', sourceKey: 'meeting' };
  const { id } = store.ingest(event);
  const [summary] = store.consolidate('private', [{ eventId: id, body: 'Thursday', quote: '星期四' }], [id], 'model');
  store.review('private', summary, true);
  const forgotten = { ...event, sourceKey: 'old', text: 'obsolete' };
  store.forget('private', store.ingest(forgotten).id);
  ok(source, 'config', 'activate', 'old-session', 'private');
  const saved = ok(source, 'backup', archive);
  assert.match(saved.sha256, /^[0-9a-f]{64}$/);
  assert.notEqual(cli(source, 'backup', archive).status, 0);
  store.ingest({ ...event, sourceKey: 'later', text: 'afterbackup' });
  ok(target, 'restore', archive);
  assert.equal(existsSync(join(target, 'config.json')), false);
  assert.notEqual(cli(target, 'restore', archive).status, 0);
  assert.equal(ok(target, 'search', 'private', 'Thursday')[0].id, id);
  assert.equal(ok(target, 'read', 'private', id).text, event.text);
  assert.deepEqual(ok(target, 'search', 'other', 'Thursday'), []);
  assert.deepEqual(ok(target, 'search', 'private', 'afterbackup'), []);
  const restored = new MemoryStore(join(target, 'memory.sqlite'));
  try { assert.equal(restored.ingest(forgotten).status, 'forgotten'); }
  finally { restored.close(); }
  const file = join(archive, 'memory.sqlite');
  const bytes = readFileSync(file);
  bytes[100] ^= 1;
  writeFileSync(file, bytes);
  const badHome = join(dir, 'bad');
  assert.match(cli(badHome, 'restore', archive).stderr, /SHA-256/);
  assert.equal(existsSync(join(badHome, 'memory.sqlite')), false);
});
