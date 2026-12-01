import { createHash } from 'node:crypto';
import { createReadStream, constants } from 'node:fs';
import { chmod, copyFile, link, lstat, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';
import { homeDir } from './config.mjs';

async function checksum(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

function checkDatabase(db) {
  const version = db.prepare('PRAGMA user_version').get().user_version;
  if (![1, 2].includes(version)) throw new Error('Unsupported memory database version');
  for (const table of ['events', 'memories', 'evidence', 'event_search', 'consolidated']) {
    db.prepare('SELECT * FROM ' + table + ' LIMIT 0').all();
  }
  if (version === 2) db.prepare('SELECT id FROM memory_search LIMIT 0').all();
  if (db.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok') {
    throw new Error('SQLite integrity check failed');
  }
  return version;
}

export async function backupMemory(folder) {
  const directory = resolve(folder);
  const file = join(directory, 'memory.sqlite');
  const source = new DatabaseSync(join(homeDir(), 'memory.sqlite'), { readOnly: true });
  try {
    // Exclusive creation reserves the name. The manifest is the completion marker.
    await mkdir(directory, { mode: 0o700 });
    try {
      await backup(source, file);
      await chmod(file, 0o600);
      const snapshot = new DatabaseSync(file);
      let schema;
      try {
        snapshot.exec('PRAGMA journal_mode=DELETE');
        schema = checkDatabase(snapshot);
      } finally { snapshot.close(); }
      const manifest = { format: 'dsh-sleep-backup-v1', schema, sha256: await checksum(file) };
      await writeFile(join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
      return { directory, ...manifest };
    } catch (error) {
      await rm(directory, { recursive: true, force: true });
      throw error;
    }
  } finally { source.close(); }
}

export async function restoreMemory(folder) {
  const directory = resolve(folder);
  const manifest = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'));
  if (manifest?.format !== 'dsh-sleep-backup-v1' || !/^[0-9a-f]{64}$/.test(manifest.sha256)) {
    throw new Error('Invalid DSH Sleep backup manifest');
  }
  const home = homeDir();
  const destination = join(home, 'memory.sqlite');
  await mkdir(home, { recursive: true, mode: 0o700 });
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    try { await lstat(destination + suffix); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    throw new Error('Restore requires a home without an existing memory database or journal');
  }
  const staging = await mkdtemp(join(home, 'restore-'));
  const file = join(staging, 'memory.sqlite');
  try {
    await copyFile(join(directory, 'memory.sqlite'), file, constants.COPYFILE_EXCL);
    await chmod(file, 0o600);
    if (await checksum(file) !== manifest.sha256) throw new Error('Backup SHA-256 mismatch');
    const db = new DatabaseSync(file, { readOnly: true });
    try {
      if (checkDatabase(db) !== manifest.schema) throw new Error('Backup schema mismatch');
    } finally { db.close(); }
    // Publish the verified bytes atomically. A concurrent creator wins without being overwritten.
    await link(file, destination);
    return { restored: destination, schema: manifest.schema, sha256: manifest.sha256 };
  } finally { await rm(staging, { recursive: true, force: true }); }
}
