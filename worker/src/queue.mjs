// Durable outbox in D1. A valid submission is stored (encrypted) BEFORE the first send
// and its content is erased as soon as Resend confirms acceptance.
// Logs contain only fixed labels and counters: never content, addresses or fingerprints.
import {open} from './crypto.mjs';

const MINUTE=60_000, HOUR=60*MINUTE, DAY=24*HOUR;
export const SENT_RETENTION_MS=DAY;
export const UNDELIVERED_RETENTION_MS=30*DAY;
export const MAX_BACKLOG=500;
export const MAX_DAILY_PER_SENDER=10;
export const MAX_DAILY_PER_NETWORK=40; // For IPv6: all /64 networks of one /48 together.
export const RETRY_CRON='*/10 * * * *';
// Wait after attempt 1, 2, ...; about three days in total, then a manual decision.
export const RETRY_DELAYS=[10*MINUTE,30*MINUTE,2*HOUR,6*HOUR,12*HOUR,DAY,DAY];
const LEASE_MS=10*MINUTE;   // An interrupted send is picked up again after this time.
const BATCH=5;              // Well below the Free plan limit of 50 subrequests.
const STOP_AFTER_FAILURES=3;
const ALERT_AFTER_ATTEMPTS=3;

export function log(outcome, details={}) {
  try { console.info(JSON.stringify({event:'contact_queue',outcome,...details})); } catch {}
}

export const CLAIM_SQL=`INSERT INTO contact_submissions (fingerprint,status,owner,expires_at,payload,attempts,next_attempt_at,created_at,sender_key)
VALUES (?1,'pending',?2,?3,?5,1,?6,?4,?7)
ON CONFLICT(fingerprint) DO UPDATE SET status='pending',owner=excluded.owner,expires_at=excluded.expires_at,
payload=excluded.payload,next_attempt_at=excluded.next_attempt_at,created_at=excluded.created_at,sender_key=excluded.sender_key,
attempts=CASE WHEN contact_submissions.expires_at<=?4 THEN 1 ELSE contact_submissions.attempts+1 END
WHERE contact_submissions.expires_at<=?4 OR contact_submissions.status='failed'
RETURNING fingerprint,attempts`;

const CLAIM_DUE_SQL=`UPDATE contact_submissions SET status='pending',owner=?1,attempts=attempts+1,next_attempt_at=?2
WHERE next_attempt_at<=?3 AND fingerprint=(SELECT fingerprint FROM contact_submissions
WHERE payload IS NOT NULL AND next_attempt_at<=?3 AND expires_at>?3 ORDER BY next_attempt_at LIMIT 1)
RETURNING fingerprint,payload,attempts`;

// sender_key is "<wide network>.<near network>", so one index answers both questions. The sign after "." is "/".
export async function usage(db, {senderKey,networkKey,fingerprint}, now) {
  return db.prepare(`SELECT
(SELECT COUNT(*) FROM contact_submissions WHERE sender_key=?1 AND created_at>?2 AND fingerprint<>?3) AS daily,
(SELECT COUNT(*) FROM contact_submissions WHERE sender_key>?4||'.' AND sender_key<?4||'/' AND created_at>?2 AND fingerprint<>?3) AS network,
(SELECT COUNT(*) FROM contact_submissions WHERE payload IS NOT NULL) AS backlog,
EXISTS(SELECT 1 FROM contact_submissions WHERE fingerprint=?3 AND payload IS NOT NULL) AS kept`).bind(senderKey,now-DAY,fingerprint,networkKey).first();
}

export async function claim(db, {fingerprint,owner,payload,senderKey}, now) {
  return db.prepare(CLAIM_SQL).bind(fingerprint,owner,now+(payload ? UNDELIVERED_RETENTION_MS : SENT_RETENTION_MS),now,
    payload,payload ? now+LEASE_MS : null,senderKey).first();
}

export async function finish(db, {fingerprint,owner,attempts}, status, now) {
  const delay=RETRY_DELAYS[attempts-1];
  const result=status==='sent'
    ? await db.prepare("UPDATE contact_submissions SET status='sent',payload=NULL,next_attempt_at=NULL,expires_at=? WHERE fingerprint=? AND owner=?").bind(now+SENT_RETENTION_MS,fingerprint,owner).run()
    : await db.prepare('UPDATE contact_submissions SET status=?,next_attempt_at=CASE WHEN payload IS NULL THEN NULL ELSE ? END WHERE fingerprint=? AND owner=?').bind(status,delay ? now+delay : null,fingerprint,owner).run();
  if (!result.success || result.meta.changes!==1) throw new Error('state_update_failed');
}

// attempt(row,data) sends one message and records its result; it returns true when sent.
async function retryDue(env, now, attempt) {
  let sent=0, failed=0;
  for (let i=0; i<BATCH && failed<STOP_AFTER_FAILURES; i++) {
    const owner=crypto.randomUUID();
    const row=await env.CONTACT_DB.prepare(CLAIM_DUE_SQL).bind(owner,now()+LEASE_MS,now()).first();
    if (!row) break;
    let data;
    try { data=await open(env.ABUSE_SECRET,row.fingerprint,row.payload); }
    catch {
      // Wrong key or damaged data: keep the row for a manual decision, stop retrying.
      await finish(env.CONTACT_DB,{...row,owner,attempts:Infinity},'failed',now());
      log('unreadable'); failed++; continue;
    }
    if (await attempt({fingerprint:row.fingerprint,owner,attempts:row.attempts},data)) sent++; else failed++;
  }
  if (sent || failed) log('retried',{sent,failed});
}

async function cleanUp(db, now) {
  const lost=await db.prepare('SELECT COUNT(*) AS n FROM contact_submissions WHERE payload IS NOT NULL AND expires_at<=?').bind(now).first();
  await db.prepare('DELETE FROM contact_submissions WHERE expires_at<=?').bind(now).run();
  if (lost?.n) log('expired_undelivered',{count:lost.n});
}

async function reportStuck(db, now, alert) {
  const state=await db.prepare(`SELECT COUNT(*) AS waiting,
COALESCE(SUM(attempts>=? OR next_attempt_at IS NULL),0) AS stuck FROM contact_submissions WHERE payload IS NOT NULL`).bind(ALERT_AFTER_ATTEMPTS).first();
  if (!state?.waiting) return;
  log('backlog',{waiting:state.waiting,stuck:state.stuck});
  // Resend idempotency turns repeated hourly calls into at most one e-mail a day.
  if (state.stuck) await alert('queue-alert-'+new Date(now).toISOString().slice(0,10));
}

export async function maintain(env, {cron,now,attempt,alert,mailReady}) {
  const steps=cron===RETRY_CRON ? [] : [()=>cleanUp(env.CONTACT_DB,now())];
  if (mailReady) steps.push(()=>retryDue(env,now,attempt)); else log('mail_not_configured');
  if (cron!==RETRY_CRON) steps.push(()=>reportStuck(env.CONTACT_DB,now(),mailReady ? alert : async()=>{}));
  let problems=0;
  for (const step of steps) try { await step(); } catch { problems++; }
  // A rejected scheduled run is visible as failed in the Cloudflare dashboard.
  if (problems) { log('maintenance_failed',{problems}); throw new Error('queue_maintenance_failed'); }
}
