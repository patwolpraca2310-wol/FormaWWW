// No runtime dependencies. Cloudflare supplies D1/rate limits; Resend sends email.
import {MailDeliveryError, sendViaResend, validResendKey} from './resend.mjs';
import {digest, networkOf, seal} from './crypto.mjs';
import {MAX_BACKLOG, MAX_DAILY_PER_NETWORK, MAX_DAILY_PER_SENDER, claim, finish, log, maintain, usage} from './queue.mjs';
import '../../js/pricing.js'; // One price list for the page, this Worker and the tests; bundled by wrangler.
const PRICING = globalThis.FormaPricing;
export const RECIPIENT = 'patryk.woloszyn@formawww.pl';
export const MAX_BODY_BYTES = 32768;
// Tells the form that the inquiry is safely stored although the e-mail is not confirmed.
// A header keeps the JSON contract unchanged for already cached versions of the site.
const STORED = Object.freeze({'X-Contact-Stored':'1'});
const SERVICES = Object.freeze({
  'new-website': 'Nowa strona internetowa', redesign: 'Modernizacja strony',
  maintenance: 'Opieka i rozwój', seo: 'SEO i optymalizacja',
  content: 'Treści i blog', unsure: 'Nie wiem jeszcze czego potrzebuję',
});
const LIMITS = {service: 32, website: 2048, name: 100, company: 160, email: 254, phone: 50, message: 5000, fax_number: 100};
const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/;
const UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u;
// Pasted text often carries characters nobody can see: hard spaces, zero-width marks, the glue inside emoji. They are tidied up, not refused.
const tidy=(text,multiline) => text.replace(/[\u00a0\u202f]/g,' ').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').replace(/[\u2028\u2029]/g,multiline ? '\n' : ' ').trim().normalize('NFC');

export class HttpError extends Error {
  constructor(status, code, errors, headers) { super(code); this.status=status; this.code=code; this.errors=errors; this.headers=headers; }
}

// Scope from the calculator. Only answers known to the price list pass, so no free text can hide here.
function readQuote(value) {
  const amounts=pair => Array.isArray(pair) && pair.length===2 && pair.every(n => Number.isInteger(n) && n>=0 && n<10_000_000);
  const known=value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => ['version','selection','once','monthly'].includes(key));
  const selection=known ? PRICING.check(value.selection) : null;
  if (!selection || typeof value.version !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.version) || !amounts(value.once) || !amounts(value.monthly)) throw new HttpError(400,'invalid_quote');
  return {version:value.version,selection,once:[...value.once],monthly:[...value.monthly]};
}

export function validate(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new HttpError(400,'invalid_json');
  if (Object.keys(payload).some(key => key!=='quote' && !Object.hasOwn(LIMITS,key))) throw new HttpError(400,'unexpected_fields');
  const quote=Object.hasOwn(payload,'quote') ? readQuote(payload.quote) : null;
  const data={}, errors={};
  for (const [key,max] of Object.entries(LIMITS)) {
    const value=Object.hasOwn(payload,key) ? payload[key] : '';
    if (typeof value !== 'string') throw new HttpError(400,'invalid_field_type');
    data[key]=tidy(value,key==='message');
    if (value.length>max || UNSAFE.test(value) || (key!=='message' && /[\r\n\t]/.test(value))) errors[key]='Sprawdź treść i długość tego pola.';
  }
  if (data.fax_number || errors.fax_number) throw new HttpError(400,'spam_rejected');
  // A complete scope from the calculator says what is needed, so a message is optional there.
  for (const key of quote ? ['service','name','email'] : ['service','name','email','message']) if (!data[key]) errors[key]='Uzupełnij wymagane pole.';
  if (!Object.hasOwn(SERVICES,data.service)) errors.service='Wybierz usługę z listy.';
  if (!/\p{L}/u.test(data.name)) errors.name='Podaj poprawne imię.';
  if (!EMAIL_PATTERN.test(data.email) || data.email.includes('..')) errors.email='Podaj poprawny adres e-mail.';
  if (!quote && data.message.length<10) errors.message='Napisz co najmniej 10 znaków o swoim zgłoszeniu.';
  if (data.website) {
    try {
      const url=new URL(data.website);
      if (!['https:','http:'].includes(url.protocol) || !url.hostname || url.username || url.password) throw new Error();
    } catch { errors.website='Podaj pełny adres http:// lub https://, bez loginu i hasła.'; }
  }
  if (data.phone && (!/^[+()\d .-]+$/.test(data.phone) || data.phone.replace(/\D/g,'').length<7 || data.phone.replace(/\D/g,'').length>20)) errors.phone='Sprawdź numer telefonu.';
  if (Object.keys(errors).length) throw new HttpError(422,'validation_failed',errors);
  if (quote) data.quote=quote; // Ordinary messages keep exactly the same shape and fingerprint as before.
  return data;
}

