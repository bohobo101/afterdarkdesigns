// Runs after `astro build`. Encrypts the portfolio page content with the password
// in PORTFOLIO_PASSWORD (from .env or the environment) and replaces it with a lock screen.
// Nothing readable stays in dist/: the text and images are inside the encrypted block.
import { readFileSync, writeFileSync, existsSync, rmSync, readdirSync, statSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';
import { join, extname } from 'node:path';

const dist = 'dist';
const file = join(dist, 'portfolio.html');
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
const password = (process.env.PORTFOLIO_PASSWORD || '').trim();
if (!password || password.length < 12) {
  console.error('\nPORTFOLIO_PASSWORD is missing or shorter than 12 characters. Add it to .env, then build again.\n');
  process.exit(1);
}
if (!existsSync(file)) { console.error('dist/portfolio.html not found. Run the build first.'); process.exit(1); }

let html = readFileSync(file, 'utf8');
const START = '<!--protected-start-->', END = '<!--protected-end-->';
const a = html.indexOf(START), b = html.indexOf(END);
if (a < 0 || b < 0) { console.error('Protected markers not found (already encrypted?).'); process.exit(1); }
let inner = html.slice(a + START.length, b);

// Inline images so no image file is left public. Responsive sources are dropped to keep one fallback image.
const mime = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif' };
const used = new Set();
inner = inner.replace(/<source[^>]*>/g, '').replace(/\s(srcset|sizes)="[^"]*"/g, '');
inner = inner.replace(/src="(\/_astro\/[^"]+)"/g, (_, p) => {
  const f = join(dist, p);
  if (!existsSync(f)) return `src="${p}"`;
  used.add(f);
  return `src="data:${mime[extname(f)] || 'application/octet-stream'};base64,${readFileSync(f).toString('base64')}"`;
});

const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const ITER = 600000;
const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(inner)));
const b64 = (u) => Buffer.from(u).toString('base64');
const payload = JSON.stringify({ s: b64(salt), i: b64(iv), c: b64(ct), n: ITER });

const email = JSON.parse(readFileSync('content/site/home.json', 'utf8')).email;
const gate = `<div class="gate" id="gate">
  <h1>Portfolio</h1>
  <p>Selected work, apps I have built, writing credits and how I work.</p>
  <p>This page is private. Please enter the password to view it.</p>
  <form id="gate-form" method="post" action="#" autocomplete="on">
    <input class="sr-only" type="text" name="username" value="portfolio" autocomplete="username" readonly tabindex="-1" aria-hidden="true" />
    <label for="pw">Password</label>
    <div class="pw-row">
      <input id="pw" name="password" type="text" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" aria-describedby="gate-msg" required />
      <button type="button" id="pw-toggle" class="pw-toggle" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg><span id="pw-toggle-label">Hide</span></button>
    </div>
    <p id="gate-msg" class="gate-error" role="alert" hidden></p>
    <p id="gate-status" class="gate-status" role="status"></p>
    <button type="submit" id="gate-btn">View portfolio</button>
  </form>
  <p>Don’t have the password? <a href="mailto:${email}?subject=Portfolio%20password%20request">Request it by email</a>.</p>
</div>
<script id="payload" type="application/json">${payload}</script>
<script>
(function(){
  var P=JSON.parse(document.getElementById('payload').textContent);
  var f=document.getElementById('gate-form'),msg=document.getElementById('gate-msg');
  var d=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})};
  var pw=document.getElementById('pw'),btn=document.getElementById('gate-btn'),st=document.getElementById('gate-status');
  var tg=document.getElementById('pw-toggle'),tl=document.getElementById('pw-toggle-label');
  tg.addEventListener('click',function(){var hide=pw.type!=='password';pw.type=hide?'password':'text';tg.setAttribute('aria-pressed',String(hide));tl.textContent=hide?'Show':'Hide';});
  f.addEventListener('submit',async function(e){
    e.preventDefault();pw.type='password';msg.hidden=true;pw.removeAttribute('aria-invalid');btn.disabled=true;st.textContent='Checking password, please wait.';
    try{
      var k=await crypto.subtle.importKey('raw',new TextEncoder().encode(document.getElementById('pw').value.trim()),'PBKDF2',false,['deriveKey']);
      var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:d(P.s),iterations:P.n,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt']);
      var pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:d(P.i)},key,d(P.c));
      if(window.PasswordCredential&&navigator.credentials){try{await navigator.credentials.store(new PasswordCredential({id:'portfolio',password:pw.value.trim(),name:'Portfolio'}));}catch(_){}}
      st.textContent='';var g=document.getElementById('gate');var out=document.createElement('div');out.id='portfolio-content';out.innerHTML=new TextDecoder().decode(pt);
      g.style.display='none';g.after(out);
      var h=out.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus();}
    }catch(err){
      st.textContent='';btn.disabled=false;pw.setAttribute('aria-invalid','true');msg.textContent='That password is not right. Please check it and try again.';msg.hidden=false;pw.focus();
    }
  });
})();
</script>`;

html = html.slice(0, a) + gate + html.slice(b + END.length);
writeFileSync(file, html);

// Remove inlined image files if nothing else in dist uses them.
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(dist).filter((p) => /\.(html|css|js|xml)$/.test(p)).map((p) => readFileSync(p, 'utf8')).join('\n');
for (const f of used) if (!pages.includes(f.slice(dist.length))) rmSync(f);
console.log('Portfolio page encrypted. Images inlined: ' + used.size + '. Password length used: ' + password.length + ' characters.');
