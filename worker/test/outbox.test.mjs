import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createWorker} from '../src/index.mjs';
import {networkOf,open,seal} from '../src/crypto.mjs';
import {MAX_BACKLOG,MAX_DAILY_PER_NETWORK,MAX_DAILY_PER_SENDER,RETRY_CRON,RETRY_DELAYS} from '../src/queue.mjs';

// Offline only: SQLite in memory and a simulated Resend. No message can leave this process.
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const MINUTE=60_000, DAY=24*60*MINUTE;
const inquiry={service:'redesign',website:'',name:'Anna Testowa',company:'',email:'anna@example.com',phone:'+48 123 456 789',message:'Poufna treść zgłoszenia testowego.',fax_number:''};
const HOURLY={cron:'17 * * * *'}, RETRY={cron:RETRY_CRON};
const accept=async()=>Response.json({id:'offline'});
const refuse=status=>async()=>Response.json({message:'private'},{status});

function setup(t,{schema=read('../schema.sql'),...options}={}) {
  const db=new DatabaseSync(':memory:');db.exec(schema);t.after(()=>db.close());
  const logs=[];t.mock.method(console,'info',line=>logs.push(JSON.parse(line)));
  const f={db,logs,time:Date.UTC(2026,11,29,12),resend:accept,mails:[],limits:{ip:true,email:true,site:true},siteCalls:0,ipKeys:[]};
  const worker=createWorker({...options,now:()=>f.time,fetchImpl:async(url,init)=>{
    assert.equal(url,'https://api.resend.com/emails');
    f.mails.push({key:init.headers['Idempotency-Key'],raw:init.body,...JSON.parse(init.body)});return f.resend(url,init);
  }});
  f.env={FORM_ENABLED:'true',ALLOWED_ORIGINS:'https://formawww.pl',FROM_EMAIL:'formularz@send.formawww.pl',
    ABUSE_SECRET:'offline-outbox-secret-not-for-production-1',RESEND_API_KEY:'re_OFFLINE_TEST_NOT_A_REAL_KEY',
    REQUEST_LIMITER:{limit:async({key})=>{if(key.startsWith('ip:'))f.ipKeys.push(key);return {success:f.limits[key.split(':')[0]]};}},
    SITE_LIMITER:{limit:async()=>{f.siteCalls++;return {success:f.limits.site};}},
    CONTACT_DB:{prepare:sql=>({bind:(...v)=>({first:async()=>db.prepare(sql).get(...v)||null,
      run:async()=>({success:true,meta:{changes:Number(db.prepare(sql).run(...v).changes)}})})})}};
  f.send=async(body={},ip='192.0.2.1')=>{
    const tasks=[],response=await worker.fetch(new Request('https://form.example/contact',{method:'POST',headers:{Origin:'https://formawww.pl','Content-Type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify({...inquiry,...body})}),f.env,{waitUntil:p=>tasks.push(p)});
    f.tasks=tasks;return {status:response.status,stored:response.headers.get('X-Contact-Stored')==='1',expose:response.headers.get('Access-Control-Expose-Headers'),...await response.json()};
  };
  f.cron=async(event=RETRY)=>{const tasks=[];await worker.scheduled(event,f.env,{waitUntil:p=>tasks.push(p)});await Promise.all(tasks);};
  f.row=()=>db.prepare('SELECT * FROM contact_submissions').get();
  f.count=()=>db.prepare('SELECT COUNT(*) AS n FROM contact_submissions').get().n;
  f.seed=(n,make)=>{const q=db.prepare('INSERT INTO contact_submissions (fingerprint,status,owner,expires_at,payload,created_at,sender_key) VALUES (?,?,?,?,?,?,?)');for(let i=0;i<n;i++)q.run(...make(i));};
  return f;
}
const leaks=value=>[inquiry.name,inquiry.email,inquiry.phone,inquiry.message,'192.0.2.1'].filter(x=>JSON.stringify(value).includes(x));

test('confirmed delivery erases the stored content at once',async t=>{
  const f=setup(t),r=await f.send();
  assert.equal(r.status,200);assert.equal(r.stored,false);
  const row=f.row();assert.equal(row.status,'sent');assert.equal(row.payload,null);assert.equal(row.next_attempt_at,null);assert.equal(row.expires_at,f.time+DAY);
});
test('inquiry is stored encrypted before the first contact with Resend',async t=>{
  const f=setup(t);let during;f.resend=async()=>{during=f.row();return Response.json({id:'x'});};
  await f.send();assert.equal(during.status,'pending');assert.match(during.payload,/^v1\./);assert.deepEqual(leaks(during),[]);
});
for (const [name,resend,status] of [['quota',refuse(429),'failed'],['bad key',refuse(401),'failed'],['outage',refuse(503),'uncertain'],['network error',async()=>{throw new TypeError('offline');},'uncertain'],['missing id',async()=>Response.json({}),'uncertain']]) {
  test('failed delivery is kept and later sent automatically: '+name,async t=>{
    const f=setup(t);f.resend=resend;
    const r=await f.send();assert.equal(r.status,502);assert.equal(r.accepted,false);assert.equal(r.stored,true);assert.match(r.expose,/X-Contact-Stored/);
    assert.equal(f.row().status,status);assert.deepEqual(leaks(f.row()),[]);
    f.resend=accept;await f.cron();assert.equal(f.mails.length,1,'not before the planned time');
    f.time+=RETRY_DELAYS[0];await f.cron();
    assert.equal(f.mails.length,2);assert.equal(f.row().status,'sent');assert.equal(f.row().payload,null);
    // Same key and same bytes: Resend cannot deliver this message twice within 24 hours.
    assert.equal(f.mails[0].key,f.mails[1].key);assert.equal(f.mails[0].raw,f.mails[1].raw);
    f.time+=RETRY_DELAYS[1];await f.cron();assert.equal(f.mails.length,2);
    assert.deepEqual(leaks(f.logs),[]);
  });
}
test('interrupted Worker leaves a recoverable pending inquiry',async t=>{
  const f=setup(t,{emailTimeoutMs:5});f.resend=()=>new Promise(()=>{});
  const r=await f.send();assert.equal(r.status,504);assert.equal(r.stored,true);assert.equal(f.row().status,'pending');
  f.resend=accept;await f.cron();assert.equal(f.mails.length,1,'lease protects a send in progress');
  f.time+=10*MINUTE;await f.cron();assert.equal(f.row().status,'sent');
});
test('database failure after acceptance is repaired with the same idempotency key',async t=>{
  const f=setup(t),prepare=f.env.CONTACT_DB.prepare;
  f.env.CONTACT_DB.prepare=sql=>{if(sql.startsWith('UPDATE'))throw Error('db offline');return prepare(sql);};
  assert.equal((await f.send()).status,503);f.env.CONTACT_DB.prepare=prepare;
  f.time+=10*MINUTE;await f.cron();assert.equal(f.row().status,'sent');assert.equal(f.mails[0].key,f.mails[1].key);
});
test('retries follow the schedule, stop, and wait for a manual decision',async t=>{
  const f=setup(t);f.resend=refuse(403);await f.send();
  for (const delay of RETRY_DELAYS) {const n=f.mails.length;f.time+=delay-1;await f.cron();assert.equal(f.mails.length,n);f.time+=1;await f.cron();assert.equal(f.mails.length,n+1);}
  assert.equal(f.row().attempts,RETRY_DELAYS.length+1);assert.equal(f.row().next_attempt_at,null);assert.ok(f.row().payload);
  const n=f.mails.length;f.time+=5*DAY;await f.cron();assert.equal(f.mails.length,n);
  // Documented manual command puts everything back into the queue.
  const command=read('../DEPLOYMENT.md').match(/UPDATE contact_submissions SET attempts=0[^"\n]*/)[0];
  f.db.exec(command);f.resend=accept;await f.cron();assert.equal(f.row().status,'sent');
});
test('undelivered inquiry survives 24 hours and is erased after 30 days with a log entry',async t=>{
  const f=setup(t);f.resend=refuse(403);await f.send();
  f.time+=29*DAY;await f.cron(HOURLY).catch(()=>{});assert.equal(f.count(),1);
  f.time+=DAY+1;await f.cron(HOURLY);assert.equal(f.count(),0);
  assert.ok(f.logs.some(x=>x.outcome==='expired_undelivered'&&x.count===1));
});
test('owner alert contains no personal data and has one key per day',async t=>{
  const f=setup(t);f.resend=async(_u,init)=>JSON.parse(init.body).subject.includes('czekają')?Response.json({id:'alert'}):Response.json({},{status:422});
  await f.send();f.time+=10*MINUTE;await f.cron();await f.cron(HOURLY);
  assert.equal(f.mails.filter(m=>m.subject.includes('czekają')).length,0,'two attempts are not alarming yet');
  f.time+=30*MINUTE;await f.cron();await f.cron(HOURLY);f.time+=60*MINUTE;await f.cron(HOURLY);
  const alerts=f.mails.filter(m=>m.subject.includes('czekają'));
  assert.equal(alerts.length,2);assert.equal(alerts[0].key,'formawww-queue-alert-2026-12-29');assert.equal(alerts[0].key,alerts[1].key);assert.equal(alerts[0].raw,alerts[1].raw);
  assert.deepEqual(alerts[0].to,['patryk.woloszyn@formawww.pl']);assert.deepEqual(leaks(alerts),[]);
  assert.ok(f.logs.some(x=>x.outcome==='backlog'&&x.waiting===1&&x.stuck===1));
});
test('failed alert or database marks the scheduled run as failed',async t=>{
  const f=setup(t);f.resend=refuse(500);await f.send();f.db.exec('UPDATE contact_submissions SET attempts=9,next_attempt_at=NULL');
  await assert.rejects(f.cron(HOURLY));f.env.CONTACT_DB.prepare=()=>{throw Error('private detail');};
  await assert.rejects(f.cron(),e=>!e.message.includes('private'));
});
test('one run sends a small batch and stops when Resend keeps failing',async t=>{
  const f=setup(t);f.resend=refuse(429);for(let i=0;i<8;i++)await f.send({message:'Zgłoszenie numer '+i},'192.0.2.'+(i+1));
  f.time+=10*MINUTE;f.mails.length=0;await f.cron();assert.equal(f.mails.length,3);
  f.resend=accept;f.time+=30*MINUTE;f.mails.length=0;await f.cron();assert.equal(f.mails.length,5);await f.cron();assert.equal(f.mails.length,8);
});
test('unreadable content does not block other inquiries and is not deleted',async t=>{
  const f=setup(t);f.resend=refuse(429);await f.send();f.db.exec("UPDATE contact_submissions SET payload='v1.AAAA.AAAA',next_attempt_at=0");
  await f.send({message:'Druga wiadomość testowa'},'192.0.2.9');f.resend=accept;f.time+=10*MINUTE;await f.cron();
  const rows=f.db.prepare('SELECT status,next_attempt_at FROM contact_submissions ORDER BY status').all();
  assert.deepEqual(rows.map(r=>r.status),['failed','sent']);assert.equal(rows[0].next_attempt_at,null);
});
test('retries continue after the public form is switched off',async t=>{
  const f=setup(t);f.resend=refuse(500);await f.send();f.env.FORM_ENABLED='false';f.resend=accept;f.time+=10*MINUTE;await f.cron();assert.equal(f.row().status,'sent');
});

test('regression: rejected and invalid traffic never uses the shared limit',async t=>{
  const f=setup(t);
  for(let i=0;i<50;i++){await f.send({fax_number:'bot'});await f.send({email:'wrong'});}
  f.limits.ip=false;await f.send();f.limits.ip=true;f.limits.email=false;await f.send();f.limits.email=true;
  assert.equal(f.siteCalls,0);assert.equal((await f.send()).status,200);assert.equal(f.siteCalls,1);
});
test('regression: exhausted shared limit stores a real inquiry instead of losing it',async t=>{
  const f=setup(t);f.limits.site=false;const r=await f.send();
  assert.equal(r.status,429);assert.equal(r.stored,true);assert.equal(f.mails.length,0);
  f.time+=10*MINUTE;await f.cron();assert.equal(f.mails.length,1);assert.equal(f.row().status,'sent');
});
test('daily limit per sender: other senders and a repeated inquiry still work',async t=>{
  const f=setup(t);
  for(let i=0;i<MAX_DAILY_PER_SENDER;i++)assert.equal((await f.send({message:'Zgłoszenie numer '+i})).status,200);
  const r=await f.send({message:'O jedno zgłoszenie za dużo'});assert.equal(r.status,429);assert.equal(r.code,'daily_limit');assert.equal(r.stored,false);assert.equal(f.count(),MAX_DAILY_PER_SENDER);
  assert.equal((await f.send({message:'Inny nadawca, inna sieć'},'198.51.100.7')).status,200);
  assert.deepEqual(leaks(f.db.prepare('SELECT * FROM contact_submissions').all()),[]);
  f.time+=DAY+1;assert.equal((await f.send({message:'Następnego dnia znowu można'})).status,200);
});
test('IPv6 addresses from one /64 share a limit',async t=>{
  assert.equal(networkOf('2001:db8:1:2::1'),networkOf('2001:db8:1:2:ffff::9'));assert.notEqual(networkOf('2001:db8:1:2::1'),networkOf('2001:db8:1:3::1'));
  assert.equal(networkOf('::1'),'0:0:0:0::/64');assert.equal(networkOf('::ffff:192.0.2.1'),'192.0.2.1');assert.equal(networkOf('192.0.2.1'),'192.0.2.1');
  assert.equal(networkOf('2001:db8:1:2::1',3),'2001:db8:1::/48');assert.equal(networkOf('192.0.2.1',3),'192.0.2.1');
  // Two keys: the /64 and the wider /48. Another /64 of the same customer adds only one more.
  const f=setup(t);await f.send({},'2001:db8:1:2::1');await f.send({},'2001:db8:1:2::2');assert.equal(new Set(f.ipKeys).size,2);
  await f.send({},'2001:db8:1:3::1');assert.equal(new Set(f.ipKeys).size,3);const g=setup(t);await g.send();assert.equal(g.ipKeys.length,1,'IPv4 has one limit');
});
test('regression: changing the /64 inside one /48 does not multiply the daily limit',async t=>{
  const f=setup(t);for(let i=0;i<MAX_DAILY_PER_NETWORK;i++)assert.equal((await f.send({message:'Zgłoszenie numer '+i},`2001:db8:1:${i.toString(16)}::1`)).status,200);
  const r=await f.send({message:'O jedno zgłoszenie za dużo'},'2001:db8:1:ffff::1');assert.equal(r.status,429);assert.equal(r.code,'daily_limit');assert.equal(f.mails.length,MAX_DAILY_PER_NETWORK);
  assert.equal((await f.send({message:'Inna sieć, zwykły klient'},'2001:db8:2:1::1')).status,200);assert.equal((await f.send({message:'Zwykły klient z IPv4'})).status,200);
  f.time+=DAY+1;assert.equal((await f.send({message:'Następnego dnia znowu można'},'2001:db8:1:ffff::1')).status,200);
});
test('full backlog cannot grow but a new inquiry is still sent directly',async t=>{
  const f=setup(t);f.seed(MAX_BACKLOG,i=>['x'+i,'failed','o',f.time+DAY,'v1.a.a',f.time,'other']);
  assert.equal((await f.send()).status,200);assert.equal(f.mails.length,1);
  f.resend=refuse(500);const r=await f.send({message:'Bez kopii w pełnej kolejce'});assert.equal(r.status,502);assert.equal(r.stored,false);
  assert.equal(f.db.prepare('SELECT COUNT(*) AS n FROM contact_submissions WHERE payload IS NOT NULL').get().n,MAX_BACKLOG);
});
test('regression: a full backlog never erases the copy of an inquiry that already waits',async t=>{
  const f=setup(t);f.resend=refuse(429);assert.equal((await f.send()).stored,true);
  f.seed(MAX_BACKLOG,i=>['x'+i,'failed','o',f.time+DAY,'v1.a.a',f.time,'other']);
  const r=await f.send();assert.equal(r.status,502);assert.equal(r.stored,true);
  const row=f.db.prepare("SELECT payload,next_attempt_at FROM contact_submissions WHERE sender_key<>'other'").get();assert.ok(row.payload);assert.ok(row.next_attempt_at>f.time);
});
test('unexpected failure leaves a fixed label in the log and no personal data',async t=>{
  const f=setup(t);f.env.CONTACT_DB.prepare=()=>{throw new TypeError('private detail '+inquiry.email);};
  const r=await f.send();assert.equal(r.status,500);assert.equal(r.code,'server_error');assert.equal(f.mails.length,0);
  assert.deepEqual(f.logs,[{event:'contact_queue',outcome:'request_failed',error:'TypeError'}]);
});
test('invisible characters from pasted text are tidied up instead of refused',async t=>{
  const f=setup(t);
  const r=await f.send({name:'\ufeffAnna\u00a0Testowa',email:'anna@exam\u200bple.com',phone:'+48\u00a0123\u202f456 789',company:'Firma\u2028Test',message:'Dzień dobry \u{1f64b}\u200d\u2640\ufe0f, proszę o\u00a0kontakt.\u2028Druga linia\u202e.'});
  assert.equal(r.status,200);const m=f.mails[0];assert.equal(m.reply_to,'anna@example.com');
  assert.ok(m.text.includes('Imię: Anna Testowa\nFirma: Firma Test\nE-mail: anna@example.com\nTelefon: +48 123 456 789\n'));
  assert.ok(m.text.includes('proszę o kontakt.\nDruga linia.'));assert.doesNotMatch(m.text,/[\u00a0\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/);
});
test('repeating a waiting inquiry reports that it is stored and sends nothing',async t=>{
  const f=setup(t);f.resend=refuse(500);await f.send();const r=await f.send();
  assert.equal(r.status,409);assert.equal(r.stored,true);assert.equal(f.mails.length,1);
});

test('encryption is bound to its row and secret, with a fresh nonce',async()=>{
  const secret='offline-outbox-secret-not-for-production-1',a=await seal(secret,'a',inquiry);
  assert.deepEqual(await open(secret,'a',a),inquiry);assert.notEqual(a,await seal(secret,'a',inquiry));
  await assert.rejects(open(secret,'b',a));await assert.rejects(open(secret+'x','a',a));await assert.rejects(open(secret,'a','plain text'));
});
const oldSchema=`CREATE TABLE contact_submissions (fingerprint TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','sent','failed','uncertain')),owner TEXT NOT NULL,expires_at INTEGER NOT NULL);
  CREATE INDEX contact_submissions_expiry ON contact_submissions(expires_at);`;
test('migration keeps production rows, matches the new schema and stays usable by the previous Worker',async t=>{
  const f=setup(t,{schema:oldSchema});f.db.exec("INSERT INTO contact_submissions VALUES ('old','sent','o',9e15)");
  f.db.exec(read('../migrations/0001_durable_outbox.sql'));assert.equal(f.count(),1);
  const fresh=new DatabaseSync(':memory:');fresh.exec(read('../schema.sql'));
  const shape=db=>[db.prepare('PRAGMA table_info(contact_submissions)').all().map(c=>[c.name,c.type,c.notnull,c.dflt_value]),db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'contact%' ORDER BY name").all().map(x=>x.name)];
  assert.deepEqual(shape(f.db),shape(fresh));fresh.close();
  f.db.prepare("INSERT INTO contact_submissions (fingerprint,status,owner,expires_at) VALUES (?,'pending',?,?)").run('previous','o',9e15);
  assert.equal((await f.send()).status,200);await f.cron(HOURLY);assert.equal(f.count(),3);
});
