// 글 대기함: /blog-inbox/ 의 잠긴 글을 관리자가 로그인했을 때 풀어서 '임시저장'으로 넣어요.
// 글을 넣는 방법은 _build/blog_inbox.py 에 있어요. 여는 열쇠는 관리자 계정으로만 풀려요.
const S = crypto.subtle, INFO = new TextEncoder().encode('gato-blog-inbox-v1');
const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const slug = t => (t || '').trim().replace(/[^가-힣a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').toLowerCase().slice(0, 80);
const get = async f => { const r = await fetch('/blog-inbox/' + f, { cache: 'no-store' }); if (!r.ok) throw new Error('inbox ' + f + ' ' + r.status); return r.json(); };

export async function openKey(k, uid) {
  const base = await S.importKey('raw', new TextEncoder().encode(uid), 'PBKDF2', false, ['deriveKey']);
  const kek = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bin(k.salt), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const raw = await S.decrypt({ name: 'AES-GCM', iv: bin(k.iv) }, kek, bin(k.wrapped));
  return S.importKey('pkcs8', raw, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
}

export async function openPost(m, key) {
  const pub = await S.importKey('raw', bin(m.epk), { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const bits = await S.importKey('raw', await S.deriveBits({ name: 'ECDH', public: pub }, key, 256), 'HKDF', false, ['deriveKey']);
  const aes = await S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: INFO }, bits, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: bin(m.iv) }, aes, bin(m.data))));
}

// docs: 이미 저장된 글 전부(삭제 표시 포함). 넣은 글 수와 건너뛴 글을 돌려줘요.
export async function importInbox({ db, fs, uid, docs }) {
  const have = new Set(docs.map(d => d.id)), slugs = new Set(docs.filter(d => d.title).map(d => slug(d.title)));
  const ids = (await get('index.json')).filter(id => /^[a-z0-9-]{8,40}$/.test(id) && !have.has('inbox-' + id));
  const out = { added: 0, skipped: [], failed: [] };
  if (!ids.length) return out;
  const key = await openKey(await get('key.json'), uid);
  for (const id of ids) {
    try {
      const p = await openPost(await get(id + '.json'), key), s = x => String(x == null ? '' : x);
      if (!s(p.title).trim() || !s(p.content).trim()) throw new Error('empty');
      if (slugs.has(slug(p.title))) { out.skipped.push(p.title); continue; }
      const ref = fs.doc(db, 'blog', 'inbox-' + id);
      const made = await fs.runTransaction(db, async t => {
        if ((await t.get(ref)).exists()) return false;
        t.set(ref, { title: s(p.title).trim(), category: s(p.category), line: s(p.line), content: s(p.content), description: s(p.description), thumbnail: '', draft: true, isNotice: false, createdAt: fs.serverTimestamp() });
        return true;
      });
      slugs.add(slug(p.title)); if (made) out.added++;
    } catch (e) { console.error('inbox', id, e); out.failed.push(id); }
  }
  return out;
}

// 대기함에서 온 글은 지워도 다시 들어오지 않게 빈 '지움' 표시를 남겨요. (임시저장 상태라 사이트에는 안 보여요)
export const isGone = d => d.inboxGone === true;
export const goneMark = fs => ({ title: '', category: '', line: '', content: '', description: '', thumbnail: '', draft: true, isNotice: false, inboxGone: true, createdAt: fs.serverTimestamp() });
