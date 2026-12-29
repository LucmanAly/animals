// Writes sw.js, the file that lets the game work without internet.
// Run "node make-offline.mjs" after changing any game file, before pushing.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const skip = /^(making|\.git|README\.md|island\/|models\/(island|wild|treehouse)\.json|models\/a\/songbird\.json|sound\/(island|wild)\.json|pic\/(w-.*|wild)\.webp|sound\/lost-|sound\/play-|pic\/g-|pic\/s-|(models|sound)\/town\.json|pic\/town\.webp|models\/shop\.json|sound\/bed|models\/p\/|models\/a\/guest-|\.ignore|make-offline\.mjs|sw\.js|\.nojekyll|lib\/.*LICENSE)/, files = {};
(function walk(d) { for (const f of fs.readdirSync(d).sort()) { const p = path.posix.join(d, f); if (skip.test(p)) continue; if (fs.statSync(p).isDirectory()) walk(p); else files[p] = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 10); } })('.');
fs.writeFileSync('sw.js', `// Made by make-offline.mjs. Do not edit by hand.
const CACHE = 'animal-worlds', FILES = ${JSON.stringify(files, null, 1)};
// each file is stored under its name and its fingerprint, so an update downloads only what changed
const base = new URL('./', self.location).href, key = f => base + f + '?v=' + FILES[f], big = f => /^(models|sound)\\//.test(f);
const get = async f => { const c = await caches.open(CACHE), hit = await c.match(key(f)); if (hit) return hit; const r = await fetch(key(f)); if (r.ok) await c.put(key(f), r.clone()); return r; };
const keepAll = async list => { for (const f of list) await get(f).catch(() => {}); };
self.addEventListener('install', e => e.waitUntil(Promise.all(Object.keys(FILES).filter(f => !big(f)).map(async f => { if (!(await get(f)).ok) throw new Error(f); })).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(CACHE), good = new Set(Object.keys(FILES).map(key)); for (const q of await c.keys()) if (!good.has(q.url)) await c.delete(q); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'rest') e.waitUntil(keepAll(Object.keys(FILES))); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || !e.request.url.startsWith(base)) return; const f = new URL(e.request.url).pathname.slice(new URL(base).pathname.length) || 'index.html'; if (FILES[f]) e.respondWith(get(f)); });
`);
console.log(Object.keys(files).length, 'files listed in sw.js');
