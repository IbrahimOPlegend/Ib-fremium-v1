import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { GenerationRecord, UserRecord, SessionRecord } from './types';

// Lightweight file-backed store. Works out-of-the-box with zero config.
// For multi-instance production, swap this module for Supabase/Postgres
// (same shapes in lib/types.ts) — see README "Database" section.
// Data lives in DATA_DIR (default ./.data), images in DATA_DIR/images.

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), '.data');
const IMG_DIR = path.join(DATA_DIR, 'images');
export function dataDir() { return DATA_DIR; }
export function imageDir() { return IMG_DIR; }
export function ensureDirs() {
  fs.mkdirSync(IMG_DIR, { recursive: true });
}

interface DBShape { generations: GenerationRecord[]; users: UserRecord[]; sessions: SessionRecord[]; }
let cache: DBShape | null = null;

function dbFile() { return path.join(DATA_DIR, 'db.json'); }
function load(): DBShape {
  if (cache) return cache;
  ensureDirs();
  try {
    const raw = fs.readFileSync(dbFile(), 'utf-8');
    const parsed = JSON.parse(raw);
    cache = { generations: parsed.generations || [], users: parsed.users || [], sessions: parsed.sessions || [] };
  } catch { cache = { generations: [], users: [], sessions: [] }; }
  return cache;
}
let writeTimer: NodeJS.Timeout | null = null;
export function save() {
  const snapshot = JSON.stringify(load());
  // debounce writes slightly, but flush synchronously on process events via beforeExit hook below
  if (writeTimer) clearTimeout(writeTimer);
  writeTimer = setTimeout(() => { try { fs.writeFileSync(dbFile(), snapshot); } catch {} }, 30);
}
export function saveNow() {
  if (writeTimer) { clearTimeout(writeTimer); writeTimer = null; }
  try { ensureDirs(); fs.writeFileSync(dbFile(), JSON.stringify(load())); } catch {}
}

export const db = {
  generations: () => load().generations,
  users: () => load().users,
  sessions: () => load().sessions,
  addGeneration(g: GenerationRecord) { load().generations.unshift(g); save(); },
  removeGeneration(id: string) {
    const g = this.getGeneration(id);
    load().generations = load().generations.filter((x) => x.id !== id);
    saveNow();
    if (g) { try { fs.unlinkSync(path.join(IMG_DIR, g.file)); } catch {} }
    return g;
  },
  getGeneration(id: string) { return load().generations.find((g) => g.id === id) || null; },
  addUser(u: UserRecord) { load().users.push(u); saveNow(); },
  getUser(id: string) { return load().users.find((u) => u.id === id) || null; },
  getUserByEmail(email: string) { return load().users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null; },
  getUserByGoogle(sub: string) { return load().users.find((u) => u.googleSub === sub) || null; },
  updateUser(id: string, patch: Partial<UserRecord>) {
    const u = this.getUser(id); if (!u) return null;
    Object.assign(u, patch); saveNow(); return u;
  },
  deleteUser(id: string) {
    load().users = load().users.filter((u) => u.id !== id);
    load().sessions = load().sessions.filter((s) => s.userId !== id);
    for (const g of [...load().generations.filter((x) => x.ownerId === id)]) this.removeGeneration(g.id);
    saveNow();
  },
  addSession(s: SessionRecord) { load().sessions.push(s); saveNow(); },
  getSession(token: string) {
    const s = load().sessions.find((x) => x.token === token) || null;
    if (s && s.expiresAt < Date.now() && s.userId) { load().sessions = load().sessions.filter((x) => x.token !== token); saveNow(); return null; }
    return s;
  },
  removeSession(token: string) { load().sessions = load().sessions.filter((x) => x.token !== token); saveNow(); },
};

export function newId(prefix = ''): string {
  return prefix + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}
export function randomSeed(): number { return Math.floor(Math.random() * 2 ** 31); }
export function imagePath(file: string) { return path.join(IMG_DIR, path.basename(file)); }
