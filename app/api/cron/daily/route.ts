// app/api/cron/daily/route.ts
//
// Run once a day by Vercel Cron (see vercel.json). Two jobs, both
// about the bot not going silent on its own:
//
// 1. Keep Upstash alive. The free Upstash database is DELETED after 14
//    days without a command. A quiet fortnight in the shop is enough,
//    and because Redis failing means "a human has taken over" (the
//    deliberate fail-safe in lib/memory.ts), the bot then stops
//    answering everyone with no error a customer would ever see. That
//    is exactly what happened before 14 Dec 2026. One write a day
//    counts as activity.
//
// 2. Refresh the Instagram token before its 60 days run out. See
//    lib/igToken.ts.
//
// AUTH
// Not behind the login cookie (proxy.ts lists only the paths it
// guards, and this is not one of them): Vercel's scheduler has no
// cookie. Instead Vercel sends "Authorization: Bearer <CRON_SECRET>"
// when the CRON_SECRET env var is set. Without it this route refuses
// to run, so a missing setting is a failed cron in the Vercel
// dashboard rather than a public URL anyone can hit.
//
// Returns 500 when either job fails, so the failure shows up red in
// Vercel's cron log.

import { checkRedis } from '../../../../lib/memory';
import { refreshIgToken } from '../../../../lib/igToken';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error('[CRON] CRON_SECRET is not set — refusing to run.');
    return Response.json(
      { ok: false, error: 'CRON_SECRET is not set' },
      { status: 500 }
    );
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const [redis, igToken] = await Promise.all([checkRedis(), refreshIgToken()]);

  const ok = redis.ok && igToken.status !== 'failed';

  if (!redis.ok) {
    console.error(`[CRON] Redis keep-alive failed: ${redis.error}`);
  }
  if (igToken.status === 'failed') {
    const daysLeft = igToken.expiresAt
      ? Math.floor((Date.parse(igToken.expiresAt) - Date.now()) / 86_400_000)
      : null;
    console.error(
      `[CRON] Instagram token refresh failed: ${igToken.error}` +
      (daysLeft === null ? ' (expiry unknown)' : ` (${daysLeft} days left)`)
    );
  } else {
    console.log(`[CRON] Instagram token ${igToken.status}, expires ${igToken.expiresAt}`);
  }

  return Response.json({ ok, redis, igToken }, { status: ok ? 200 : 500 });
}
