// Faizan AI Works: project inquiry backend (Cloudflare Worker + D1, free tier).
//   POST /api/inquiry          public form submit (validated, rate limited, optional Turnstile)
//   GET  /api/inquiries        list inquiries (Authorization: Bearer ADMIN_TOKEN)
//   POST /api/inquiries/:id    set status {"status":"new|read|replied|spam"} (Bearer ADMIN_TOKEN)
//   GET  /admin                small inquiry viewer page (asks for the token; token stays in memory)
// Success is returned only after the row is stored, so the site never claims delivery falsely.

const MAX = { name: 120, email: 200, projectType: 80, budget: 60, timeline: 60, references: 500, message: 4000 };
const HOURLY_LIMIT = 5;

const enc = new TextEncoder();
async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function safeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function cors(req, env) {
  const origin = req.headers.get('Origin');
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = origin && allowed.includes(origin);
  return {
    ok: !origin || ok,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      Vary: 'Origin',
      ...(ok ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } : {}),
    },
  };
}
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '');
const isAdmin = (req, env) => {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  return Boolean(env.ADMIN_TOKEN) && safeEqual(t, env.ADMIN_TOKEN);
};

const VIEWER = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Inquiries</title>
<style>body{font:16px/1.5 system-ui;margin:0;background:#05070d;color:#eaf1f9;padding:16px}input,button{font:inherit;padding:12px;border-radius:10px;border:1px solid #28406e;background:#0a1224;color:#eaf1f9}button{background:#00c6e8;color:#05070d;font-weight:700;border:0;cursor:pointer}
.c{border:1px solid #1b2f57;border-radius:12px;padding:14px;margin:12px 0;background:#0a1224}.m{color:#8fa3bf;font-size:13px}a{color:#00c6e8}select{padding:8px}</style></head><body>
<h1>Project inquiries</h1><form id=f><input id=t type=password placeholder="Admin token" autocomplete=current-password> <button>View</button></form><div id=o></div>
<script>
var tok='';document.getElementById('f').onsubmit=function(e){e.preventDefault();tok=document.getElementById('t').value;load()};
function esc(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
function load(){fetch('/api/inquiries',{headers:{Authorization:'Bearer '+tok}}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Failed');return j})}).then(function(j){
 var o=document.getElementById('o');o.innerHTML=j.items.length?'':'<p>No inquiries yet.</p>';
 j.items.forEach(function(i){var d=document.createElement('div');d.className='c';
  d.innerHTML='<b>#'+i.id+' '+esc(i.name)+'</b> <span class=m>'+esc(i.created_at)+' UTC</span><br><a href="mailto:'+esc(i.email)+'">'+esc(i.email)+'</a><div class=m>'+esc(i.project_type)+' · '+esc(i.budget)+' · '+esc(i.timeline)+'</div><p style="white-space:pre-wrap">'+esc(i.message)+'</p><div class=m>Refs: '+esc(i.reference_links)+'</div>'+
  '<label class=m>Status <select data-id='+i.id+'>'+['new','read','replied','spam'].map(function(s){return'<option'+(s===i.status?' selected':'')+'>'+s+'</option>'}).join('')+'</select></label>';
  d.querySelector('select').onchange=function(ev){fetch('/api/inquiries/'+ev.target.dataset.id,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({status:ev.target.value})})};
  o.appendChild(d)})}).catch(function(e){document.getElementById('o').textContent=e.message})}
</script></body></html>`;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const { ok, headers } = cors(req, env);
    const reply = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...headers, ...extra } });

    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers });

    if (url.pathname === '/admin' && req.method === 'GET') {
      return new Response(VIEWER, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'" } });
    }

    if (url.pathname === '/api/inquiry' && req.method === 'POST') {
      if (!ok) return reply({ ok: false, error: 'Origin not allowed.' }, 403);
      try {
        if (!(req.headers.get('Content-Type') || '').includes('application/json')) return reply({ ok: false, error: 'Unsupported content type.' }, 415);
        const raw = await req.text();
        if (raw.length > 20000) return reply({ ok: false, error: 'Request too large.' }, 413);
        let b; try { b = JSON.parse(raw); } catch { return reply({ ok: false, error: 'Invalid request.' }, 400); }

        if (b.website) return reply({ ok: true, id: 0 }); // honeypot: pretend success to bots, store nothing

        const d = { name: clean(b.name, MAX.name), email: clean(b.email, MAX.email), projectType: clean(b.projectType, MAX.projectType), budget: clean(b.budget, MAX.budget), timeline: clean(b.timeline, MAX.timeline), references: clean(b.references, MAX.references), message: clean(b.message, MAX.message) };
        if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !d.projectType || d.message.length < 20) return reply({ ok: false, error: 'Please fill in your name, a valid email, the project type and at least 20 characters of details.' }, 400);
        if ((d.message.match(/https?:\/\//g) || []).length > 4) return reply({ ok: false, error: 'Too many links in the message.' }, 400);

        if (env.TURNSTILE_SECRET) {
          const token = b['cf-turnstile-response'];
          if (!token) return reply({ ok: false, error: 'Spam check failed. Please try again.' }, 400);
          const fd = new FormData(); fd.append('secret', env.TURNSTILE_SECRET); fd.append('response', token); fd.append('remoteip', req.headers.get('CF-Connecting-IP') || '');
          const v = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: fd })).json();
          if (!v.success) return reply({ ok: false, error: 'Spam check failed. Please try again.' }, 400);
        }

        const ipHash = await sha256((env.IP_SALT || 'salt') + (req.headers.get('CF-Connecting-IP') || 'unknown'));
        const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM inquiries WHERE ip_hash = ? AND created_at > datetime('now','-1 hour')").bind(ipHash).first();
        if (recent && recent.n >= HOURLY_LIMIT) return reply({ ok: false, error: 'Too many submissions. Please try again later or use WhatsApp.' }, 429);

        const r = await env.DB.prepare('INSERT INTO inquiries (name,email,project_type,budget,timeline,reference_links,message,ip_hash) VALUES (?,?,?,?,?,?,?,?)')
          .bind(d.name, d.email, d.projectType, d.budget, d.timeline, d.references, d.message, ipHash).run();
        const id = r.meta && r.meta.last_row_id;
        if (!r.success || !id) throw new Error('insert failed');
        return reply({ ok: true, id });
      } catch (e) {
        console.error('inquiry_failed', String((e && e.message) || e).slice(0, 200));
        return reply({ ok: false, error: 'Your message could not be saved. Please use WhatsApp or email instead.' }, 500);
      }
    }

    if (url.pathname.startsWith('/api/inquiries')) {
      if (!isAdmin(req, env)) return reply({ error: 'Unauthorized' }, 401);
      if (req.method === 'GET' && url.pathname === '/api/inquiries') {
        const { results } = await env.DB.prepare('SELECT id,created_at,status,name,email,project_type,budget,timeline,reference_links,message FROM inquiries ORDER BY id DESC LIMIT 200').all();
        return reply({ items: results });
      }
      const m = url.pathname.match(/^\/api\/inquiries\/(\d+)$/);
      if (m && req.method === 'POST') {
        let b; try { b = await req.json(); } catch { return reply({ error: 'Invalid JSON' }, 400); }
        if (!['new', 'read', 'replied', 'spam'].includes(b.status)) return reply({ error: 'Invalid status' }, 400);
        await env.DB.prepare('UPDATE inquiries SET status = ? WHERE id = ?').bind(b.status, Number(m[1])).run();
        return reply({ ok: true });
      }
    }
    return reply({ error: 'Not found' }, 404);
  },
};
