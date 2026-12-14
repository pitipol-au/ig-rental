// lib/igToken.ts
//
// The one place the Instagram access token is read and refreshed.
//
// Long-lived Instagram tokens last 60 days. Before this file the token
// lived only in the IG_ACCESS_TOKEN env var, which the app cannot
// rewrite, so it was renewed by hand — and on 22 Nov 2026 nobody did.
// The bot went silent for three weeks: replies failed, profile lookups
// failed, and Meta stopped delivering DMs at all.
//
// Now the daily cron (app/api/cron/daily) calls refreshIgToken(), which
// swaps the token for a fresh 60-day one whenever fewer than 30 days
// are left and stores it in the ig_tokens table. Everything that talks
// to Instagram calls getIgToken() instead of reading the env var.
//
// WHICH TOKEN WINS
// The stored token is used only while the env var still holds the
// token it was refreshed from (compared by sha256, see envHash in
// lib/db/schema.ts). Paste a new token into the env and redeploy, and
// that new token is used straight away; the next cron run adopts it.
// Without this rule an old refreshed token in the table would quietly
// override the one a person had just generated.
//
// FAILURE DIRECTION
// If the table cannot be read, fall back to the env var. A stale token
// that might still work beats no token at all.

import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db, getShopId, cached, invalidate, CACHE_KEYS } from './db';
import { igTokens } from './db/schema';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Refresh once fewer than this many days are left. 30 of 60 means
 *  a month of daily retries before anything breaks. */
const REFRESH_WHEN_DAYS_LEFT = 30;

const REFRESH_URL = 'https://graph.instagram.com/refresh_access_token';

function envToken(): string {
  return process.env.IG_ACCESS_TOKEN ?? '';
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

type RefreshResponse = {
  access_token?: string;
  expires_in?: number;
  error?: { message?: string };
};

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

type StoredToken = { token: string; envHash: string; expiresAt: Date } | null;

async function readStored(): Promise<StoredToken> {
  const shopId = await getShopId();
  const [row] = await db
    .select({
      token: igTokens.token,
      envHash: igTokens.envHash,
      expiresAt: igTokens.expiresAt,
    })
    .from(igTokens)
    .where(eq(igTokens.shopId, shopId))
    .limit(1);
  return row ?? null;
}

/** The stored row, but only if it still belongs to the current env token. */
function usable(row: StoredToken, env: string): row is NonNullable<StoredToken> {
  return (
    row !== null &&
    row.envHash === hashToken(env) &&
    row.expiresAt.getTime() > Date.now()
  );
}

/**
 * The token to send to Instagram right now.
 *
 * Cached for 30 seconds per instance like the catalog. After a refresh
 * another instance may keep using the previous token for up to 30
 * seconds, which is fine: refreshing does not revoke the old token.
 */
export async function getIgToken(): Promise<string> {
  const env = envToken();
  try {
    const row = await cached(CACHE_KEYS.igToken, readStored);
    return usable(row, env) ? row.token : env;
  } catch (err) {
    console.error('[IG TOKEN] read failed, using IG_ACCESS_TOKEN:', err);
    return env;
  }
}

export type IgTokenStatus = {
  source: 'refreshed' | 'env';
  /** null when the token came from the env and was never refreshed,
   *  so its expiry is unknown. */
  expiresAt: string | null;
};

/** For /api/health: where the token comes from and when it dies. */
export async function getIgTokenStatus(): Promise<IgTokenStatus> {
  const env = envToken();
  try {
    const row = await readStored();
    if (usable(row, env)) {
      return { source: 'refreshed', expiresAt: row.expiresAt.toISOString() };
    }
  } catch {
    // Reported as 'env' below; the health check's own DB line shows
    // whether the database is the problem.
  }
  return { source: 'env', expiresAt: null };
}

export type RefreshResult =
  | { status: 'fresh'; expiresAt: string }
  | { status: 'refreshed'; expiresAt: string }
  | { status: 'failed'; error: string; expiresAt: string | null };

/**
 * Swap the current token for a new 60-day one if it is due.
 *
 * Due means: the env token has never been refreshed (or was replaced
 * by hand since), or the stored one has fewer than 30 days left.
 * Instagram refuses to refresh a token less than 24 hours old, so a
 * token pasted in today fails here once and succeeds tomorrow.
 */
export async function refreshIgToken(): Promise<RefreshResult> {
  const env = envToken();
  if (!env) {
    return { status: 'failed', error: 'IG_ACCESS_TOKEN is not set', expiresAt: null };
  }

  let row: StoredToken;
  try {
    row = await readStored();
  } catch (err) {
    return { status: 'failed', error: `database: ${errorMessage(err)}`, expiresAt: null };
  }

  const current = usable(row, env) ? row : null;

  if (current) {
    const daysLeft = (current.expiresAt.getTime() - Date.now()) / DAY_MS;
    if (daysLeft > REFRESH_WHEN_DAYS_LEFT) {
      return { status: 'fresh', expiresAt: current.expiresAt.toISOString() };
    }
  }

  const token = current ? current.token : env;
  const knownExpiry = current ? current.expiresAt.toISOString() : null;

  let data: RefreshResponse;
  try {
    const res = await fetch(
      `${REFRESH_URL}?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
      { cache: 'no-store', signal: AbortSignal.timeout(10_000) }
    );
    data = (await res.json().catch(() => ({}))) as RefreshResponse;
    if (!res.ok || !data.access_token || !data.expires_in) {
      // Instagram's own message, never the token.
      const error = data.error?.message ?? `HTTP ${res.status}`;
      return { status: 'failed', error, expiresAt: knownExpiry };
    }
  } catch (err) {
    return { status: 'failed', error: errorMessage(err), expiresAt: knownExpiry };
  }

  const expiresAt = new Date(Date.now() + data.expires_in * 1000);
  const values = {
    token: data.access_token,
    envHash: hashToken(env),
    expiresAt,
    refreshedAt: new Date(),
  };

  try {
    const shopId = await getShopId();
    await db
      .insert(igTokens)
      .values({ shopId, ...values })
      .onConflictDoUpdate({ target: igTokens.shopId, set: values });
  } catch (err) {
    // The new token is lost, but the old one still works until its
    // own expiry, and tomorrow's run tries again.
    return { status: 'failed', error: `saving: ${errorMessage(err)}`, expiresAt: knownExpiry };
  }

  invalidate(CACHE_KEYS.igToken);
  return { status: 'refreshed', expiresAt: expiresAt.toISOString() };
}