function allowedOrigin(request, env) {
  const origin=request.headers.get('Origin');
  const allowed=String(env.ALLOWED_ORIGINS || '').split(',').map(s=>s.trim()).filter(Boolean);
  return origin && origin !== 'null' && allowed.includes(origin) ? origin : null;
}

function reply(status, data, origin, extra={}) {
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...extra};
  if (origin) {
    headers['Access-Control-Allow-Origin']=origin;
    headers['Access-Control-Expose-Headers']='Retry-After, X-Contact-Stored';
  }
  return new Response(status===204 ? null : JSON.stringify(data),{status,headers});
}

async function readBody(request, timeoutMs) {
  if (!request.body) throw new HttpError(400,'invalid_json');
  const length=request.headers.get('Content-Length');
  if (length && (!/^\d+$/.test(length) || Number(length)>MAX_BODY_BYTES)) throw new HttpError(413,'payload_too_large');
  const reader=request.body.getReader();
  let timer;
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new HttpError(408,'request_timeout')),timeoutMs);});
  try {
    const raw=await Promise.race([timeout,(async()=>{
      const decoder=new TextDecoder('utf-8',{fatal:true});
      let total=0, text='';
      while (true) {
        const {value,done}=await reader.read();
        if (done) break;
        total+=value.byteLength;
        if (total>MAX_BODY_BYTES) throw new HttpError(413,'payload_too_large');
        text+=decoder.decode(value,{stream:true});
      }
      return text+decoder.decode();
    })()]);
    try {return JSON.parse(raw);} catch {throw new HttpError(400,'invalid_json');}
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400,'invalid_json');
  } finally {clearTimeout(timer); void reader.cancel().catch(()=>{});}
}

function mailReady(env) {
  const validSecret = typeof env.ABUSE_SECRET === 'string' &&
    env.ABUSE_SECRET.length >= 32 && !/replace|placeholder/i.test(env.ABUSE_SECRET);
  const validSender = env.FROM_EMAIL === 'formularz@send.formawww.pl';
  return validSecret && validSender && validResendKey(env.RESEND_API_KEY) &&
    typeof env.CONTACT_DB?.prepare === 'function';
}

function configured(env) {
  return env.FORM_ENABLED === 'true' && mailReady(env) &&
    typeof env.REQUEST_LIMITER?.limit === 'function' &&
    typeof env.SITE_LIMITER?.limit === 'function';
}

// Everything the owner needs before the first call. The price is counted here again: the amounts sent by the browser are only compared.
function describeQuote({version,selection,once,monthly}) {
  const e=PRICING.estimate(selection), sum=pair => pair[1] ? PRICING.range(pair) : 'brak';
  // The inquiry waited in the queue and the price list has changed since. It still arrives: with the answers as stored and the amounts the client saw.
  if (!e) return {total:'zakres z wcześniejszego cennika', lines:[
    'ORIENTACYJNA WYCENA', `Kwoty, które widział klient (cennik ${version}): ${sum(once)}, miesięcznie: ${sum(monthly)}`, 'Obecny cennik nie ma już części tych opcji, więc kwoty nie są przeliczone.',
    '', 'ZAKRES', ...Object.entries(selection).map(([key,value]) => {
      const text=PRICING.TEXT[key], name=option => text?.options?.[option]?.[0] || String(option);
      return `${text?.label || key}: ${Array.isArray(value) ? value.map(name).join(', ') || 'bez dodatków' : name(value)}`;
    }),
  ].map(line => line.replaceAll('\u00a0',' '))};
  const same=[...once,...monthly].join()===[...e.once,...e.monthly].join();
  const total=e.individual ? 'wycena indywidualna' : [e.once[1] ? PRICING.range(e.once) : '', e.monthly[1] ? PRICING.range(e.monthly)+' miesięcznie' : ''].filter(Boolean).join(' oraz ') || 'nie wybrano usługi';
  return {total, lines:[
    'ORIENTACYJNA WYCENA', `Jednorazowo: ${e.individual ? 'wycena indywidualna, pozostałe pozycje: ' : ''}${sum(e.once)}`, `Miesięcznie: ${sum(e.monthly)}`, ...(PRICING.netto(e) ? [`Netto: ${PRICING.netto(e)}`] : []),
    `Cennik: ${e.version}${PRICING.CONFIG.approved ? '' : ', stawki robocze, niezatwierdzone'}${PRICING.TAX ? '. '+PRICING.TAX : ''}`,
    ...(same ? [] : [`Uwaga: klient widział na stronie inne kwoty (cennik ${version}): ${sum(once)}, miesięcznie: ${sum(monthly)}`]),
    '', 'ZAKRES', ...PRICING.describe(selection).map(([label,value]) => `${label}: ${value}`),
    '', 'SKŁADNIKI', ...e.items.map(([name,from,to,month]) => `- ${name}: ${PRICING.range([from,to])}${month ? ' miesięcznie' : ''}`), ...(e.rush ? ['- Krótszy termin: doliczony do sumy'] : []),
  ].map(line => line.replaceAll('\u00a0',' '))};
}

