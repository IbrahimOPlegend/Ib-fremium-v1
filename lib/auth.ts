import crypto from 'crypto';
import { cookies } from 'next/headers';
import { db, newId } from './db';
import type { UserRecord } from './types';

export const COOKIE = 'ibai_session';
const SESSION_DAYS = 365; // anonymous + user session cookie lifetime (httpOnly)

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(':');
    const cand = crypto.scryptSync(pw, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(cand, 'hex'));
  } catch { return false; }
}

export interface Actor {
  /** stable key used for ownership/likes: user id, or anon:<id> */
  key: string;
  user: UserRecord | null;
  sessionToken: string;
  isNewSession: boolean;
}

/** Resolve current actor from cookie. Creates an anonymous session if none — enables history without signup.
 *  Pass create=false in read-only contexts (file serving, RSC) to avoid creating sessions. */
export function getActor(create = true): Actor {
  const token = cookies().get(COOKIE)?.value || '';
  if (token) {
    const s = db.getSession(token);
    if (s) {
      if (s.userId) {
        const user = db.getUser(s.userId);
        if (user) return { key: user.id, user, sessionToken: token, isNewSession: false };
      }
      return { key: `anon:${s.token}`, user: null, sessionToken: token, isNewSession: false };
    }
  }
  if (!create) return { key: 'anon:none', user: null, sessionToken: '', isNewSession: false };
  const newToken = crypto.randomUUID();
  db.addSession({ token: newToken, userId: null, createdAt: Date.now(), expiresAt: Date.now() + SESSION_DAYS * 864e5 });
  return { key: `anon:${newToken}`, user: null, sessionToken: newToken, isNewSession: true };
}

export function setSessionCookie(token: string) {
  cookies().set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', path: '/',
    maxAge: SESSION_DAYS * 86400,
    secure: process.env.NODE_ENV === 'production',
  });
}
export function clearSessionCookie() { cookies().delete(COOKIE); }

export function loginAs(userId: string): string {
  // keep the same token but bind to user (preserves anonymous history merge via owner migration in API)
  const existing = cookies().get(COOKIE)?.value;
  const token = existing && db.getSession(existing) ? existing : crypto.randomUUID();
  const s = db.getSession(token);
  if (s) { s.userId = userId; }
  else db.addSession({ token, userId, createdAt: Date.now(), expiresAt: Date.now() + SESSION_DAYS * 864e5 });
  // purge any other sessions for this user with different tokens to keep single-session simple? keep all.
  setSessionCookie(token);
  return token;
}

export function actorName(a: Actor): string {
  return a.user?.name || 'Guest creator';
}
export function publicUser(u: UserRecord | null) {
  if (!u) return null;
  return {
    id: u.id, name: u.name, email: u.email, avatarColor: u.avatarColor,
    defaultAspect: u.defaultAspect, defaultStyle: u.defaultStyle,
    defaultQuality: u.defaultQuality, defaultPublic: u.defaultPublic,
    createdAt: u.createdAt, hasGoogle: !!u.googleSub,
  };
}
export function avatarColorFor(seedStr: string): string {
  const palette = ['#10B981', '#059669', '#064E3B', '#0D9488', '#65A30D', '#14B8A6', '#047857', '#34D399'];
  let h = 0; for (const c of seedStr) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
}
export function newUserId() { return newId('u_'); }

/** Move a guest session's creations/likes to a freshly signed-in account. */
export function migrateAnonToUser(anonKey: string, userId: string) {
  const { saveNow } = require('./db') as typeof import('./db');
  for (const g of db.generations()) {
    if (g.ownerId === anonKey) g.ownerId = userId;
    const i = g.likedBy.indexOf(anonKey);
    if (i >= 0 && !g.likedBy.includes(userId)) g.likedBy[i] = userId;
    else if (i >= 0) g.likedBy.splice(i, 1);
    g.likes = g.likedBy.length;
  }
  saveNow();
}
