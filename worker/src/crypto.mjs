// Keyed digests and authenticated encryption. Everything derives from ABUSE_SECRET:
// no additional secret is required. Rotating it makes stored submissions unreadable,
// so empty the queue first (see DEPLOYMENT.md).
const encoder=new TextEncoder();

async function hmac(secret, value) {
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));
}

export async function digest(secret, value) {
  return Array.from(await hmac(secret,value),b=>b.toString(16).padStart(2,'0')).join('');
}

// Domain-separated from every digest() label used for limits and fingerprints.
const storageKey=async (secret,usage)=>crypto.subtle.importKey('raw',await hmac(secret,'storage-key:v1'),'AES-GCM',false,[usage]);
const toBase64=bytes=>{let text='';for (const byte of bytes) text+=String.fromCharCode(byte);return btoa(text);};
const fromBase64=text=>Uint8Array.from(atob(text),char=>char.charCodeAt(0));

// The fingerprint is authenticated: a payload cannot be moved to another row.
export async function seal(secret, fingerprint, data) {
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(fingerprint)},await storageKey(secret,'encrypt'),encoder.encode(JSON.stringify(data)));
  return `v1.${toBase64(iv)}.${toBase64(new Uint8Array(sealed))}`;
}

export async function open(secret, fingerprint, payload) {
  const [version,iv,sealed]=String(payload).split('.');
  if (version!=='v1' || !iv || !sealed) throw new Error('unreadable_payload');
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromBase64(iv),additionalData:encoder.encode(fingerprint)},await storageKey(secret,'decrypt'),fromBase64(sealed));
  return JSON.parse(new TextDecoder().decode(plain));
}

// One IPv6 customer controls at least a whole /64 (4 groups) and often more, so limits use that prefix and the wider /48 (3 groups).
export function networkOf(ip, keep=4) {
  if (!ip.includes(':')) return ip;
  const mapped=ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  try {
    const [head,tail]=new URL(`http://[${ip}]/`).hostname.slice(1,-1).split('::');
    const left=head ? head.split(':') : [], right=tail ? tail.split(':') : [];
    const groups=tail===undefined ? left : [...left,...Array(8-left.length-right.length).fill('0'),...right];
    return groups.slice(0,keep).join(':')+'::/'+keep*16;
  } catch { return ip; }
}
