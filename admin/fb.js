// Conecta la herramienta con Firebase: entrada con Google, base de datos Firestore y fotos.
// Ofrece la misma interfaz que tenía dentro de Claude (window.claude.use) para que la app no cambie.
(() => {
const V = '10.14.1', CDN = `https://www.gstatic.com/firebasejs/${V}/`;
let F = null, fs = null, auth = null, me = null, acceso = null, owner = false;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- pantalla de entrada ----------
const css = `
.gate{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:24px;overflow:auto;color:#111214;
  background:linear-gradient(115deg,transparent 0 62%,#ed1c24 62% 66%,transparent 66% 69%,#ed1c24 69% 70.5%,transparent 70.5%),radial-gradient(120% 90% at 20% 0%,#24262b 0,#0d0d0f 60%)}
.gate-box{width:min(400px,100%);background:#fff;border-radius:16px;padding:32px 28px 24px;display:grid;gap:16px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.45);position:relative;overflow:hidden}
.gate-box::before{content:"";position:absolute;inset:0 0 auto;height:5px;background:#ed1c24}
.gate-box .g-logo{justify-self:center;width:min(250px,80%);height:auto}
.gate-box h1{margin:4px 0 0;font:italic 800 1.35rem/1 "Saira",var(--f-display);text-transform:uppercase;letter-spacing:.02em}
.gate-box p{margin:0;color:#5b5f67;font:1rem/1.45 var(--f-body)}
.gate-box p b{color:#111214;overflow-wrap:anywhere}
.gate-box .g-btn{justify-self:stretch;display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;padding:0 20px;border:0;border-radius:999px;background:#0d0d0f;color:#fff;font:700 1rem/1 "Saira",var(--f-display);text-transform:uppercase;letter-spacing:.03em;cursor:pointer}
.gate-box .g-btn:hover{background:#2a2c30}
.gate-box .g-btn.alt{background:#fff;color:#111214;box-shadow:inset 0 0 0 1.5px #d9dde3}
.gate-box .g-btn.alt:hover{background:#f4f4f5}
.gate-box .g-btn svg{width:20px;height:20px;flex:none;background:#fff;border-radius:50%;padding:2px}
.gate-box .g-btn:focus-visible{outline:2px solid #c3121a;outline-offset:3px}
.g-load{height:4px;border-radius:99px;background:#f0f0f2;overflow:hidden}
.g-load i{display:block;width:40%;height:100%;border-radius:inherit;background:#ed1c24;animation:gload 1.1s ease-in-out infinite}
@keyframes gload{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
@media (prefers-reduced-motion:reduce){.g-load i{animation:none;width:100%;opacity:.5}}
.g-foot{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:14px;border-top:1px solid #ebebed;font:.85rem/1.3 var(--f-body);color:#5b5f67}
.g-foot a{color:#c3121a;font-weight:600;text-decoration:none}
.g-foot a:hover{text-decoration:underline}
.acct{position:absolute;top:8px;right:max(8px,env(safe-area-inset-right,0px));border:0;background:transparent;color:var(--muted);font-size:1.35rem;padding:6px 8px;line-height:1}
.panel-bg{position:fixed;inset:0;z-index:80;background:rgba(10,12,16,.45);display:grid;place-items:center;padding:16px}
.panel{width:min(520px,100%);max-height:100%;overflow:auto;background:var(--surface);border-radius:14px;box-shadow:var(--shadow);padding:16px;display:grid;gap:16px}
.panel h3{margin:0;font:700 1.2rem/1 var(--f-display);text-transform:uppercase;letter-spacing:.04em}
.panel h4{margin:0 0 6px;font:700 .85rem/1 var(--f-display);text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.panel .em{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

function gate(html){
  let g = $('gate');
  if (!g){ g = document.createElement('div'); g.id='gate'; g.className='gate'; document.body.appendChild(g); }
  g.innerHTML = `<div class="gate-box" aria-live="polite"><img class="g-logo" src="../logo.png" alt="DC Racing Store" width="492" height="155"><h1>Panel de la tienda</h1>${html}<div class="g-foot"><span>Solo personal autorizado</span><a href="../">Ver la vitrina →</a></div></div>`;
  g.hidden = false; return g;
}
function hideGate(){ const g=$('gate'); if (g) g.hidden = true; }
function showLogin(msg){
  const g = gate(`<p>${esc(msg || 'Entra con la cuenta de Google que autorizó la tienda.')}</p><button class="g-btn" type="button" id="gIn"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Entrar con Google</button>`);
  g.querySelector('#gIn').onclick = async () => {
    const p = new F.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'});
    try { await F.signInWithPopup(auth, p); }
    catch(e){
      if (e && (e.code==='auth/popup-blocked' || e.code==='auth/operation-not-supported-in-this-environment')) return F.signInWithRedirect(auth, p);
      if (e && e.code!=='auth/popup-closed-by-user' && e.code!=='auth/cancelled-popup-request') showLogin('No se pudo entrar: '+(e.message||e.code));
    }
  };
}
function showDenied(){
  const g = gate(`<p>La cuenta <b>${esc(me && me.email)}</b> no tiene acceso al panel.</p><p>Pide al dueño de la tienda que agregue tu correo y vuelve a entrar.</p><button class="g-btn alt" type="button" id="gOut">Entrar con otra cuenta</button>`);
  g.querySelector('#gOut').onclick = salir;
}

// ---------- arranque ----------
gate('<p>Cargando…</p><div class="g-load"><i></i></div>');
const ready = (async () => {
  const mods = await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(m => import(CDN+m)));
  F = Object.assign({}, ...mods);
  const app = F.initializeApp(window.FIREBASE_CONFIG);
  auth = F.getAuth(app);
  try { fs = F.initializeFirestore(app, {ignoreUndefinedProperties:true, localCache: F.persistentLocalCache({tabManager: F.persistentMultipleTabManager()})}); }
  catch(_) { fs = F.initializeFirestore(app, {ignoreUndefinedProperties:true}); }
  me = await new Promise(res => F.onAuthStateChanged(auth, u => { if (u) res(u); else showLogin(); }));
  gate('<p>Comprobando acceso…</p><div class="g-load"><i></i></div>');
  try {
    const ref = F.doc(fs,'config','acceso');
    const s = await F.getDocFromServer(ref).catch(e => { if (e && e.code==='unavailable') return F.getDoc(ref); throw e; });
    if (s.exists()) acceso = s.data();
    else { acceso = {owner: me.email, emails: [me.email]}; await F.setDoc(ref, acceso); }   // solo el dueño puede leer un acceso vacío
  } catch(e){ showDenied(); throw e; }
  owner = acceso.owner === me.email;
  hideGate(); addAccountButton();
  return true;
})();
ready.catch(()=>{});

// ---------- adaptador de base de datos (misma forma que la de Claude) ----------
const wrapSnap = s => ({docs: s.docs.map(d => ({id:d.id, data:()=>d.data()}))});
function query(ref){
  return {
    where: (f,op,v) => query(F.query(ref, F.where(f,op,v))),
    orderBy: (f,dir) => query(F.query(ref, F.orderBy(f,dir))),
    limit: n => query(F.query(ref, F.limit(n))),
    get: async () => wrapSnap(await F.getDocs(ref)),
    onSnapshot: (fn, err) => F.onSnapshot(ref, s => fn(wrapSnap(s)), err),
  };
}
const db = {
  collection(name){
    const c = F.collection(fs, name);
    return Object.assign(query(c), {
      doc(id){
        const r = F.doc(fs, name, id);
        return {
          get: async () => { const s = await F.getDoc(r); return {exists: s.exists(), data: () => s.data()}; },
          set: d => F.setDoc(r, d),
          update: d => F.setDoc(r, d, {merge:true}),   // mezcla profunda, como la base de Claude
          delete: () => F.deleteDoc(r),
        };
      },
      add: async d => ({id: (await F.addDoc(c, d)).id}),
    });
  },
  // Guarda un documento con número correlativo sin saltos: contador y documento van en la misma transacción (necesita conexión)
  addSeq: (counter, col, make) => F.runTransaction(fs, async tx => {
    const r = F.doc(fs, 'contadores', counter), s = await tx.get(r);
    const n = ((s.exists() && s.data().n) || 0) + 1, d = F.doc(F.collection(fs, col));
    tx.set(r, {n}); tx.set(d, make(n));
    return {id: d.id, n};
  }),
};

// ---------- fotos tomadas en la herramienta: se guardan comprimidas en Firestore ----------
const FOTOS = {}, FOTOP = {};
const toDataUrl = b => new Promise((ok,ko) => { const r=new FileReader(); r.onload=()=>ok(r.result); r.onerror=ko; r.readAsDataURL(b); });
async function shrink(blob, max){
  const img = await createImageBitmap(blob);
  const s = Math.min(1, max/Math.max(img.width, img.height));
  const cv = document.createElement('canvas'); cv.width=Math.round(img.width*s); cv.height=Math.round(img.height*s);
  const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0,0,cv.width,cv.height); // PNG transparente: fondo blanco
  cx.drawImage(img,0,0,cv.width,cv.height);
  return new Promise(r => cv.toBlob(r, 'image/jpeg', .78));
}
const assets = {
  async upload(blob){
    let b = await shrink(blob, 900);
    if (b.size > 700000) b = await shrink(blob, 600);
    const url = await toDataUrl(b);
    const ref = await F.addDoc(F.collection(fs,'fotos'), {d: url.split(',')[1], t: new Date().toISOString(), por: me.uid});
    FOTOS[ref.id] = url;
    return {id: ref.id, url, sizeBytes: b.size, contentType: 'image/jpeg'};
  },
};
window.fotoPeek = id => FOTOS[id] || null;
window.fotoGet = id => {
  if (!FOTOP[id]) FOTOP[id] = ready.then(() => F.getDoc(F.doc(fs,'fotos',id))).then(s => { const d = s.exists() && s.data().d; return FOTOS[id] = d ? 'data:image/jpeg;base64,'+d : null; }).catch(() => null);
  return FOTOP[id];
};

const downloads = {
  async save({filename, data}){
    const blob = data instanceof Blob ? data : new Blob([data], {type:'text/csv;charset=utf-8'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
  },
};
const user = {
  id: async () => me.uid,
  me: async () => ({id: me.uid, name: me.displayName || me.email, email: me.email}),
  isOwner: () => owner,
  canEdit: () => owner,
  can: () => true,
};

window.claude = {use: name => ready.then(() => ({db, user, assets, downloads})[name] || null).catch(() => null)};

// Catálogo y compras a BRG viven en Firestore (no en archivos públicos, porque llevan costos)
window.loadData = async name => {
  await ready;
  if (name === 'brg'){ const s = await F.getDoc(F.doc(fs,'catalogo','_brg')); return s.exists() ? JSON.parse(s.data().json) : {}; }
  const snap = await F.getDocs(F.collection(fs,'catalogo'));
  const docs = {}; snap.docs.forEach(d => docs[d.id] = d.data());
  const meta = docs._meta;
  if (!meta){
    setTimeout(() => { const n=$('notice'); if (n){ n.hidden=false; n.textContent = 'Todavía no se ha cargado el catálogo.'; } }, 0);
    return {categorias:{}, productos:[]};
  }
  return {categorias: meta.categorias, productos: meta.orden.flatMap(p => (docs[p] && docs[p].p) || [])};
};

// ---------- cuenta, usuarios autorizados y respaldo ----------
// Todas las colecciones con datos propios (publico y pubfotos se rehacen solas desde el panel)
const RESPALDO = ['abonos','adjuntos','adjuntos_p','cajas','cambios','catalogo','clientes','compras','config','contadores','devoluciones','fichas','fotos','importaciones','inventarios','movimientos','notas','pagosprov','propuesta','proveedores','taxonomia','ventas'];
const DIAS_RESPALDO = 7;
let ultResp = null;   // fecha ISO del último respaldo (config/respaldo)
const diasSinResp = () => ultResp ? (Date.now() - new Date(ultResp)) / 864e5 : Infinity;
function addAccountButton(){
  const brand = document.querySelector('header.top'); if (!brand || $('acctBtn')) return;
  const b = document.createElement('button'); b.id='acctBtn'; b.className='acct'; b.type='button'; b.title='Cuenta y ajustes'; b.textContent='⚙';
  b.onclick = openPanel; brand.appendChild(b);
  if (owner) F.getDoc(F.doc(fs,'config','respaldo')).then(s => { ultResp = s.exists() ? s.data().at : null; marcarResp(); }).catch(()=>{});
}
function marcarResp(){
  const b = $('acctBtn'); if (!b) return;
  const tarde = owner && diasSinResp() > DIAS_RESPALDO;
  b.textContent = tarde ? '⚙ •' : '⚙'; b.style.color = tarde ? 'var(--accent)' : '';
  b.title = tarde ? 'Cuenta y ajustes · toca descargar un respaldo' : 'Cuenta y ajustes';
}
async function respaldar(progress){
  const out = {version: 2, creado: new Date().toISOString(), por: me.email, colecciones: {}};
  for (const [i, c] of RESPALDO.entries()){
    progress(`Leyendo ${c}… (${i+1} de ${RESPALDO.length})`);
    const snap = await F.getDocsFromServer(F.collection(fs, c));
    out.colecciones[c] = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
  }
  const at = out.creado;
  await downloads.save({filename:`respaldo_dc_racing_${at.slice(0,10)}.json`, data: new Blob([JSON.stringify(out)], {type:'application/json'})});
  await F.setDoc(F.doc(fs,'config','respaldo'), {at, por: me.email}).catch(()=>{});   // el archivo ya se bajó: si falla, solo no queda la fecha en la nube
  ultResp = at; marcarResp();
  return Object.values(out.colecciones).reduce((n, d) => n + Object.keys(d).length, 0);
}
// Al salir se borra la copia local de la base y lo guardado en este navegador, para que no quede en equipos compartidos
async function salir(){
  try { Object.keys(localStorage).filter(k => k.startsWith('dcr-')).forEach(k => localStorage.removeItem(k)); } catch(_){}
  await F.signOut(auth);
  try { await F.terminate(fs); await F.clearIndexedDbPersistence(fs); } catch(_){}
  location.reload();
}
function openPanel(){
  const bg = document.createElement('div'); bg.className='panel-bg';
  bg.innerHTML = `<div class="panel" role="dialog" aria-modal="true">
    <div style="display:flex;justify-content:space-between;align-items:center"><h3>Cuenta</h3><button class="x" type="button" data-x aria-label="Cerrar">×</button></div>
    <div><span class="hint">Entraste como</span><br><b>${esc(me.email)}</b>${owner?' · dueño':''}</div>
    ${owner ? `<div><h4>Personas con acceso</h4><div id="pEm"></div>
      <form class="search" id="pAdd" style="margin-top:8px"><input id="pMail" type="email" placeholder="correo@gmail.com" required><button class="btn" type="submit">Agregar</button></form></div>
      <div><h4>Respaldo</h4><p class="hint" style="margin:0 0 8px">Descarga una copia de toda la base (productos, ventas, compras, clientes, cajas, fotos y adjuntos). Guárdala fuera de esta computadora. <span id="pUlt"></span></p>
      <button class="btn" type="button" id="pResp">Descargar respaldo</button><p class="hint" id="pMsg"></p></div>` : ''}
    <div><button class="btn" type="button" id="pOut">Cerrar sesión</button></div></div>`;
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', e => { if (e.target===bg || e.target.closest('[data-x]')) close(); });
  bg.querySelector('#pOut').onclick = salir;
  if (!owner) return;
  const ref = F.doc(fs,'config','acceso');
  const draw = () => { bg.querySelector('#pEm').innerHTML = acceso.emails.map(m => `<div class="em"><span>${esc(m)}</span>${m===acceso.owner?'<span class="hint">dueño</span>':`<button class="btn sm" type="button" data-rm="${esc(m)}">Quitar</button>`}</div>`).join(''); };
  draw();
  bg.querySelector('#pEm').addEventListener('click', async e => {
    const m = e.target.dataset.rm; if (!m) return;
    acceso.emails = acceso.emails.filter(x => x!==m); await F.setDoc(ref, acceso); draw();
  });
  bg.querySelector('#pAdd').addEventListener('submit', async e => {
    e.preventDefault(); const m = bg.querySelector('#pMail').value.trim().toLowerCase(); if (!m || acceso.emails.includes(m)) return;
    acceso.emails = [...acceso.emails, m]; await F.setDoc(ref, acceso); bg.querySelector('#pMail').value=''; draw();
  });
  const ult = bg.querySelector('#pUlt');
  ult.textContent = ultResp ? `Último respaldo: ${new Date(ultResp).toLocaleDateString('es-EC')}${diasSinResp() > DIAS_RESPALDO ? ' (hace más de una semana)' : ''}.` : 'Todavía no has descargado ningún respaldo.';
  bg.querySelector('#pResp').onclick = async e => {
    const btn = e.currentTarget, msg = bg.querySelector('#pMsg'); btn.disabled = true;
    try { const n = await respaldar(t => msg.textContent = t); msg.textContent = `Listo: ${n} documentos en el archivo.`; ult.textContent = `Último respaldo: hoy.`; }
    catch(err){ msg.textContent = 'No se pudo hacer el respaldo: '+(err.message||err)+'. Revisa la conexión a internet.'; }
    btn.disabled = false;
  };
}
})();