// Resend REST fields; receiving mail and the existing MX records stay with OVH.
function buildEmail(data, sender) {
  if (data.quote) {
    const {total,lines}=describeQuote(data.quote);
    return {
      to: [RECIPIENT],
      from: `FormaWWW <${sender}>`,
      reply_to: data.email,
      subject: `FormaWWW: kalkulator, ${SERVICES[data.service]}, ${total.replaceAll('\u00a0',' ')}`,
      text: ['Zapytanie z kalkulatora wyceny', '', 'KONTAKT', `Imię: ${data.name}`, `Firma: ${data.company || 'Nie podano'}`, `E-mail: ${data.email}`,
        `Telefon: ${data.phone || 'Nie podano'}`, `Obecna strona: ${data.website || 'Nie podano'}`, '', ...lines, '', 'UWAGI KLIENTA', data.message || 'Brak'].join('\n'),
    };
  }
  return {
    to: [RECIPIENT],
    from: `FormaWWW <${sender}>`,
    reply_to: data.email,
    subject: 'FormaWWW: ' + SERVICES[data.service],
    text: [
      `Usługa: ${SERVICES[data.service]}`,
      `Imię: ${data.name}`,
      `Firma: ${data.company}`,
      `E-mail: ${data.email}`,
      `Telefon: ${data.phone || 'Nie podano'}`,
      `Obecna strona: ${data.website || 'Nie podano'}`,
      '', 'Wiadomość:', data.message,
    ].join('\n'),
  };
}

// Fixed text without any submission data; the count and details stay in Cloudflare.
function buildAlert(sender) {
  return {
    to: [RECIPIENT],
    from: `FormaWWW <${sender}>`,
    subject: 'FormaWWW: zgłoszenia z formularza czekają na dostarczenie',
    text: [
      'Co najmniej jedno zgłoszenie z formularza nie dotarło mimo kilku prób.',
      'Treść jest zaszyfrowana w bazie Cloudflare D1 i zostanie usunięta 30 dni po wysłaniu formularza.',
      '', 'Sprawdź stan konta Resend, a potem wykonaj kroki z pliku worker/DEPLOYMENT.md, część „Niedostarczone zgłoszenia”.',
    ].join('\n'),
  };
}

