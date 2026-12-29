#!/usr/bin/env python3
"""매일 쓰는 글을 대기함(blog-inbox/)에 잠가서 넣어요. 관리자가 로그인하면 '임시저장'으로 들어가요.

사용법: python3 _build/blog_inbox.py 글.json   (필요: pip install cryptography)
글.json: {"title","category","line","description","content"} 하나 또는 여러 개의 목록
  line: "알뜰폰", "선불폰", "알뜰폰,선불폰" 또는 ""
그다음 blog-inbox/ 를 main에 커밋하고 푸시해요. 저장소가 공개라서 원문 글.json과 제목은 커밋하거나 커밋 메시지에 적지 마세요.
"""
import base64, datetime, json, os, re, secrets, sys
from cryptography.hazmat.primitives import hashes, serialization as ser
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

BOX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'blog-inbox')
b64 = lambda b: base64.b64encode(b).decode()
load = lambda f: json.load(open(os.path.join(BOX, f), encoding='utf-8'))

def lock(post, pub):
    eph = ec.generate_private_key(ec.SECP256R1())
    key = HKDF(hashes.SHA256(), 32, b'', b'gato-blog-inbox-v1').derive(eph.exchange(ec.ECDH(), pub))
    iv = secrets.token_bytes(12)
    epk = eph.public_key().public_bytes(ser.Encoding.X962, ser.PublicFormat.UncompressedPoint)
    return {'v': 1, 'epk': b64(epk), 'iv': b64(iv), 'data': b64(AESGCM(key).encrypt(iv, json.dumps(post, ensure_ascii=False).encode(), None))}

def check(p):
    for k in ('title', 'category', 'line', 'description', 'content'):
        if not isinstance(p.get(k), str): raise SystemExit(f'{k} 값이 없어요: {p.get("title")}')
    if not p['title'].strip() or not p['content'].strip(): raise SystemExit('제목이나 본문이 비어 있어요')
    if p['line'] not in ('', '알뜰폰', '선불폰', '알뜰폰,선불폰'): raise SystemExit('line 값을 확인하세요: ' + p['line'])
    if len(p['content'].encode()) > 700 * 1024: raise SystemExit('본문이 너무 커요')
    if re.search(r'<script|<h1', p['content'], re.I): raise SystemExit('본문에 script나 h1이 있어요')

def main(path):
    posts = json.load(open(path, encoding='utf-8'))
    posts = posts if isinstance(posts, list) else [posts]
    for p in posts: check(p)
    pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(load('key.json')['pub']))
    index = load('index.json')
    for p in posts:
        pid = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y%m%d-') + secrets.token_hex(4)
        with open(os.path.join(BOX, pid + '.json'), 'w', encoding='utf-8') as f:
            json.dump(lock({k: p[k] for k in ('title', 'category', 'line', 'description', 'content')}, pub), f)
        index.append(pid); print('넣음', pid)
    with open(os.path.join(BOX, 'index.json'), 'w', encoding='utf-8') as f: json.dump(index, f, indent=0)

if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    main(sys.argv[1])