// The options below are dependency injection for offline tests, never request/env input.
export function createWorker({emailTimeoutMs=10000,bodyTimeoutMs=5000,now=()=>Date.now(),fetchImpl=fetch}={}) {
  // One attempt: send, then record the result. Throws only if the result cannot be recorded.
  async function attempt(env, row, data) {
    let status;
    try {
      const sent=await sendViaResend(buildEmail(data, env.FROM_EMAIL), env.RESEND_API_KEY, row.fingerprint, {fetchImpl});
      status=typeof sent?.messageId==='string' && sent.messageId ? 'sent' : 'uncertain';
    } catch (error) {
      status=error instanceof MailDeliveryError && error.definite ? 'failed' : 'uncertain';
    }
    await finish(env.CONTACT_DB,row,status,now());
    return status;
  }
  return {
    async fetch(request,env,ctx) {
      let origin=null;
      try {
        if (new URL(request.url).pathname!=='/contact') return reply(404,{accepted:false,code:'not_found'},null);
        origin=allowedOrigin(request,env);
        if (!origin) return reply(403,{accepted:false,code:'origin_rejected'},null);
        if (request.method==='OPTIONS') {
          const headers=(request.headers.get('Access-Control-Request-Headers') || '').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
          if (request.headers.get('Access-Control-Request-Method')!=='POST' || headers.some(h=>h!=='content-type')) throw new HttpError(403,'preflight_rejected');
          return reply(204,null,origin,{'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'});
        }
        if (request.method!=='POST') return reply(405,{accepted:false,code:'method_not_allowed'},origin,{Allow:'POST, OPTIONS'});
        if (!configured(env)) throw new HttpError(503,'not_configured');
        if ((request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase()!=='application/json') throw new HttpError(415,'unsupported_media_type');
        if (request.headers.has('Content-Encoding')) throw new HttpError(415,'unsupported_encoding');
        // CF sets this header on production requests; never use user-supplied forwarded-for.
        const ip=request.headers.get('CF-Connecting-IP');
        if (!ip) throw new HttpError(503,'client_ip_unavailable');
        // An IPv6 customer may hold many /64 networks, so the wider /48 is limited as well. For IPv4 both are the same address.
        const near=networkOf(ip), wide=networkOf(ip,3);
        for (const network of new Set([near,wide])) {
          const ipKey=await digest(env.ABUSE_SECRET,'ip:'+network);
          if (!(await env.REQUEST_LIMITER.limit({key:'ip:'+ipKey})).success) throw new HttpError(429,'rate_limited');
        }
        const data=validate(await readBody(request,bodyTimeoutMs));
        const emailKey=await digest(env.ABUSE_SECRET,'email:'+data.email.toLowerCase());
        if (!(await env.REQUEST_LIMITER.limit({key:'email:'+emailKey})).success) throw new HttpError(429,'rate_limited');
        // Canonical field order comes from validate(), independent of input JSON order.
        const fingerprint=await digest(env.ABUSE_SECRET,'submission:'+JSON.stringify(data));
        const networkKey=(await digest(env.ABUSE_SECRET,'network:'+wide)).slice(0,32), senderKey=networkKey+'.'+await digest(env.ABUSE_SECRET,'daily:'+near);
        const {daily,network,backlog,kept}=await usage(env.CONTACT_DB,{senderKey,networkKey,fingerprint},now());
        if (daily>=MAX_DAILY_PER_SENDER || network>=MAX_DAILY_PER_NETWORK) throw new HttpError(429,'daily_limit');
        // With a full backlog the message is still sent, only without the stored copy. A copy that already exists is renewed, never lost.
        const payload=backlog<MAX_BACKLOG || kept ? await seal(env.ABUSE_SECRET,fingerprint,data) : null;
        if (!payload) log('backlog_full');
        const stored=payload ? STORED : {};
        // The shared limit is counted last: rejected or invalid traffic cannot use it up.
        const siteLimit=await env.SITE_LIMITER.limit({key:'contact'});
        if (!siteLimit.success && !payload) throw new HttpError(429,'rate_limited');
        const owner=crypto.randomUUID();
        const claimed=await claim(env.CONTACT_DB,{fingerprint,owner,payload,senderKey},now());
        if (!claimed) {
          const prior=await env.CONTACT_DB.prepare('SELECT status,payload IS NOT NULL AS stored FROM contact_submissions WHERE fingerprint=?').bind(fingerprint).first();
          if (prior?.status==='sent') return reply(200,{accepted:true},origin);
          throw new HttpError(409,prior?.status==='uncertain' ? 'delivery_unknown' : 'pending',undefined,prior?.stored ? STORED : {});
        }
        const row={fingerprint,owner,attempts:claimed.attempts};
        if (!siteLimit.success) {
          // Too much traffic at once: keep the inquiry and let the scheduled task send it.
          await finish(env.CONTACT_DB,row,'failed',now());
          log('deferred');
          throw new HttpError(429,'rate_limited',undefined,stored);
        }
        const deliver=attempt(env,row,data).then(status=>status==='sent' ? {status:200,accepted:true}
          : {status:502,code:status==='failed' ? 'delivery_failed' : 'delivery_unknown'},()=>({status:503,code:'delivery_unknown'}));
        // Continue recording late acceptance after the HTTP timeout; never send twice automatically.
        ctx.waitUntil(deliver);
        let timer;
        const timedOut=new Promise(resolve=>{timer=setTimeout(()=>resolve({status:504,code:'delivery_unknown'}),emailTimeoutMs);});
        let outcome;
        try {outcome=await Promise.race([deliver,timedOut]);} finally {clearTimeout(timer);}
        return reply(outcome.status,{accepted:outcome.accepted===true,...(outcome.code ? {code:outcome.code} : {})},origin,outcome.accepted ? {} : stored);
      } catch (error) {
        const status=error instanceof HttpError ? error.status : 500;
        if (status===500) log('request_failed',{error:String(error?.name || 'unknown').slice(0,40)}); // For example a database outage. Nothing from the inquiry.
        return reply(status,{accepted:false,code:error instanceof HttpError ? error.code : 'server_error',...(error instanceof HttpError && error.errors ? {errors:error.errors} : {})},origin,{...(status===429 ? {'Retry-After':error.code==='daily_limit' ? '86400' : '60'} : {}),...(error instanceof HttpError ? error.headers : {})});
      }
    },
    async scheduled(event,env,ctx) {
      ctx.waitUntil(maintain(env,{cron:event?.cron,now,mailReady:mailReady(env),
        attempt:async(row,data)=>await attempt(env,row,data)==='sent',
        alert:key=>sendViaResend(buildAlert(env.FROM_EMAIL),env.RESEND_API_KEY,key,{fetchImpl})}));
    },
  };
}
export default createWorker();
