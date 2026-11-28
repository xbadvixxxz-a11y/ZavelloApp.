/* Zavello · app web (Supabase + site estático) */
(function () {
'use strict';

/* ===================== Configuração do plano ZavelloPro ===================== */
const PRO_PLAN = {
  nome: 'ZavelloPro', preco: 330, periodo: 'mês',
  beneficios: [
    { ic: 'pay',   t: 'Gateway com menos taxas', d: 'Taxas reduzidas nos pagamentos por Pix, cartão e boleto.' },
    { ic: 'box',   t: 'Estoque logístico',       d: 'Controle de estoque e apoio na logística de envio.' },
    { ic: 'chat',  t: 'Atendimentos práticos',   d: 'Ferramentas para responder seus clientes mais rápido.' },
    { ic: 'mega',  t: 'Anúncios impulsionados',  d: 'Seus produtos aparecem primeiro no Início e no Para Você.' },
    { ic: 'check', t: 'Verificação oficial',     d: 'Selo de loja verificada no perfil e nos produtos.' }
  ]
};
const CATS = ['Moda', 'Eletrônicos', 'Casa', 'Artesanato', 'Comida', 'Beleza', 'Esportes', 'Outros'];
const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const MAX_VIDEO_MB = 50;
const DAY = 864e5;

/* ===================== Utilidades ===================== */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = n => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const kfmt = n => n >= 1000 ? (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : String(n || 0);
const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 6e4); if (m < 1) return 'agora'; if (m < 60) return m + ' min'; const h = Math.round(m / 60); if (h < 24) return h + ' h'; const d = Math.round(h / 24); return d < 30 ? d + ' d' : new Date(t).toLocaleDateString('pt-BR'); };
const hhmm = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const initials = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const one = x => Array.isArray(x) ? (x[0] || null) : (x || null);
const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const parseMoney = v => parseFloat(String(v || '').replace(/\s|R\$/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24);

const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  play: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M10 8.5v7l6-3.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.1.7 3.5 2.8 3.5 5.7"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  send: '<path d="M4 12l16-8-6 16-2-7z"/>',
  cam: '<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  mega: '<path d="M3 10v4h3l7 4V6L6 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  dash: '<path d="M3 20h18"/><path d="M6 16v-5M11 16V6M16 16v-8"/>',
  bag: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  store: '<path d="M4 11v9h16v-9"/><path d="M3.5 10 5 4h14l1.5 6"/><path d="M3.5 10a2.8 2.8 0 0 0 5.6 0 2.9 2.9 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0"/><path d="M10 20v-5h4v5"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  pay: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  verified: '<path d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9L3.3 15.2l.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z" fill="currentColor" stroke="none"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" stroke="#050505"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C12.6 7.4 16.6 11.4 24 12 16.6 12.6 12.6 16.6 12 24 11.4 16.6 7.4 12.6 0 12 7.4 11.4 11.4 7.4 12 0Z"/></svg>';
const loader = () => '<div class="loading"><div class="spin" role="status" aria-label="Carregando"></div></div>';

function toast(t) {
  const r = $('toastRoot'); r.innerHTML = `<div class="toast" role="status">${esc(t)}</div>`;
  clearTimeout(toast.h); toast.h = setTimeout(() => (r.innerHTML = ''), 3200);
}
function friendlyError(e) {
  const m = (e && (e.message || e.error_description)) || String(e || '');
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/Email not confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar. Procure a mensagem do Zavello na sua caixa de entrada.';
  if (/User already registered/i.test(m)) return 'Já existe uma conta com esse e-mail. Use "Entrar".';
  if (/Password should be at least/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (/rate limit/i.test(m)) return 'Muitas tentativas seguidas. Espere um minuto e tente de novo.';
  if (/duplicate key.*handle/i.test(m) || /profiles_handle_key/.test(m)) return 'Esse nome de usuário já está em uso. Escolha outro.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
  if (/exceeded the maximum allowed size|Payload too large/i.test(m)) return 'Arquivo grande demais.';
  return 'Não foi possível concluir: ' + m;
}

/* ===================== Supabase ===================== */
const CFG = window.ZAVELLO_CONFIG || {};
if (!CFG.supabaseUrl || !CFG.supabaseAnonKey || !window.supabase) {
  $('main').innerHTML = `<div class="setup">
    <a class="brand" style="font-size:26px">Zavello</a>
    <h2 class="disp">Falta conectar o servidor</h2>
    <p class="muted">O site está publicado, mas ainda não sabe qual projeto do Supabase usar.</p>
    <ol>
      <li>No GitHub, abra o repositório e vá em <b>Settings → Secrets and variables → Actions → Variables</b>.</li>
      <li>Crie as variáveis <code>SUPABASE_URL</code> e <code>SUPABASE_ANON_KEY</code> com os valores do seu projeto (Supabase → Project Settings → API).</li>
      <li>Rode de novo o fluxo <b>Publicar site</b> em Actions.</li>
    </ol>
    <p class="dim small">Rodando no seu computador? Preencha <code>site/config.js</code>.</p></div>`;
  $('tabs').hidden = true;
  return;
}
const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

const PROFILE_COLS = 'id,name,handle,avatar_url,store:stores(owner_id),sub:subscriptions(status,current_period_end)';
function normProfile(p) {
  if (!p) return null;
  const sub = one(p.sub);
  return {
    ...p, isStore: !!one(p.store),
    isPro: !!(sub && sub.status === 'active' && (!sub.current_period_end || new Date(sub.current_period_end) > new Date()))
  };
}

/* ===================== Estado ===================== */
const S = {
  session: null, me: null, store: null, address: null, pro: false, proInterest: false,
  promos: [], promosAt: 0, unread: 0
};
const ui = {
  tab: 'inicio', cat: 'Todos', q: '', sheets: [], confirm: null, profTab: 'videos', storeTab: 'estoque',
  storeStep: 1, sdraft: { plano: 'gratis' }, draft: null, promoAll: true, vdraft: null, pdraft: null, fyStart: null
};
const uid = () => S.session && S.session.user.id;
const isPro = () => S.pro;

async function loadMe() {
  const u = S.session && S.session.user;
  if (!u) { Object.assign(S, { me: null, store: null, address: null, pro: false, proInterest: false, unread: 0 }); return; }
  const [p, st, ad, sub, pi] = await Promise.all([
    sb.from('profiles').select('*').eq('id', u.id).maybeSingle(),
    sb.from('stores').select('*').eq('owner_id', u.id).maybeSingle(),
    sb.from('store_addresses').select('*').eq('owner_id', u.id).maybeSingle(),
    sb.from('subscriptions').select('*').eq('user_id', u.id).maybeSingle(),
    sb.from('pro_interest').select('user_id').eq('user_id', u.id).maybeSingle()
  ]);
  S.me = p.data; S.store = st.data; S.address = ad.data; S.proInterest = !!pi.data;
  const s = sub.data; S.pro = !!(s && s.status === 'active' && (!s.current_period_end || new Date(s.current_period_end) > new Date()));
  await refreshUnread();
}
async function refreshUnread() {
  if (!uid()) { S.unread = 0; return; }
  const { data } = await sb.from('conversations').select('buyer_id,seller_id,last_message_at,buyer_read_at,seller_read_at').or(`buyer_id.eq.${uid()},seller_id.eq.${uid()}`);
  S.unread = (data || []).filter(c => new Date(c.last_message_at) > new Date(c.buyer_id === uid() ? c.buyer_read_at : c.seller_read_at)).length;
}
const meAsProfile = () => S.me ? { ...S.me, isStore: !!S.store, isPro: S.pro } : null;

/* Promoções ativas (cache curto) */
async function loadPromos(force) {
  if (!force && Date.now() - S.promosAt < 60e3) return;
  const t = todayISO();
  const { data } = await sb.from('promotions').select('*').eq('active', true).lte('starts_on', t).gte('ends_on', t).limit(1000);
  S.promos = data || []; S.promosAt = Date.now();
}
function priceOf(p) {
  let pct = 0;
  S.promos.forEach(pr => { if (pr.owner_id === p.owner_id && (pr.all_products || (pr.product_ids || []).includes(p.id))) pct = Math.max(pct, pr.pct); });
  return { final: Math.round(p.price * (100 - pct)) / 100, orig: Number(p.price), pct };
}
function promoStatus(pr) {
  const t = todayISO();
  if (!pr.active) return ['Pausada', 'estornado'];
  if (t < pr.starts_on) return ['Agendada', 'pendente'];
  if (t > pr.ends_on) return ['Encerrada', 'estornado'];
  return ['Ativa', 'aprovado'];
}

/* Upload de arquivos */
function compress(file, max = 1200) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        cv.toBlob(b => b ? res(b) : rej(new Error('imagem inválida')), 'image/jpeg', 0.82);
      };
      im.onerror = rej; im.src = r.result;
    };
    r.onerror = rej; r.readAsDataURL(file);
  });
}
async function upload(blob, folder, ext, type) {
  const path = `${uid()}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from('media').upload(path, blob, { contentType: type, upsert: false, cacheControl: '31536000' });
  if (error) throw error;
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/* ===================== Componentes ===================== */
function av(p, size = 'm') {
  if (!p) return '';
  const st = !!p.isStore, k = st ? 'Loja' : 'Cliente';
  return `<span class="avw ${size}"><span class="av ${size}">${p.avatar_url ? `<img src="${esc(p.avatar_url)}" alt="" loading="lazy">` : esc(initials(p.name))}</span><span class="kind ${st ? 'store' : 'buyer'}" title="${k}" role="img" aria-label="${k}">${ic(st ? 'store' : 'bag')}</span></span>`;
}
const vbadge = p => p && p.isPro ? `<span class="vb" title="Loja verificada" aria-label="Loja verificada">${ic('verified')}</span>` : '';
const kindPill = p => p.isStore ? `<span class="kind-pill store">${ic('store')} Loja</span>` : `<span class="kind-pill buyer">${ic('bag')} Cliente</span>`;
function ph(p, big) {
  const src = p && p.photos && p.photos[0];
  return `<div class="ph">${src ? `<img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy">` : `<span class="ph-t" style="${big ? 'font-size:18px' : ''}">${esc(p ? p.name : '')}</span>`}</div>`;
}
function priceHTML(p, big) {
  const x = priceOf(p);
  const cls = `price ${big ? 'bigprice' : ''}`;
  return x.pct ? `<span class="${cls}">${brl(x.final)}</span> <s class="old">${brl(x.orig)}</s>${big ? ` <span class="off">-${x.pct}%</span>` : ''}` : `<span class="${cls}">${brl(x.orig)}</span>`;
}
function card(p) {
  const owner = p._owner, x = priceOf(p);
  const left = p.stock <= 0 ? 'ESGOTADO' : owner && owner.isPro ? 'IMPULSIONADO' : '';
  return `<a class="card" href="#produto-${p.id}">
    <div style="position:relative">${ph(p)}${left ? `<span class="tag">${left}</span>` : ''}${x.pct ? `<span class="tag r">-${x.pct}%</span>` : ''}</div>
    <div class="meta"><span class="name">${esc(p.name)}</span><span class="pr">${priceHTML(p)}</span></div></a>`;
}
function attachOwners(products) {
  products.forEach(p => { const st = one(p.store); p._owner = st ? normProfile({ ...one(st.owner), store: [{ owner_id: st.owner_id }] }) : null; p._store = st; });
  return products;
}
const PRODUCT_SELECT = `*, store:stores(owner_id,name,city,uf,district, owner:profiles(${PROFILE_COLS}))`;
const sortPro = list => list.sort((a, b) => ((b._owner && b._owner.isPro) - (a._owner && a._owner.isPro)) || (new Date(b.created_at) - new Date(a.created_at)));

/* ===================== Vistas ===================== */
async function vHome() {
  await loadPromos();
  const logged = !!uid();
  return `<div class="wrap">
    <section class="hero">
      <span class="corner c1"></span><span class="corner c2"></span>
      <span class="orbit"></span><span class="orbit b"></span>
      <div class="stars"><span style="position:absolute;left:58%;top:16%">${STAR}</span><span style="position:absolute;left:88%;top:30%;transform:scale(.7)">${STAR}</span><span style="position:absolute;left:6%;bottom:16%;transform:scale(.8)">${STAR}</span></div>
      <div class="eyebrow">Zavello Marketplace<br>Est. 2026</div>
      <h1 class="disp">Sua loja.<br>Seu mundo.</h1>
      <p class="sub">Venda, mostre e converse num só lugar.</p>
      <div class="hero-ctas">
        <a class="btn pri" href="#produtos">Explorar produtos <span class="arr">→</span></a>
        <a class="btn" href="#loja">${S.store ? 'Minha loja' : 'Criar minha loja'} <span class="arr">→</span></a>
      </div>
      <div class="row" style="gap:14px;margin-top:auto"><span class="barcode" aria-hidden="true"></span><span class="eyebrow">Feito para quem vende</span></div>
      <div class="side eyebrow"><span>Uma nova vitrine.</span><span>Uma nova conversa.</span><span>Uma nova loja.</span></div>
    </section>
    <section class="trio">
      <a href="#loja"><span class="lbl">Lojas <span class="plus">+</span></span><p>Crie sua loja, controle o estoque, faça promoções e receba pedidos pelo chat.</p><span class="linkArr">${S.store ? 'Abrir minha loja' : 'Criar loja'}</span></a>
      <a href="#grupos"><span class="lbl">Comunidades <span class="plus">+</span></span><p>Grupos para reunir clientes, trocar dicas e divulgar seus produtos.</p><span class="linkArr">Ver grupos</span></a>
      <a href="#paravoce"><span class="lbl">Para você <span class="plus">+</span></span><p>Vídeos curtos dos produtos das lojas. Gostou? Fale direto com quem vende.</p><span class="linkArr">Assistir</span></a>
    </section>
    <section id="produtos" style="display:flex;flex-direction:column;gap:14px;scroll-margin-top:16px">
      <div class="row between"><span class="lbl">Últimos produtos <span class="plus">+</span></span><span class="dim small" id="count"></span></div>
      <label class="search" for="q">${ic('search')}<input id="q" type="search" placeholder="Buscar produtos" value="${esc(ui.q)}" autocomplete="off"></label>
      <div class="chips">${['Todos', ...CATS].map(c => `<button class="chip ${ui.cat === c ? 'on' : ''}" data-a="cat" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="grid" id="grid">${loader()}</div>
    </section>
    <footer class="foot">
      <div class="row" style="gap:14px">${ic('globe')}<span class="sub">Feito para<br>quem vende.</span></div>
      <span class="brand" style="justify-self:center">Zavello</span>
      <div class="sub">Venda<br>Conecte<br>Cresça</div>
    </footer>
    ${logged ? '' : '<div class="note" style="text-align:center">Entre ou crie sua conta para comprar, conversar com lojas e abrir a sua.</div>'}
  </div>`;
}
let gridToken = 0;
async function fillGrid() {
  const g = $('grid'); if (!g) return;
  const tk = ++gridToken;
  let q = sb.from('products').select(PRODUCT_SELECT).order('created_at', { ascending: false }).limit(60);
  if (ui.cat !== 'Todos') q = q.eq('category', ui.cat);
  const term = ui.q.trim().replace(/[%,()]/g, ' ');
  if (term) q = q.ilike('name', `%${term}%`);
  const { data, error } = await q;
  if (tk !== gridToken || !$('grid')) return;
  if (error) { g.innerHTML = `<div class="empty" style="grid-column:1/-1">${esc(friendlyError(error))}</div>`; return; }
  const list = sortPro(attachOwners(data || []));
  $('count').textContent = list.length + (list.length === 1 ? ' produto' : ' produtos');
  g.innerHTML = list.length ? list.map(card).join('') : `<div class="empty" style="grid-column:1/-1"><span>${term || ui.cat !== 'Todos' ? 'Nenhum produto encontrado. Tente outra busca ou categoria.' : 'Ainda não há produtos. Seja a primeira loja a publicar.'}</span>${term || ui.cat !== 'Todos' ? '' : '<a class="btn pri sm" href="#loja">Criar minha loja</a>'}</div>`;
}

/* ----- Para você ----- */
let io;
async function vForYou() {
  await loadPromos();
  const { data, error } = await sb.from('videos').select(`*, owner:profiles(${PROFILE_COLS}), product:products(id,name,price,photos,owner_id,stock)`).order('created_at', { ascending: false }).limit(60);
  if (error) return `<div class="fy-empty">${esc(friendlyError(error))}</div>`;
  let vids = (data || []).map(v => ({ ...v, owner: normProfile(one(v.owner)), product: one(v.product) }));
  if (!vids.length) return `<div class="fy-empty">${ic('play')}<h2 class="disp">Nenhum vídeo ainda</h2><p>Os vídeos dos produtos aparecem aqui. Lojas postam vídeos pelo próprio perfil.</p><a class="btn" href="#loja">Abrir minha loja <span class="arr">→</span></a></div>`;
  const score = v => v.likes_count / (1 + (Date.now() - new Date(v.created_at)) / 36e5);
  vids.sort((a, b) => ((b.owner && b.owner.isPro) - (a.owner && a.owner.isPro)) || score(b) - score(a));
  if (ui.fyStart) { const i = vids.findIndex(v => v.id === ui.fyStart); if (i > 0) vids.unshift(...vids.splice(i, 1)); ui.fyStart = null; }
  let liked = new Set();
  if (uid()) { const r = await sb.from('video_likes').select('video_id').eq('user_id', uid()).in('video_id', vids.map(v => v.id)); liked = new Set((r.data || []).map(x => x.video_id)); }
  return `<div class="fy" id="fy">${vids.map(v => fyItem(v, liked.has(v.id))).join('')}</div>`;
}
function fyItem(v, liked) {
  const u = v.owner || { name: 'Perfil', handle: '' }, p = v.product;
  const bg = v.video_url ? `<video src="${esc(v.video_url)}" loop muted playsinline preload="metadata"></video>`
    : p && p.photos && p.photos[0] ? `<img class="fy-photo" src="${esc(p.photos[0])}" alt="">`
    : `<div class="fy-bg"><div class="big">${esc(p ? p.name : v.caption)}</div></div>`;
  return `<section class="fy-item" data-vid="${v.id}">${bg}<div class="fy-shade"></div>
    <div class="fy-label">Para você</div>
    <div class="fy-side">
      <a href="#perfil-${esc(u.handle)}" aria-label="Perfil de ${esc(u.name)}">${av(u, 'm')}</a>
      <button class="${liked ? 'liked' : ''}" data-a="like" data-id="${v.id}" aria-label="Curtir">${ic('heart')}<span data-n="${v.likes_count}">${kfmt(v.likes_count)}</span></button>
      <button data-a="share" data-link="${p ? 'produto-' + p.id : 'paravoce'}" aria-label="Compartilhar">${ic('share')}<span>Enviar</span></button>
      ${u.id !== uid() ? `<button data-a="dm" data-u="${u.id}" data-p="${p ? p.id : ''}" aria-label="Mensagem">${ic('msg')}<span>Chat</span></button>` : ''}
    </div>
    <div class="fy-info">
      <a href="#perfil-${esc(u.handle)}" style="font-weight:500">@${esc(u.handle)}${vbadge(u)} <span class="muted" style="font-weight:400">· ${ago(v.created_at)}</span></a>
      ${v.caption ? `<p>${esc(v.caption)}</p>` : ''}
      ${p ? `<a class="fy-prod" href="#produto-${p.id}"><div class="t"><div><b>${brl(priceOf(p).final)}</b>${priceOf(p).pct ? ` <s style="opacity:.6">${brl(p.price)}</s>` : ''}</div><div>${esc(p.name)}</div></div><span class="go">Ver produto</span></a>` : ''}
    </div></section>`;
}
function watchVideos() {
  const root = $('fy'); if (io) io.disconnect(); if (!root || !('IntersectionObserver' in window)) return;
  io = new IntersectionObserver(es => es.forEach(e => { const v = e.target.querySelector('video'); if (!v) return; if (e.isIntersecting && e.intersectionRatio > 0.6) v.play().catch(() => {}); else v.pause(); }), { root, threshold: [0, 0.6, 1] });
  root.querySelectorAll('.fy-item').forEach(el => io.observe(el));
}

/* ----- Grupos ----- */
async function vGroups() {
  const [{ data, error }, mine] = await Promise.all([
    sb.from('groups').select('*, group_members(count)').order('created_at', { ascending: false }).limit(100),
    uid() ? sb.from('group_members').select('group_id').eq('user_id', uid()) : Promise.resolve({ data: [] })
  ]);
  if (error) return `<div class="wrap"><div class="empty">${esc(friendlyError(error))}</div></div>`;
  const joined = new Set((mine.data || []).map(x => x.group_id));
  const gs = (data || []).map(g => ({ ...g, members: (one(g.group_members) || { count: 0 }).count }));
  const li = g => `<a class="li" href="#grupo-${g.id}"><span class="gicon">${esc(initials(g.name))}</span><span class="tx"><div class="t1">${esc(g.name)}</div><div class="t2">${esc(g.description || 'Comunidade Zavello')}</div></span><span class="end num">${kfmt(g.members)}<br>membros</span></a>`;
  const a = gs.filter(g => joined.has(g.id)), b = gs.filter(g => !joined.has(g.id));
  return `<div class="wrap">
    <div class="row between wrapf"><div><div class="eyebrow">Comunidades</div><h2 class="disp" style="margin-top:6px">Grupos</h2></div><button class="btn sm" data-a="newGroup">${ic('plus')} Criar grupo</button></div>
    <span class="lbl">Seus grupos <span class="plus">+</span></span>
    ${a.length ? `<div class="list">${a.map(li).join('')}</div>` : `<div class="empty">${uid() ? 'Você ainda não participa de nenhum grupo.' : 'Entre na sua conta para participar de grupos.'}</div>`}
    <span class="lbl">Descobrir <span class="plus">+</span></span>
    ${b.length ? `<div class="list">${b.map(li).join('')}</div>` : '<div class="empty">Nenhum outro grupo por enquanto. Crie o primeiro.</div>'}
  </div>`;
}

/* ----- Chat ----- */
const CONV_SELECT = `*, buyer:profiles!conversations_buyer_id_fkey(${PROFILE_COLS}), seller:profiles!conversations_seller_id_fkey(${PROFILE_COLS}), product:products(id,name,price,photos,owner_id)`;
async function vChat() {
  if (!uid()) return needLogin('Entre para ver suas mensagens com lojas e clientes.');
  const { data, error } = await sb.from('conversations').select(CONV_SELECT).or(`buyer_id.eq.${uid()},seller_id.eq.${uid()}`).order('last_message_at', { ascending: false }).limit(100);
  if (error) return `<div class="wrap"><div class="empty">${esc(friendlyError(error))}</div></div>`;
  const list = data || [];
  const ids = list.map(c => c.id);
  const lastBy = {};
  if (ids.length) {
    const r = await sb.from('messages').select('conversation_id,body,sender_id,created_at').in('conversation_id', ids).order('created_at', { ascending: false }).limit(400);
    (r.data || []).forEach(m => { if (!lastBy[m.conversation_id]) lastBy[m.conversation_id] = m; });
  }
  return `<div class="wrap">
    <div><div class="eyebrow">Mensagens privadas</div><h2 class="disp" style="margin-top:6px">Conversas</h2></div>
    ${list.length ? `<div class="list">${list.map(c => {
      const iAmBuyer = c.buyer_id === uid(), other = normProfile(one(iAmBuyer ? c.seller : c.buyer)), p = one(c.product), m = lastBy[c.id];
      const unread = new Date(c.last_message_at) > new Date(iAmBuyer ? c.buyer_read_at : c.seller_read_at);
      return `<button class="li" data-a="thread" data-id="${c.id}">${av(other)}<span class="tx"><div class="t1">${esc(other ? other.name : 'Perfil')}${vbadge(other)}</div><div class="t2">${p ? esc(p.name) + ' · ' : ''}${m ? (m.sender_id === uid() ? 'Você: ' : '') + esc(m.body) : 'Conversa iniciada'}</div></span><span class="end">${ago(c.last_message_at)}${unread ? '<span class="dot">•</span>' : ''}</span></button>`;
    }).join('')}</div>` : '<div class="empty">Quando você falar com uma loja ou um cliente falar com você, a conversa aparece aqui.</div>'}
  </div>`;
}

/* ----- Perfil ----- */
async function profileBody(handle) {
  let prof;
  if (handle === undefined) { if (!uid()) return needLogin('Entre para ver e editar seu perfil.'); prof = meAsProfile(); }
  else {
    const { data } = await sb.from('profiles').select(`*, store:stores(*), sub:subscriptions(status,current_period_end)`).eq('handle', handle).maybeSingle();
    if (!data) return `<div class="wrap"><div class="empty">Perfil não encontrado.</div></div>`;
    prof = normProfile(data); prof._store = one(data.store);
  }
  if (!prof) return loader();
  const isMe = prof.id === uid();
  const store = isMe ? S.store : prof._store;
  await loadPromos();
  const [prods, vids, fol, iFollow] = await Promise.all([
    sb.from('products').select(PRODUCT_SELECT).eq('owner_id', prof.id).order('created_at', { ascending: false }).limit(60),
    sb.from('videos').select('*, product:products(id,name,photos)').eq('owner_id', prof.id).order('created_at', { ascending: false }).limit(60),
    sb.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', prof.id),
    uid() && !isMe ? sb.from('follows').select('follower_id').eq('follower_id', uid()).eq('following_id', prof.id).maybeSingle() : Promise.resolve({ data: null })
  ]);
  const plist = attachOwners(prods.data || []), vlist = vids.data || [], following = !!iFollow.data, tab = ui.profTab;
  const loc = store ? `${store.district ? store.district + ', ' : ''}${store.city}${store.uf ? ' - ' + store.uf : ''}` : (prof.city || '');
  return `<div class="wrap">
    ${prof.cover_url ? `<div class="cover"><img src="${esc(prof.cover_url)}" alt=""></div>` : ''}
    <div class="prof ${prof.cover_url ? 'oncover' : ''}">${av(prof, 'l')}<h1>${esc(store ? store.name : prof.name)}${vbadge(prof)}</h1>${kindPill(prof)}
      <div class="muted small">@${esc(prof.handle)}${loc ? ' · ' + esc(loc) : ''}</div>
      ${prof.bio || (store && store.description) ? `<p class="small" style="margin:0;max-width:44ch">${esc(prof.bio || store.description)}</p>` : ''}
      ${isMe && !store ? `<a class="btn sm" href="#loja">${ic('store')} Transformar em loja</a>` : ''}</div>
    <div class="stats"><div><b>${plist.length}</b>produtos</div><div><b>${vlist.length}</b>vídeos</div><div><b>${kfmt((fol.count || 0))}</b>seguidores</div></div>
    ${isMe && store ? await walletCard() : ''}
    ${isMe && store ? proCard() : ''}
    ${isMe ? `<div class="actions">${store ? `<button class="btn pri" data-a="postVideo">${ic('video')} Postar vídeo</button>` : `<a class="btn pri" href="#loja">${ic('store')} Criar loja</a>`}<button class="btn" data-a="editProfile">${ic('edit')} Editar perfil</button></div>`
      : `<div class="actions"><button class="btn ${following ? '' : 'pri'}" data-a="follow" data-id="${prof.id}" data-on="${following ? 1 : 0}">${following ? 'Seguindo' : 'Seguir'}</button><button class="btn" data-a="dm" data-u="${prof.id}" data-p="">${ic('msg')} Mensagem</button></div>`}
    ${store || vlist.length ? `<div class="seg"><button class="${tab === 'videos' ? 'on' : ''}" data-a="ptab" data-t="videos">Vídeos</button><button class="${tab === 'produtos' ? 'on' : ''}" data-a="ptab" data-t="produtos">Produtos</button></div>
    ${tab === 'videos'
      ? (vlist.length ? `<div class="vgrid">${vlist.map(v => { const p = one(v.product); return `<button class="vtile" data-a="openVideo" data-id="${v.id}">${v.video_url ? `<video src="${esc(v.video_url)}" muted playsinline preload="metadata"></video>` : p && p.photos && p.photos[0] ? `<img src="${esc(p.photos[0])}" alt="">` : `<div class="fy-bg"><div class="big">${esc(p ? p.name : v.caption)}</div></div>`}<span class="cnt">${ic('heart')}${kfmt(v.likes_count)}</span></button>`; }).join('')}</div>`
        : `<div class="empty">${isMe ? 'Poste um vídeo mostrando seus produtos. Ele aparece no Para Você.' : 'Nenhum vídeo ainda.'}</div>`)
      : (plist.length ? `<div class="grid">${plist.map(card).join('')}</div>` : `<div class="empty">${isMe ? 'Nenhum produto ainda. Adicione em Minha loja.' : 'Nenhum produto à venda.'}</div>`)}` : ''}
    ${isMe ? `<button class="btn sm" style="align-self:center" data-a="logout">${ic('logout')} Sair da conta</button>` : ''}
  </div>`;
}

async function walletCard() {
  const { data } = await sb.from('payments').select('amount,fee,status').eq('seller_id', uid());
  const ps = data || [];
  const saldo = ps.filter(t => t.status === 'aprovado').reduce((a, t) => a + Number(t.amount) - Number(t.fee), 0);
  const rec = ps.filter(t => t.status === 'pendente').reduce((a, t) => a + Number(t.amount), 0);
  const on = ps.length > 0;
  return `<button class="wallet" data-a="painel">
    <span class="w-top"><span class="lbl">${ic('dash')} Painel de vendas</span><span class="status ${on ? 'on' : ''}"><i></i>${on ? 'Gateway conectado' : 'Aguardando gateway'}</span></span>
    <span class="w-mid"><span class="eyebrow">Saldo disponível</span><br><b>${brl(saldo)}</b></span>
    <span class="w-bot"><span>A receber <b>${brl(rec)}</b></span><span class="linkArr">Abrir painel</span></span></button>`;
}
function proCard() {
  const P = PRO_PLAN;
  if (S.pro) return `<button class="pro-card" data-a="pro"><span class="pro-mark">PRO</span><span class="tx" style="flex:1;min-width:0"><b>${P.nome} ativo</b><div class="muted small">Selo de verificação e impulsionamento ligados</div></span><span class="linkArr">Ver</span></button>`;
  return `<button class="pro-card" data-a="pro"><span class="pro-mark">PRO</span><span class="tx" style="flex:1;min-width:0"><b>Assine o ${P.nome}</b><div class="muted small">Menos taxas, produtos impulsionados e selo de verificação</div></span><span class="pro-go">${brl(P.preco)}<small>/${P.periodo}</small></span></button>`;
}

function needLogin(msg) {
  return `<div class="wrap"><div class="empty"><span>${esc(msg)}</span><button class="btn pri sm" data-a="login">Entrar ou criar conta</button></div></div>`;
}

/* ----- Minha loja ----- */
function storeFields(d) {
  return `<div class="fld"><label for="stNome">Nome da loja</label><input id="stNome" maxlength="60" placeholder="Ex.: Ateliê da Ana" value="${esc(d.name || '')}"></div>
    <div class="fld"><label for="stCat">Segmento principal</label><select id="stCat">${CATS.map(c => `<option ${d.segment === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
    <div class="fld"><label for="stDesc">Sobre a loja</label><textarea id="stDesc" rows="3" maxlength="300" placeholder="O que você vende e como atende">${esc(d.description || '')}</textarea></div>
    <div class="fld"><label for="stTel">Telefone / WhatsApp</label><input id="stTel" inputmode="tel" maxlength="20" placeholder="(00) 00000-0000" value="${esc(d.phone || '')}"></div>`;
}
function addrFields(d) {
  return `<div class="two"><div class="fld"><label for="stCep">CEP</label><input id="stCep" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${esc(d.cep || '')}"></div>
      <div class="fld"><label for="stUf">Estado</label><select id="stUf"><option value="">UF</option>${UFS.map(u => `<option ${d.uf === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div></div>
    <div class="fld"><label for="stRua">Rua / avenida</label><input id="stRua" maxlength="120" value="${esc(d.street || '')}"></div>
    <div class="two"><div class="fld"><label for="stNum">Número</label><input id="stNum" maxlength="12" value="${esc(d.number || '')}"></div>
      <div class="fld"><label for="stComp">Complemento</label><input id="stComp" maxlength="60" placeholder="Opcional" value="${esc(d.complement || '')}"></div></div>
    <div class="two"><div class="fld"><label for="stBairro">Bairro</label><input id="stBairro" maxlength="60" value="${esc(d.district || '')}"></div>
      <div class="fld"><label for="stCidade">Cidade</label><input id="stCidade" maxlength="60" value="${esc(d.city || '')}"></div></div>
    <p class="dim small" style="margin:0">Clientes veem só o bairro e a cidade. O endereço completo fica visível apenas para você.</p>`;
}
function grabStore() {
  const d = ui.sdraft, g = (id, k) => { const e = $(id); if (e) d[k] = e.value.trim(); };
  g('stNome', 'name'); g('stCat', 'segment'); g('stDesc', 'description'); g('stTel', 'phone'); g('stCep', 'cep'); g('stUf', 'uf');
  g('stRua', 'street'); g('stNum', 'number'); g('stComp', 'complement'); g('stBairro', 'district'); g('stCidade', 'city');
}
function checkStore(d, step) {
  if (step === 1 && (!d.name || d.name.length < 3)) return ['stNome', 'Dê um nome à loja (mínimo 3 letras).'];
  if (step === 2) {
    if (String(d.cep || '').replace(/\D/g, '').length !== 8) return ['stCep', 'Informe o CEP com 8 números.'];
    if (!d.uf) return ['stUf', 'Escolha o estado.'];
    if (!d.street) return ['stRua', 'Informe a rua.'];
    if (!d.number) return ['stNum', 'Informe o número (ou "s/n").'];
    if (!d.district) return ['stBairro', 'Informe o bairro.'];
    if (!d.city) return ['stCidade', 'Informe a cidade.'];
  }
  return null;
}
function planOptions(sel) {
  const P = PRO_PLAN;
  return `<div class="plans">
    <button type="button" class="plan ${sel !== 'pro' ? 'on' : ''}" data-a="pickPlan" data-p="gratis"><span class="radio"></span><span class="tx"><b>Grátis</b><div>Vitrine, estoque, promoções, vídeos e chat. Taxas padrão do gateway.</div></span><span class="pp">R$ 0</span></button>
    <button type="button" class="plan ${sel === 'pro' ? 'on' : ''}" data-a="pickPlan" data-p="pro"><span class="radio"></span><span class="tx"><b>${esc(P.nome)}</b>
      <ul>${P.beneficios.map(b => `<li>${ic('check')}${esc(b.t)}</li>`).join('')}</ul></span><span class="pp">${brl(P.preco)}<small>/${P.periodo}</small></span></button>
  </div>`;
}
async function vStore() {
  if (!uid()) return needLogin('Entre na sua conta para criar e gerenciar sua loja.');
  if (!S.store) {
    const d = ui.sdraft, st = ui.storeStep, steps = ['Dados', 'Endereço', 'Plano'];
    return `<div class="wrap" style="max-width:640px">
      <div><div class="eyebrow">Sua loja no Zavello</div><h2 class="disp" style="margin-top:8px">Adicione sua loja</h2>
        <p class="muted small" style="margin:8px 0 0">Com a loja criada você controla estoque, cria promoções e vende pelo app.</p></div>
      <ol class="steps">${steps.map((t, i) => `<li class="${i + 1 < st ? 'done' : i + 1 === st ? 'on' : ''}"><span>${i + 1 < st ? ic('check') : i + 1}</span>${t}</li>`).join('')}</ol>
      <form class="f" id="storeForm" novalidate>
        ${st === 1 ? storeFields(d) : st === 2 ? addrFields(d) : planOptions(d.plano) + (d.plano === 'pro' ? `<div class="note">O pagamento da assinatura abre em breve. Sua loja começa no plano Grátis e avisamos você quando der para assinar o ${esc(PRO_PLAN.nome)}.</div>` : '')}
        <div class="err" id="stErr" hidden></div>
        <div class="${st > 1 ? 'actions' : ''}">${st > 1 ? '<button type="button" class="btn" data-a="stBack">Voltar</button>' : ''}<button class="btn pri ${st > 1 ? '' : 'wide'}" type="submit">${st < 3 ? 'Continuar' : 'Criar loja'}</button></div>
      </form></div>`;
  }
  await loadPromos(true);
  const L = S.store;
  const [{ data: prods }, { data: promos }] = await Promise.all([
    sb.from('products').select('*').eq('owner_id', uid()).order('created_at', { ascending: false }),
    sb.from('promotions').select('*').eq('owner_id', uid()).order('created_at', { ascending: false })
  ]);
  const mine = prods || [], plist = promos || [];
  const units = mine.reduce((a, p) => a + Math.max(0, p.stock), 0), low = mine.filter(p => p.stock <= 3).length;
  const activeN = plist.filter(pr => promoStatus(pr)[0] === 'Ativa').length, tab = ui.storeTab;
  return `<div class="wrap" style="max-width:820px">
    <section class="store-head">${av(meAsProfile(), 'm')}<div style="flex:1;min-width:0"><div style="font-family:var(--f-disp);letter-spacing:.08em;text-transform:uppercase;font-size:14px">${esc(L.name)}${vbadge(meAsProfile())}</div><div class="loc">${ic('pin')} ${esc(L.district)}, ${esc(L.city)} - ${esc(L.uf)}</div></div>
      <span class="plan-chip ${S.pro ? 'pro' : ''}">${S.pro ? esc(PRO_PLAN.nome) : 'Grátis'}</span></section>
    <div class="kpis three"><div class="kpi"><span>Produtos</span><b>${mine.length}</b></div><div class="kpi"><span>Unidades</span><b>${units}</b></div><div class="kpi"><span>Promoções ativas</span><b>${activeN}</b></div></div>
    <div class="seg three"><button class="${tab === 'estoque' ? 'on' : ''}" data-a="stTab" data-t="estoque">Estoque</button><button class="${tab === 'promos' ? 'on' : ''}" data-a="stTab" data-t="promos">Promoções</button><button class="${tab === 'dados' ? 'on' : ''}" data-a="stTab" data-t="dados">Loja</button></div>
    ${tab === 'estoque' ? `
      <button class="btn pri wide" data-a="newProduct">${ic('plus')} Adicionar produto</button>
      ${low && mine.length ? `<div class="note">${low} produto${low > 1 ? 's' : ''} com estoque baixo ou esgotado.</div>` : ''}
      ${mine.length ? `<div class="list">${mine.map(p => { const lv = p.stock <= 0 ? ['Esgotado', 'recusado'] : p.stock <= 3 ? ['Baixo', 'pendente'] : ['Em estoque', 'aprovado']; const x = priceOf(p); return `<div class="li stock">
        <a class="sthumb" href="#produto-${p.id}" aria-label="Abrir ${esc(p.name)}">${ph(p)}</a>
        <button class="tx" data-a="editProduct" data-id="${p.id}" style="text-align:left"><div class="t1">${esc(p.name)}</div><div class="t2">${p.sku ? esc(p.sku) + ' · ' : ''}${brl(x.final)}${x.pct ? ' (-' + x.pct + '%)' : ''}</div><span class="st-pill st-${lv[1]}">${lv[0]}</span></button>
        <span class="qty"><button data-a="qty" data-id="${p.id}" data-v="${p.stock}" data-d="-1" aria-label="Diminuir estoque">${ic('minus')}</button><b>${p.stock}</b><button data-a="qty" data-id="${p.id}" data-v="${p.stock}" data-d="1" aria-label="Aumentar estoque">${ic('plus')}</button></span></div>`; }).join('')}</div>`
        : '<div class="empty">Seu estoque está vazio. Adicione o primeiro produto da loja.</div>'}`
    : tab === 'promos' ? `
      <button class="btn pri wide" data-a="newPromo" ${mine.length ? '' : 'disabled'}>${ic('tag')} Nova promoção</button>
      ${!mine.length ? '<div class="note">Adicione produtos ao estoque para criar promoções.</div>' : ''}
      ${plist.length ? `<div class="list">${plist.map(pr => { const [lb, cl] = promoStatus(pr); const n = pr.all_products ? 'Todos os produtos' : pr.product_ids.length + (pr.product_ids.length === 1 ? ' produto' : ' produtos'); const f = s => s.split('-').reverse().slice(0, 2).join('/'); return `<div class="li"><span class="pct">-${pr.pct}%</span><span class="tx"><div class="t1">${esc(pr.name)}</div><div class="t2">${n} · ${f(pr.starts_on)} a ${f(pr.ends_on)}</div></span>
        <span class="end"><span class="st-pill st-${cl}">${lb}</span><span class="row" style="gap:6px"><button class="btn sm" data-a="promoToggle" data-id="${pr.id}" data-on="${pr.active ? 1 : 0}">${pr.active ? 'Pausar' : 'Retomar'}</button><button class="icon-btn" data-a="promoDel" data-id="${pr.id}" aria-label="Excluir promoção">${ic('trash')}</button></span></span></div>`; }).join('')}</div>`
        : mine.length ? '<div class="empty">Nenhuma promoção criada. Dê desconto em um ou em todos os produtos por um período.</div>' : ''}`
    : `<form class="f" id="storeEdit" novalidate>
        <span class="lbl">Dados da loja <span class="plus">+</span></span>${storeFields(ui.sdraft)}
        <span class="lbl" style="margin-top:6px">Endereço <span class="plus">+</span></span>${addrFields(ui.sdraft)}
        <div class="err" id="stErr" hidden></div>
        <button class="btn pri wide" type="submit">Salvar alterações</button></form>
      <span class="lbl">Plano de assinatura <span class="plus">+</span></span>${proCard()}`}
  </div>`;
}

/* ===================== Painéis (sheets) ===================== */
function head(title, sub = '') {
  return `<div class="sh-head"><button class="icon-btn" data-a="back" aria-label="Voltar">${ic('back')}</button><div class="ttl">${title}${sub ? `<small>${sub}</small>` : ''}</div></div>`;
}
async function sheetHTML(s) {
  switch (s.type) {
    case 'auth': return authSheet(s);
    case 'product': return productSheet(s.id);
    case 'user': return head('Perfil') + `<div class="sh-body">${await profileBody(s.handle)}</div>`;
    case 'group': return groupSheet(s);
    case 'thread': return threadSheet(s.id);
    case 'promote': return promoteSheet(s.id);
    case 'postVideo': return postVideoSheet();
    case 'editProfile': return editProfileSheet();
    case 'newGroup': return head('Criar grupo') + `<div class="sh-body"><div class="sh-pad"><form class="f" id="groupForm">
      <div class="fld"><label for="gName">Nome do grupo</label><input id="gName" maxlength="50" placeholder="Ex.: Desapega Zona Norte"></div>
      <div class="fld"><label for="gDesc">Sobre o grupo</label><textarea id="gDesc" rows="3" maxlength="200" placeholder="Para que serve o grupo e quais as regras"></textarea></div>
      <div class="err" id="gErr" hidden></div><button class="btn pri wide" type="submit">Criar grupo</button></form></div></div>`;
    case 'productForm': return productForm();
    case 'promoForm': return promoForm();
    case 'pro': return proSheet();
    case 'painel': return head('Painel de vendas', 'Gateway de pagamento') + `<div class="sh-body"><div class="sh-pad">${await vDash()}</div></div>`;
  }
  return head('');
}

function authSheet(s) {
  const mode = s.mode || 'login';
  if (mode === 'recover') return head('Nova senha') + `<div class="sh-body"><div class="sh-pad"><form class="f" id="newPassForm">
      <p class="muted small" style="margin:0">Digite a nova senha da sua conta.</p>
      <div class="fld"><label for="np">Nova senha</label><input id="np" type="password" minlength="6" autocomplete="new-password"></div>
      <div class="err" id="aErr" hidden></div><button class="btn pri wide" type="submit">Salvar senha</button></form></div></div>`;
  return head(mode === 'signup' ? 'Criar conta' : mode === 'forgot' ? 'Recuperar senha' : 'Entrar') + `<div class="sh-body"><div class="sh-pad">
    <div class="auth-hero"><span class="brand" style="font-size:24px">Zavello</span><p class="sub">${mode === 'signup' ? 'Crie sua conta em segundos' : mode === 'forgot' ? 'Enviaremos um link para o seu e-mail' : 'Bem-vindo de volta'}</p></div>
    ${mode !== 'forgot' ? `<div class="seg"><button class="${mode === 'login' ? 'on' : ''}" data-a="authMode" data-m="login">Entrar</button><button class="${mode === 'signup' ? 'on' : ''}" data-a="authMode" data-m="signup">Criar conta</button></div>` : ''}
    <form class="f" id="authForm" data-mode="${mode}" novalidate>
      ${mode === 'signup' ? '<div class="fld"><label for="aName">Seu nome</label><input id="aName" maxlength="60" autocomplete="name"></div>' : ''}
      <div class="fld"><label for="aEmail">E-mail</label><input id="aEmail" type="email" autocomplete="email" inputmode="email"></div>
      ${mode !== 'forgot' ? `<div class="fld"><label for="aPass">Senha</label><input id="aPass" type="password" minlength="6" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}"></div>` : ''}
      <div class="err" id="aErr" hidden></div>
      <button class="btn pri wide" type="submit">${mode === 'signup' ? 'Criar conta' : mode === 'forgot' ? 'Enviar link' : 'Entrar'}</button>
      ${mode === 'login' ? '<button type="button" class="linkArr" style="align-self:center" data-a="authMode" data-m="forgot">Esqueci minha senha</button>' : ''}
      ${mode === 'forgot' ? '<button type="button" class="linkArr" style="align-self:center" data-a="authMode" data-m="login">Voltar para entrar</button>' : ''}
      ${mode === 'signup' ? '<p class="dim small" style="margin:0;text-align:center">Ao criar a conta você concorda com os termos de uso do Zavello.</p>' : ''}
    </form></div></div>`;
}

async function productSheet(id) {
  await loadPromos();
  const { data: p } = await sb.from('products').select(PRODUCT_SELECT).eq('id', id).maybeSingle();
  if (!p) return head('Produto') + '<div class="sh-body"><div class="sh-pad"><div class="empty">Este produto não está mais disponível.</div></div></div>';
  attachOwners([p]);
  const u = p._owner, st = p._store, mine = p.owner_id === uid();
  const pics = p.photos.length ? p.photos.map(src => `<div class="ph"><img src="${esc(src)}" alt="${esc(p.name)}"></div>`).join('') : ph(p, true);
  return head(esc(p.name), esc(p.category)) + `<div class="sh-body"><div class="gallery">${pics}</div>
    <div class="sh-pad pd">
      ${p.photos.length > 1 ? `<div class="dim small">${p.photos.length} fotos · deslize para ver</div>` : ''}
      <div>${priceHTML(p, true)}</div>
      <h1>${esc(p.name)}</h1>
      <div class="pills"><span class="pill">${esc(p.condition)}</span><span class="pill">${esc(p.category)}</span>${st && st.city ? `<span class="pill">${esc(st.city)} - ${esc(st.uf)}</span>` : ''}<span class="pill ${p.stock > 0 ? '' : 'bad'}">${p.stock > 0 ? p.stock + (p.stock === 1 ? ' disponível' : ' disponíveis') : 'Esgotado'}</span><span class="pill">há ${ago(p.created_at)}</span></div>
      ${p.description ? `<p class="desc">${esc(p.description)}</p>` : ''}
      ${u ? `<a class="seller" href="#perfil-${esc(u.handle)}">${av(u)}<span style="flex:1;min-width:0"><b>${esc(st ? st.name : u.name)}</b>${vbadge(u)}<div class="muted small">@${esc(u.handle)}</div></span></a>` : ''}
      ${mine ? `<div class="actions"><button class="btn" data-a="editProduct" data-id="${p.id}">${ic('edit')} Editar</button><button class="btn" data-a="promote" data-id="${p.id}">${ic('mega')} Divulgar</button></div>`
        : `<button class="btn pri wide" data-a="dm" data-u="${p.owner_id}" data-p="${p.id}">${ic('msg')} Falar com a loja</button>
           <div class="actions"><button class="btn" data-a="share" data-link="produto-${p.id}">${ic('share')} Copiar link</button><button class="btn" data-a="promote" data-id="${p.id}">${ic('mega')} Divulgar</button></div>`}
    </div></div>`;
}

async function groupSheet(s) {
  const [{ data: g }, mem, cnt] = await Promise.all([
    sb.from('groups').select('*').eq('id', s.id).maybeSingle(),
    uid() ? sb.from('group_members').select('user_id').eq('group_id', s.id).eq('user_id', uid()).maybeSingle() : Promise.resolve({ data: null }),
    sb.from('group_members').select('*', { count: 'exact', head: true }).eq('group_id', s.id)
  ]);
  if (!g) return head('Grupo') + '<div class="sh-body"><div class="sh-pad"><div class="empty">Grupo não encontrado.</div></div></div>';
  await loadPromos();
  const { data: posts } = await sb.from('group_posts').select(`*, author:profiles!group_posts_author_id_fkey(${PROFILE_COLS}), product:products(id,name,price,photos,owner_id)`).eq('group_id', g.id).order('created_at', { ascending: false }).limit(100);
  const joined = !!mem.data;
  const mine = joined && S.store ? (await sb.from('products').select('id,name,price').eq('owner_id', uid()).order('created_at', { ascending: false })).data || [] : [];
  return head(esc(g.name), kfmt(cnt.count || 0) + ((cnt.count || 0) === 1 ? ' membro' : ' membros')) + `<div class="sh-body"><div class="sh-pad">
    ${g.description ? `<p class="muted" style="margin:0">${esc(g.description)}</p>` : ''}
    ${joined ? `<form class="post" id="postForm"><div class="row">${av(meAsProfile(), 's')}<span class="lbl">Publicar no grupo</span></div>
      <textarea id="postText" rows="2" maxlength="2000" placeholder="Escreva algo ou divulgue um produto"></textarea>
      <div class="row wrapf">${mine.length ? `<select id="postProd" style="flex:1;min-width:0"><option value="">Anexar produto (opcional)</option>${mine.map(p => `<option value="${p.id}" ${s.attach === p.id ? 'selected' : ''}>${esc(p.name)} · ${brl(p.price)}</option>`).join('')}</select>` : ''}<button class="btn pri sm" type="submit">Publicar</button></div>
      <div class="row between"><span></span><button type="button" class="linkArr" data-a="leave" data-id="${g.id}">Sair do grupo</button></div></form>`
      : `<button class="btn pri wide" data-a="join" data-id="${g.id}">Entrar no grupo</button>`}
    ${(posts || []).length ? (posts || []).map(po => { const u = normProfile(one(po.author)), p = one(po.product); return `<article class="post">
      <a class="row" href="#perfil-${esc(u.handle)}">${av(u, 's')}<span><b class="small">${esc(u.name)}</b>${vbadge(u)} <span class="dim small">· ${ago(po.created_at)}</span></span></a>
      ${po.body ? `<p>${esc(po.body)}</p>` : ''}
      ${p ? `<a class="ctx" href="#produto-${p.id}">${ph(p)}<span style="min-width:0;flex:1"><b class="price small">${brl(priceOf(p).final)}</b><div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div></span></a>` : ''}
      ${u.id !== uid() ? `<div class="row"><button class="linkArr" data-a="dm" data-u="${u.id}" data-p="${p ? p.id : ''}">Mensagem</button></div>` : po.author_id === uid() ? `<div class="row"><button class="linkArr" data-a="delPost" data-id="${po.id}">Apagar</button></div>` : ''}</article>`; }).join('')
      : '<div class="empty">Nenhuma publicação ainda.</div>'}
  </div></div>`;
}

let threadChannel = null;
async function threadSheet(id) {
  const { data: c } = await sb.from('conversations').select(CONV_SELECT).eq('id', id).maybeSingle();
  if (!c) return head('Conversa') + '<div class="sh-body"><div class="sh-pad"><div class="empty">Conversa não encontrada.</div></div></div>';
  const iAmBuyer = c.buyer_id === uid(), other = normProfile(one(iAmBuyer ? c.seller : c.buyer)), p = one(c.product);
  const { data: msgs } = await sb.from('messages').select('*').eq('conversation_id', id).order('created_at').limit(500);
  sb.rpc('mark_read', { conv: id }).then(() => refreshUnread().then(renderNav));
  return head(`${esc(other.name)}`, '@' + esc(other.handle) + (other.isStore ? ' · Loja' : ' · Cliente')) + `<div class="sh-body" id="msgBody"><div style="padding:0 var(--gutR) 0 var(--gut)">
    ${p ? `<div style="padding-top:12px"><a class="ctx" href="#produto-${p.id}">${ph(p)}<span style="min-width:0;flex:1"><span class="dim small">${p.owner_id === uid() ? 'Sobre seu produto' : 'Sobre o produto'}</span><div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</div><b class="price small">${brl(p.price)}</b></span></a></div>` : ''}
    <div class="msgs" id="msgs">${(msgs || []).map(msgHTML).join('')}</div></div></div>
    <form class="composer" id="msgForm"><input id="msgText" placeholder="Mensagem" autocomplete="off" maxlength="2000" aria-label="Mensagem"><button class="send" type="submit" aria-label="Enviar">${ic('send')}</button></form>`;
}
const msgHTML = m => `<div class="bub ${m.sender_id === uid() ? 'me' : 'them'}" data-mid="${m.id}">${esc(m.body)}<time>${hhmm(m.created_at)}</time></div>`;
function subscribeThread(id) {
  if (threadChannel) { sb.removeChannel(threadChannel); threadChannel = null; }
  threadChannel = sb.channel('thread-' + id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, ({ new: m }) => {
    const box = $('msgs'); if (!box || box.querySelector(`[data-mid="${m.id}"]`)) return;
    box.insertAdjacentHTML('beforeend', msgHTML(m)); const b = $('msgBody'); if (b) b.scrollTop = b.scrollHeight;
    sb.rpc('mark_read', { conv: id });
  }).subscribe();
}

async function promoteSheet(id) {
  if (!uid()) return authSheet({ mode: 'login' });
  const { data: p } = await sb.from('products').select('id,name').eq('id', id).maybeSingle();
  const { data: gs } = await sb.from('group_members').select('group:groups(id,name)').eq('user_id', uid());
  const groups = (gs || []).map(x => one(x.group)).filter(Boolean);
  return head('Divulgar produto', esc(p ? p.name : '')) + `<div class="sh-body"><div class="sh-pad">
    <p class="muted small" style="margin:0">Escolha um grupo. O produto será publicado com um card clicável.</p>
    <div class="fld"><label for="promoText">Mensagem</label><textarea id="promoText" rows="3" maxlength="2000">${p && S.store && p ? 'Disponível na minha loja. Chama no chat!' : 'Olha esse produto que achei no Zavello:'}</textarea></div>
    ${groups.length ? `<div class="list">${groups.map(g => `<button class="li" data-a="doPromote" data-g="${g.id}" data-id="${id}"><span class="gicon">${esc(initials(g.name))}</span><span class="tx"><div class="t1">${esc(g.name)}</div></span><span class="btn pri sm">Publicar</span></button>`).join('')}</div>` : '<div class="empty">Entre em um grupo primeiro, na aba Grupos.</div>'}
  </div></div>`;
}

function postVideoSheet() {
  const d = ui.vdraft || (ui.vdraft = {});
  return head('Postar vídeo', 'Aparece no Para Você') + `<div class="sh-body"><div class="sh-pad"><form class="f" id="videoForm">
    <div class="fld"><span class="flabel">Vídeo (até ${MAX_VIDEO_MB} MB)</span>
      ${d.src ? `<div class="vtile" style="width:46%;margin:0 auto"><video src="${d.src}" muted autoplay loop playsinline></video></div><button type="button" class="btn sm" data-a="clearVid">Trocar vídeo</button>`
        : `<label class="add" style="aspect-ratio:16/9">${ic('video')}<span>Escolher vídeo</span><input type="file" id="vidInput" accept="video/mp4,video/webm,video/quicktime"></label>`}
      <span class="dim small">Sem vídeo, o Para Você mostra a foto do produto vinculado.</span></div>
    <div class="fld"><label for="vCap">Legenda</label><textarea id="vCap" rows="3" maxlength="300" placeholder="Conte sobre o produto">${esc(d.cap || '')}</textarea></div>
    <div class="fld"><label for="vProd">Produto vinculado</label><select id="vProd"><option value="">Nenhum</option>${(d.products || []).map(p => `<option value="${p.id}">${esc(p.name)} · ${brl(p.price)}</option>`).join('')}</select></div>
    <div class="err" id="vErr" hidden></div>
    <button class="btn pri wide" type="submit">Publicar vídeo</button></form></div></div>`;
}

function editProfileSheet() {
  const u = S.me, d = ui.pdraft;
  return head('Editar perfil') + `<div class="sh-body"><div class="sh-pad"><form class="f" id="profForm">
    <div class="fld"><span class="flabel">Fotos</span>
      <div class="ed-media"><div class="ed-cover" id="edCover">${d.cover ? `<img src="${esc(d.cover)}" alt="Capa">` : '<span>Sem capa</span>'}</div>
        <div class="ed-av" id="edAv">${d.photo ? `<img src="${esc(d.photo)}" alt="Foto de perfil">` : esc(initials(u.name))}</div></div>
      <div class="row wrapf"><label class="btn sm">${ic('cam')} Foto de perfil<input type="file" id="ePhoto" accept="image/*" hidden></label><label class="btn sm">${ic('cam')} Capa<input type="file" id="eCover" accept="image/*" hidden></label></div>
      <div class="row wrapf"><button type="button" class="btn sm" data-a="rmPPhoto" id="rmPhotoBtn" ${d.photo ? '' : 'hidden'}>Remover foto</button><button type="button" class="btn sm" data-a="rmPCover" id="rmCoverBtn" ${d.cover ? '' : 'hidden'}>Remover capa</button></div></div>
    <div class="fld"><label for="eName">Nome</label><input id="eName" maxlength="60" value="${esc(u.name)}"></div>
    <div class="fld"><label for="eHandle">Usuário</label><input id="eHandle" maxlength="24" value="${esc(u.handle)}"></div>
    <div class="fld"><label for="eCity">Cidade</label><input id="eCity" maxlength="80" value="${esc(u.city)}"></div>
    <div class="fld"><label for="eBio">Bio</label><textarea id="eBio" rows="3" maxlength="200">${esc(u.bio)}</textarea></div>
    <div class="err" id="eErr" hidden></div>
    <button class="btn pri wide" type="submit">Salvar</button></form></div></div>`;
}

function productForm() {
  const d = ui.draft;
  return head(d.id ? 'Editar produto' : 'Adicionar produto', d.id ? '' : 'Entra no estoque e na vitrine') + `<div class="sh-body"><div class="sh-pad">
    <form class="f" id="sellForm" novalidate>
      <div class="fld"><span class="flabel">Fotos (até 5, a primeira é a capa)</span>
        <div class="photos">${d.photos.map((s, i) => `<div style="position:relative"><div class="ph"><img src="${esc(s.url)}" alt="Foto ${i + 1}"></div><button type="button" class="rm" data-a="rmPhoto" data-i="${i}" aria-label="Remover foto">×</button></div>`).join('')}
        ${d.photos.length < 5 ? `<label class="add">${ic('cam')}<input type="file" id="photoInput" accept="image/*" multiple aria-label="Adicionar fotos"></label>` : ''}</div></div>
      <div class="fld"><label for="sName">Nome do produto</label><input id="sName" maxlength="80" placeholder="Ex.: Tênis de corrida tamanho 40" value="${esc(d.name || '')}"></div>
      <div class="two"><div class="fld"><label for="sPrice">Preço (R$)</label><input id="sPrice" inputmode="decimal" placeholder="0,00" value="${esc(d.price || '')}"></div>
        <div class="fld"><label for="sQty">Estoque (unid.)</label><input id="sQty" inputmode="numeric" placeholder="1" value="${esc(d.qty ?? '1')}"></div></div>
      <div class="two"><div class="fld"><label for="sCat">Categoria</label><select id="sCat">${CATS.map(c => `<option ${(d.cat || S.store.segment) === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="fld"><label for="sSku">Código (SKU)</label><input id="sSku" maxlength="24" placeholder="Opcional" value="${esc(d.sku || '')}"></div></div>
      <div class="fld"><span class="flabel">Condição</span><div class="seg">${['Novo', 'Usado'].map(c => `<button type="button" class="${d.cond === c ? 'on' : ''}" data-a="cond" data-c="${c}">${c}</button>`).join('')}</div></div>
      <div class="fld"><label for="sDesc">Descrição</label><textarea id="sDesc" rows="4" maxlength="2000" placeholder="Estado, medidas, o que acompanha, forma de entrega">${esc(d.desc || '')}</textarea></div>
      ${d.id ? '' : `<label class="check"><input type="checkbox" id="sVideo" ${d.mkVideo !== false ? 'checked' : ''}> Mostrar o produto no Para Você</label>`}
      <div class="err" id="sellErr" hidden></div>
      <button class="btn pri wide" type="submit" id="sellBtn">${d.id ? 'Salvar alterações' : 'Adicionar à loja'}</button>
      ${d.id ? (ui.confirm === 'delProd' ? `<div class="confirm"><b>Excluir este produto?</b><span class="small muted">Ele sai da vitrine e do estoque.</span><div class="actions"><button type="button" class="btn sm" data-a="cancelConfirm">Cancelar</button><button type="button" class="btn pri sm" data-a="doDelProduct">Excluir</button></div></div>` : `<button type="button" class="btn wide" data-a="askDelProduct">${ic('trash')} Excluir produto</button>`) : ''}
    </form></div></div>`;
}
function grabDraft() {
  const d = ui.draft; if (!d || !$('sName')) return;
  const v = id => { const e = $(id); return e ? e.value : undefined; };
  d.name = v('sName'); d.price = v('sPrice'); d.qty = v('sQty'); d.sku = v('sSku'); d.cat = v('sCat'); d.desc = v('sDesc');
  if ($('sVideo')) d.mkVideo = $('sVideo').checked;
}

function promoForm() {
  const mine = ui.promoProducts || [], t = todayISO(), end = new Date(Date.now() + 7 * DAY).toISOString().slice(0, 10);
  return head('Nova promoção') + `<div class="sh-body"><div class="sh-pad"><form class="f" id="promoForm" novalidate>
    <div class="fld"><label for="prNome">Nome da promoção</label><input id="prNome" maxlength="60" placeholder="Ex.: Semana do cliente"></div>
    <div class="fld"><label for="prPct">Desconto (%)</label><input id="prPct" inputmode="numeric" placeholder="10" maxlength="2"></div>
    <div class="two"><div class="fld"><label for="prIni">Começa em</label><input id="prIni" type="date" value="${t}"></div><div class="fld"><label for="prFim">Termina em</label><input id="prFim" type="date" value="${end}"></div></div>
    <div class="fld"><span class="flabel">Aplicar em</span><div class="seg"><button type="button" class="${ui.promoAll ? 'on' : ''}" data-a="promoScope" data-v="1">Todos</button><button type="button" class="${ui.promoAll ? '' : 'on'}" data-a="promoScope" data-v="0">Escolher</button></div></div>
    <div class="list" id="promoPick" ${ui.promoAll ? 'hidden' : ''}>${mine.map(p => `<label class="li click" style="cursor:pointer"><input type="checkbox" name="prProd" value="${p.id}"><span class="tx"><div class="t1">${esc(p.name)}</div><div class="t2">${brl(p.price)}</div></span></label>`).join('')}</div>
    <div class="err" id="prErr" hidden></div>
    <button class="btn pri wide" type="submit">Criar promoção</button></form></div></div>`;
}

function proSheet() {
  const P = PRO_PLAN;
  return head(P.nome, 'Plano de assinatura') + `<div class="sh-body"><div class="sh-pad">
    <section class="pro-hero"><span class="orbit"></span><span class="eyebrow">Plano para lojas</span><h2 class="disp">${esc(P.nome)}</h2>
      <p class="muted small" style="margin:0;max-width:36ch">Para quem tem loja no Zavello e quer vender mais com menos trabalho.</p>
      <div class="pro-price"><b>${brl(P.preco)}</b> <span class="muted">/${P.periodo}</span></div>
      ${S.pro ? '<span class="status on"><i></i>Assinatura ativa</span>' : ''}</section>
    <section class="pro-list">${P.beneficios.map(b => `<div class="pro-item"><span class="pro-ic">${ic(b.ic)}</span><span><b class="small">${esc(b.t)}</b><div class="muted small">${esc(b.d)}</div></span></div>`).join('')}</section>
    ${S.pro ? '<p class="muted small" style="margin:0;text-align:center">Para cancelar ou trocar a forma de pagamento, fale com o suporte do Zavello.</p>'
      : !S.store ? '<a class="btn pri wide" href="#loja">Criar loja para assinar</a>'
      : S.proInterest ? '<div class="note" style="text-align:center">Pedido registrado. Avisaremos você assim que o pagamento da assinatura abrir.</div>'
      : `<button class="btn pri wide" data-a="proInterest">Quero assinar</button><p class="dim small" style="margin:0;text-align:center">O pagamento pela assinatura abre em breve. Registre seu interesse e avisamos você.</p>`}
  </div></div>`;
}

/* ----- Painel de vendas ----- */
const ST_LABEL = { aprovado: 'Aprovado', pendente: 'Pendente', recusado: 'Recusado', estornado: 'Estornado' };
function dayStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
async function vDash() {
  const [{ data, error }, { data: prods }] = await Promise.all([
    sb.from('payments').select('*').eq('seller_id', uid()).order('paid_at', { ascending: false }).limit(500),
    sb.from('products').select('id,name').eq('owner_id', uid())
  ]);
  if (error) return `<div class="empty">${esc(friendlyError(error))}</div>`;
  const names = Object.fromEntries((prods || []).map(p => [p.id, p.name]));
  const tx = (data || []).map(t => ({ ...t, amount: Number(t.amount), fee: Number(t.fee), t: new Date(t.paid_at).getTime() }));
  const ap = tx.filter(t => t.status === 'aprovado'), pe = tx.filter(t => t.status === 'pendente');
  const sum = (l, f) => l.reduce((s, t) => s + f(t), 0);
  const ap30 = ap.filter(t => t.t >= Date.now() - 30 * DAY), decided = tx.filter(t => t.status !== 'pendente').length;
  const today = dayStart(Date.now());
  const days = [...Array(7)].map((_, i) => { const d = today - (6 - i) * DAY; return { d, v: sum(ap.filter(t => dayStart(t.t) === d), t => t.amount) }; });
  const methods = ['Pix', 'Cartão', 'Boleto'].map(m => ({ m, v: sum(ap.filter(t => t.method === m), t => t.amount) }));
  const mmax = Math.max(1, ...methods.map(x => x.v)), on = tx.length > 0;
  return `<section class="panel"><span class="status ${on ? 'on' : ''}"><i></i>${on ? 'Gateway conectado' : 'Aguardando a integração do gateway'}</span>
      <p class="muted small" style="margin:0">${on ? 'Os pagamentos recebidos pelo gateway entram aqui automaticamente.' : 'Quando o gateway estiver ligado, cada pagamento por Pix, cartão ou boleto aparece neste painel.'}</p></section>
    <div class="kpis">
      <div class="kpi"><span>Saldo disponível</span><b>${brl(sum(ap, t => t.amount - t.fee))}</b><small>líquido de taxas</small></div>
      <div class="kpi"><span>A receber</span><b>${brl(sum(pe, t => t.amount))}</b><small>${pe.length} pendente${pe.length === 1 ? '' : 's'}</small></div>
      <div class="kpi"><span>Vendas em 30 dias</span><b>${brl(sum(ap30, t => t.amount))}</b><small>${ap30.length} aprovada${ap30.length === 1 ? '' : 's'}</small></div>
      <div class="kpi"><span>Ticket médio</span><b>${ap.length ? brl(sum(ap, t => t.amount) / ap.length) : '—'}</b><small>aprovação ${decided ? Math.round(ap.length / decided * 100) + '%' : '—'}</small></div>
    </div>
    <section class="panel chart" id="chartPanel"><span class="lbl">Receita aprovada · 7 dias</span>${barChart(days)}<div id="ctip" class="ctip" hidden></div></section>
    <section class="panel"><span class="lbl">Formas de pagamento</span><div class="methods">${methods.map(x => `<div class="mrow"><span>${x.m}</span><span class="mbar"><i style="width:${x.v / mmax * 100}%"></i></span><span class="num small">${brl(x.v)}</span></div>`).join('')}</div></section>
    <div class="row between"><span class="lbl">Transações <span class="plus">+</span></span><span class="dim small">${tx.length}</span></div>
    ${tx.length ? `<div class="list">${tx.map(t => `<div class="li"><span class="tx"><div class="t1">${esc(names[t.product_id] || t.description || 'Pagamento')}</div><div class="t2">${esc(t.buyer_name || 'Comprador')} · ${esc(t.method)} · ${new Date(t.t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${hhmm(t.t)}</div></span><span class="end"><span class="num" style="color:var(--ink);font-size:14px">${brl(t.amount)}</span><span class="st-pill st-${t.status}">${ST_LABEL[t.status]}</span></span></div>`).join('')}</div>`
      : '<div class="empty">Nenhuma transação ainda.</div>'}`;
}
function barChart(days) {
  const W = 320, H = 150, top = 10, bot = 22, left = 44, max = Math.max(...days.map(d => d.v));
  const nice = v => { if (v <= 0) return 100; const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p) * p; };
  const ymax = nice(max), ph_ = H - top - bot, bw = (W - left) / 7, barW = Math.min(20, bw * 0.5), y = v => top + ph_ - (v / ymax) * ph_;
  const short = v => v >= 1000 ? (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : v.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
  let g = [0, ymax / 2, ymax].map(t => `<line class="grid-l" x1="${left}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><text x="${left - 6}" y="${y(t) + 3.5}" text-anchor="end">${short(t)}</text>`).join('');
  g += days.map((d, i) => {
    const cx = left + bw * i + bw / 2, h = Math.max(0, (d.v / ymax) * ph_), yy = top + ph_ - h, r = Math.min(4, h);
    const lbl = new Date(d.d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    const path = h > 0 ? `<path class="bar" d="M${cx - barW / 2},${top + ph_} V${yy + r} Q${cx - barW / 2},${yy} ${cx - barW / 2 + r},${yy} H${cx + barW / 2 - r} Q${cx + barW / 2},${yy} ${cx + barW / 2},${yy + r} V${top + ph_} Z"/>` : '';
    return `<g data-a="bar" data-v="${d.v}" data-d="${d.d}" data-x="${cx / W}" data-y="${yy / H}"><rect class="hit" x="${left + bw * i}" y="${top}" width="${bw}" height="${ph_}"/>${path}<text x="${cx}" y="${H - 6}" text-anchor="middle">${lbl}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Receita aprovada nos últimos 7 dias">${g}</svg>${max <= 0 ? '<div class="dim small">Sem vendas aprovadas nos últimos 7 dias.</div>' : ''}`;
}
function showTip(g) {
  const tip = $('ctip'), panel = $('chartPanel'); if (!tip || !panel) return;
  panel.querySelectorAll('g.on').forEach(x => x.classList.remove('on')); g.classList.add('on');
  const r = panel.querySelector('svg').getBoundingClientRect(), pr = panel.getBoundingClientRect();
  tip.innerHTML = `${new Date(+g.dataset.d).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}<br><b>${brl(+g.dataset.v)}</b>`; tip.hidden = false;
  tip.style.left = Math.max(60, Math.min(pr.width - 60, r.left - pr.left + (+g.dataset.x) * r.width)) + 'px';
  tip.style.top = (r.top - pr.top + (+g.dataset.y) * r.height - 8) + 'px';
}

/* ===================== Render e rotas ===================== */
const TABS = [['inicio', 'home', 'Início'], ['paravoce', 'play', 'Para você'], ['loja', 'store', 'Minha loja'], ['grupos', 'users', 'Grupos'], ['chat', 'chat', 'Chat']];
function renderNav() {
  const n = S.unread;
  $('tabs').innerHTML = TABS.map(([k, i, l]) => k === 'loja'
    ? `<button class="mid ${ui.tab === k ? 'on' : ''}" data-a="tab" data-t="${k}" aria-label="${l}"><span class="plus">${ic(i)}</span></button>`
    : `<button class="${ui.tab === k ? 'on' : ''}" data-a="tab" data-t="${k}">${ic(i)}<span>${l}</span>${k === 'chat' && n ? `<span class="badge">${n}</span>` : ''}</button>`).join('');
  $('deskNav').innerHTML = TABS.map(([k, , l]) => `<a href="#${k}" class="${ui.tab === k ? 'on' : ''}">${l}${k === 'chat' && n ? ` (${n})` : ''}</a>`).join('');
  $('topActions').innerHTML = uid() && S.me
    ? `<a href="#perfil" aria-label="Seu perfil">${av(meAsProfile(), 's')}</a>`
    : `<button class="top-link" data-a="login">Entrar <span class="arr">→</span></button>`;
}
let mainToken = 0;
async function renderMain(keepScroll) {
  const m = $('main'), tk = ++mainToken, st = keepScroll ? m.scrollTop : 0;
  m.style.overflowY = ui.tab === 'paravoce' ? 'hidden' : 'auto';
  if (!keepScroll) m.innerHTML = loader();
  let html;
  try {
    html = ui.tab === 'inicio' ? await vHome() : ui.tab === 'paravoce' ? await vForYou() : ui.tab === 'loja' ? await vStore()
      : ui.tab === 'grupos' ? await vGroups() : ui.tab === 'chat' ? await vChat() : await profileBody(ui.tab === 'perfil' ? undefined : ui.profileHandle);
  } catch (e) { html = `<div class="wrap"><div class="empty">${esc(friendlyError(e))}</div></div>`; }
  if (tk !== mainToken) return;
  m.innerHTML = html; m.scrollTop = st;
  if (ui.tab === 'inicio') fillGrid();
  if (ui.tab === 'paravoce') watchVideos();
}
let sheetToken = 0;
async function renderSheet(keepScroll) {
  const root = $('sheetRoot'), s = ui.sheets[ui.sheets.length - 1], tk = ++sheetToken;
  if (!s) { root.innerHTML = ''; if (threadChannel) { sb.removeChannel(threadChannel); threadChannel = null; } return; }
  const prev = root.querySelector('.sh-body'), st = prev && keepScroll ? prev.scrollTop : 0;
  if (!keepScroll) root.innerHTML = `<div class="scrim" data-a="back"></div><div class="sheet">${head('')}<div class="sh-body">${loader()}</div></div>`;
  let html;
  try { html = await sheetHTML(s); } catch (e) { html = head('') + `<div class="sh-body"><div class="sh-pad"><div class="empty">${esc(friendlyError(e))}</div></div></div>`; }
  if (tk !== sheetToken) return;
  root.innerHTML = `<div class="scrim" data-a="back"></div><div class="sheet" role="dialog" aria-modal="true" ${keepScroll ? 'style="animation:none"' : ''}>${html}</div>`;
  const b = root.querySelector('.sh-body');
  if (s.type === 'thread' && b) { b.scrollTop = b.scrollHeight; subscribeThread(s.id); } else if (b) b.scrollTop = st;
  if (s.type === 'auth') { const f = root.querySelector('input'); if (f) f.focus(); }
}
function push(s) { ui.confirm = null; ui.sheets.push(s); renderSheet(); }
function pop() { ui.sheets.pop(); ui.confirm = null; renderSheet(true); if (location.hash !== '#' + ui.tab) history.replaceState(null, '', '#' + ui.tab); }
function requireLogin() { if (uid()) return true; push({ type: 'auth', mode: 'login' }); return false; }

let mainShown = false;
function ensureMain() { if (!mainShown) { mainShown = true; renderNav(); renderMain(); } }
function route() {
  ensureMain();
  const h = decodeURIComponent((location.hash || '#inicio').slice(1));
  if (h === 'produtos') { if (ui.tab !== 'inicio') { ui.tab = 'inicio'; renderNav(); renderMain().then(() => { const e = $('produtos'); if (e) e.scrollIntoView(); }); } else { const e = $('produtos'); if (e) e.scrollIntoView({ behavior: 'smooth' }); } return; }
  let m;
  if ((m = h.match(/^produto-([0-9a-f-]{36})$/))) return push({ type: 'product', id: m[1] });
  if ((m = h.match(/^grupo-([0-9a-f-]{36})$/))) return push({ type: 'group', id: m[1] });
  if ((m = h.match(/^perfil-([a-z0-9._]+)$/))) { if (S.me && m[1] === S.me.handle) return go('perfil'); return push({ type: 'user', handle: m[1] }); }
  if (h === 'painel') { if (!requireLogin()) return; go('perfil'); return push({ type: 'painel' }); }
  if (['inicio', 'paravoce', 'loja', 'grupos', 'chat', 'perfil'].includes(h)) return go(h);
  go('inicio');
}
function go(tab) {
  if (ui.tab !== tab || ui.sheets.length) { ui.sheets = []; renderSheet(); }
  ui.tab = tab; ui.confirm = null;
  if ('#' + tab !== location.hash) history.replaceState(null, '', '#' + tab);
  mainShown = true; renderNav(); renderMain();
}
const refreshMain = () => renderMain(true);
const refreshSheet = () => renderSheet(true);

/* ===================== Ações ===================== */
async function openThread(otherId, productId) {
  if (!requireLogin()) return;
  if (otherId === uid()) return toast('Esta é a sua própria loja.');
  let q = sb.from('conversations').select('id').eq('buyer_id', uid()).eq('seller_id', otherId);
  q = productId ? q.eq('product_id', productId) : q.is('product_id', null);
  let { data } = await q.maybeSingle();
  if (!data) {
    // Pode existir conversa em que eu sou a loja e a outra pessoa é a compradora
    if (!productId) { const r = await sb.from('conversations').select('id').eq('buyer_id', otherId).eq('seller_id', uid()).is('product_id', null).maybeSingle(); data = r.data; }
    if (!data) {
      const r = await sb.from('conversations').insert({ buyer_id: uid(), seller_id: otherId, product_id: productId || null }).select('id').single();
      if (r.error) return toast(friendlyError(r.error));
      data = r.data;
    }
  }
  push({ type: 'thread', id: data.id });
}

document.addEventListener('click', async e => {
  const a = e.target.closest('[data-a]'); if (!a) return;
  const d = a.dataset;
  try {
    switch (d.a) {
      case 'tab': grabDraft(); grabStore(); go(d.t); break;
      case 'back': pop(); if (!ui.sheets.length) refreshMain(); break;
      case 'login': push({ type: 'auth', mode: 'login' }); break;
      case 'authMode': ui.sheets[ui.sheets.length - 1].mode = d.m; refreshSheet(); break;
      case 'logout': await sb.auth.signOut(); toast('Você saiu da conta.'); break;
      case 'cat': ui.cat = d.c; document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.c === d.c)); fillGrid(); break;
      case 'bar': showTip(a); break;
      case 'like': {
        if (!requireLogin()) break;
        const on = a.classList.toggle('liked'), sp = a.querySelector('span'), n = parseInt(sp.dataset.n || '0', 10) + (on ? 1 : -1);
        sp.dataset.n = n; sp.textContent = kfmt(Math.max(0, n));
        const r = on ? await sb.from('video_likes').insert({ video_id: d.id, user_id: uid() }) : await sb.from('video_likes').delete().eq('video_id', d.id).eq('user_id', uid());
        if (r.error && r.error.code !== '23505') toast(friendlyError(r.error));
        break;
      }
      case 'share': {
        const url = location.href.split('#')[0] + '#' + d.link;
        try { await navigator.clipboard.writeText(url); toast('Link copiado.'); } catch (_) { toast(url); }
        break;
      }
      case 'dm': await openThread(d.u, d.p || null); break;
      case 'thread': push({ type: 'thread', id: d.id }); break;
      case 'newGroup': if (requireLogin()) push({ type: 'newGroup' }); break;
      case 'join': { if (!requireLogin()) break; const r = await sb.from('group_members').insert({ group_id: d.id, user_id: uid() }); if (r.error && r.error.code !== '23505') throw r.error; toast('Você entrou no grupo.'); refreshSheet(); break; }
      case 'leave': await sb.from('group_members').delete().eq('group_id', d.id).eq('user_id', uid()); toast('Você saiu do grupo.'); refreshSheet(); break;
      case 'delPost': await sb.from('group_posts').delete().eq('id', d.id); refreshSheet(); break;
      case 'promote': if (requireLogin()) push({ type: 'promote', id: d.id }); break;
      case 'doPromote': {
        const body = (($('promoText') || {}).value || '').trim();
        const r = await sb.from('group_posts').insert({ group_id: d.g, author_id: uid(), body, product_id: d.id });
        if (r.error) throw r.error; ui.sheets.pop(); toast('Publicado no grupo.'); push({ type: 'group', id: d.g }); break;
      }
      case 'follow': {
        if (!requireLogin()) break;
        const r = d.on === '1' ? await sb.from('follows').delete().eq('follower_id', uid()).eq('following_id', d.id) : await sb.from('follows').insert({ follower_id: uid(), following_id: d.id });
        if (r.error) throw r.error; ui.sheets.length ? refreshSheet() : refreshMain(); break;
      }
      case 'ptab': ui.profTab = d.t; ui.sheets.length ? refreshSheet() : refreshMain(); break;
      case 'openVideo': ui.fyStart = d.id; location.hash = '#paravoce'; if (ui.tab === 'paravoce') { ui.sheets = []; renderSheet(); renderMain(); } break;
      case 'postVideo': {
        const { data } = await sb.from('products').select('id,name,price').eq('owner_id', uid()).order('created_at', { ascending: false });
        ui.vdraft = { products: data || [] }; push({ type: 'postVideo' }); break;
      }
      case 'clearVid': if (ui.vdraft.src) URL.revokeObjectURL(ui.vdraft.src); ui.vdraft.src = null; ui.vdraft.file = null; refreshSheet(); break;
      case 'editProfile': ui.pdraft = { photo: S.me.avatar_url, cover: S.me.cover_url }; push({ type: 'editProfile' }); break;
      case 'rmPPhoto': ui.pdraft.photo = null; ui.pdraft.photoBlob = null; $('edAv').textContent = initials(S.me.name); a.hidden = true; break;
      case 'rmPCover': ui.pdraft.cover = null; ui.pdraft.coverBlob = null; $('edCover').innerHTML = '<span>Sem capa</span>'; a.hidden = true; break;
      case 'painel': push({ type: 'painel' }); break;
      case 'pro': push({ type: 'pro' }); break;
      case 'proInterest': { const r = await sb.from('pro_interest').insert({ user_id: uid() }); if (r.error && r.error.code !== '23505') throw r.error; S.proInterest = true; toast('Interesse registrado.'); refreshSheet(); break; }
      case 'newProduct': ui.draft = { photos: [], cond: 'Novo' }; push({ type: 'productForm' }); break;
      case 'editProduct': {
        const { data: p } = await sb.from('products').select('*').eq('id', d.id).single();
        ui.draft = { id: p.id, photos: p.photos.map(url => ({ url })), name: p.name, price: String(p.price).replace('.', ','), qty: String(p.stock), sku: p.sku, cat: p.category, cond: p.condition, desc: p.description };
        push({ type: 'productForm' }); break;
      }
      case 'askDelProduct': grabDraft(); ui.confirm = 'delProd'; refreshSheet(); break;
      case 'doDelProduct': { const r = await sb.from('products').delete().eq('id', ui.draft.id); if (r.error) throw r.error; ui.sheets = ui.sheets.filter(s => !(s.type === 'product' && s.id === ui.draft.id)); ui.sheets.pop(); toast('Produto excluído.'); renderSheet(true); refreshMain(); break; }
      case 'cond': ui.draft.cond = d.c; a.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === a)); break;
      case 'rmPhoto': grabDraft(); ui.draft.photos.splice(+d.i, 1); refreshSheet(); break;
      case 'newPromo': { const { data } = await sb.from('products').select('id,name,price').eq('owner_id', uid()); ui.promoProducts = data || []; ui.promoAll = true; push({ type: 'promoForm' }); break; }
      case 'promoScope': ui.promoAll = d.v === '1'; a.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === a)); $('promoPick').hidden = ui.promoAll; break;
      case 'promoToggle': { const r = await sb.from('promotions').update({ active: d.on !== '1' }).eq('id', d.id); if (r.error) throw r.error; S.promosAt = 0; refreshMain(); break; }
      case 'promoDel': { const r = await sb.from('promotions').delete().eq('id', d.id); if (r.error) throw r.error; S.promosAt = 0; toast('Promoção excluída.'); refreshMain(); break; }
      case 'qty': { const v = Math.max(0, (+d.v) + (+d.d)); const r = await sb.from('products').update({ stock: v }).eq('id', d.id); if (r.error) throw r.error; refreshMain(); break; }
      case 'stTab': grabStore(); ui.storeTab = d.t; if (d.t === 'dados') ui.sdraft = { ...S.store, ...(S.address || {}), district: (S.address && S.address.district) || S.store.district, city: (S.address && S.address.city) || S.store.city }; refreshMain(); break;
      case 'stBack': grabStore(); ui.storeStep--; refreshMain(); break;
      case 'pickPlan': ui.sdraft.plano = d.p; refreshMain(); break;
      case 'cancelConfirm': ui.confirm = null; refreshSheet(); break;
    }
  } catch (err) { toast(friendlyError(err)); }
});
document.addEventListener('mouseover', e => { const g = e.target.closest('g[data-a=bar]'); if (g) showTip(g); });
let qTimer;
document.addEventListener('input', e => {
  if (e.target.id === 'q') { ui.q = e.target.value; clearTimeout(qTimer); qTimer = setTimeout(fillGrid, 250); }
  if (e.target.id === 'stCep') { const v = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v; }
});
document.addEventListener('change', async e => {
  const id = e.target.id;
  try {
    if (id === 'photoInput') {
      grabDraft(); const files = [...e.target.files].slice(0, 5 - ui.draft.photos.length);
      for (const f of files) { const blob = await compress(f, 1400); ui.draft.photos.push({ url: URL.createObjectURL(blob), blob }); }
      refreshSheet();
    }
    if (id === 'vidInput') {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > MAX_VIDEO_MB * 1048576) { toast(`O vídeo tem ${Math.round(f.size / 1048576)} MB. O limite é ${MAX_VIDEO_MB} MB.`); e.target.value = ''; return; }
      ui.vdraft.cap = ($('vCap') || {}).value || ''; ui.vdraft.file = f; ui.vdraft.src = URL.createObjectURL(f); refreshSheet();
    }
    if (id === 'ePhoto' || id === 'eCover') {
      const f = e.target.files[0]; if (!f) return; const isC = id === 'eCover';
      const blob = await compress(f, isC ? 1600 : 500), url = URL.createObjectURL(blob);
      ui.pdraft[isC ? 'cover' : 'photo'] = url; ui.pdraft[isC ? 'coverBlob' : 'photoBlob'] = blob;
      $(isC ? 'edCover' : 'edAv').innerHTML = `<img src="${url}" alt="">`; $(isC ? 'rmCoverBtn' : 'rmPhotoBtn').hidden = false; e.target.value = '';
    }
  } catch (err) { toast('Não consegui ler esse arquivo. Use JPG, PNG ou MP4.'); }
});

function setBusy(form, on) {
  const b = form.querySelector('button[type=submit]'); if (!b) return;
  b.disabled = on; if (b.classList.contains('send')) return;
  if (on) { b.dataset.h = b.innerHTML; b.textContent = 'Aguarde…'; } else if (b.dataset.h !== undefined) { b.innerHTML = b.dataset.h; delete b.dataset.h; }
}
function showErr(elId, msg, focusId) { const er = $(elId); if (er) { er.textContent = msg; er.hidden = false; } if (focusId && $(focusId)) $(focusId).focus(); }

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, id = f.id;
  setBusy(f, true);
  try {
    if (id === 'authForm') {
      const mode = f.dataset.mode, email = $('aEmail').value.trim(), pass = $('aPass') ? $('aPass').value : '';
      if (!/^\S+@\S+\.\S+$/.test(email)) return showErr('aErr', 'Digite um e-mail válido.', 'aEmail');
      if (mode === 'forgot') {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        if (error) throw error; toast('Se houver uma conta com esse e-mail, o link chegará em instantes.'); pop(); return;
      }
      if (pass.length < 6) return showErr('aErr', 'A senha precisa ter pelo menos 6 caracteres.', 'aPass');
      if (mode === 'signup') {
        const name = ($('aName').value || '').trim();
        if (name.length < 2) return showErr('aErr', 'Digite seu nome.', 'aName');
        const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name }, emailRedirectTo: location.origin + location.pathname } });
        if (error) throw error;
        if (!data.session) { ui.sheets = []; renderSheet(); toast('Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.'); return; }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
      }
      ui.sheets = []; renderSheet(); toast('Bem-vindo ao Zavello.');
      return;
    }
    if (id === 'newPassForm') {
      const np = $('np').value; if (np.length < 6) return showErr('aErr', 'A senha precisa ter pelo menos 6 caracteres.', 'np');
      const { error } = await sb.auth.updateUser({ password: np }); if (error) throw error;
      ui.sheets = []; renderSheet(); toast('Senha atualizada.'); return;
    }
    if (id === 'storeForm' || id === 'storeEdit') {
      grabStore(); const d = ui.sdraft;
      const fail = id === 'storeEdit' ? (checkStore(d, 1) || checkStore(d, 2)) : checkStore(d, ui.storeStep);
      if (fail) return showErr('stErr', fail[1], fail[0]);
      if (id === 'storeForm' && ui.storeStep < 3) { ui.storeStep++; refreshMain(); return; }
      const cep = String(d.cep).replace(/\D/g, '');
      const store = { owner_id: uid(), name: d.name, segment: d.segment || CATS[0], description: d.description || '', phone: d.phone || '', district: d.district, city: d.city, uf: d.uf };
      const r1 = await sb.from('stores').upsert(store).select().single(); if (r1.error) throw r1.error;
      const r2 = await sb.from('store_addresses').upsert({ owner_id: uid(), cep: cep.slice(0, 5) + '-' + cep.slice(5), street: d.street, number: d.number, complement: d.complement || '', district: d.district, city: d.city, uf: d.uf, updated_at: new Date().toISOString() });
      if (r2.error) throw r2.error;
      await sb.from('profiles').update({ city: `${d.city}, ${d.uf}` }).eq('id', uid());
      if (id === 'storeForm' && d.plano === 'pro') await sb.from('pro_interest').upsert({ user_id: uid() });
      await loadMe();
      if (id === 'storeForm') { ui.storeTab = 'estoque'; ui.storeStep = 1; toast(d.plano === 'pro' ? 'Loja criada. Avisaremos quando o ZavelloPro abrir para assinatura.' : 'Loja criada.'); }
      else toast('Dados da loja salvos.');
      renderNav(); renderMain(); return;
    }
    if (id === 'sellForm') {
      grabDraft(); const d = ui.draft, price = parseMoney(d.price), qty = parseInt(String(d.qty || '').replace(/\D/g, ''), 10);
      if (!d.name || d.name.trim().length < 3) return showErr('sellErr', 'Dê um nome ao produto (mínimo 3 letras).', 'sName');
      if (!(price > 0)) return showErr('sellErr', 'Informe um preço válido, por exemplo 49,90.', 'sPrice');
      if (!(qty >= 0)) return showErr('sellErr', 'Informe quantas unidades há em estoque.', 'sQty');
      const photos = [];
      for (const ph_ of d.photos) photos.push(ph_.blob ? await upload(ph_.blob, 'produtos', 'jpg', 'image/jpeg') : ph_.url);
      const row = { owner_id: uid(), name: d.name.trim(), price, stock: qty, sku: (d.sku || '').trim(), category: d.cat || CATS[0], condition: d.cond, description: (d.desc || '').trim(), photos };
      if (d.id) { const r = await sb.from('products').update(row).eq('id', d.id); if (r.error) throw r.error; toast('Produto atualizado.'); }
      else {
        const r = await sb.from('products').insert(row).select('id').single(); if (r.error) throw r.error;
        if (d.mkVideo !== false) await sb.from('videos').insert({ owner_id: uid(), product_id: r.data.id, caption: row.description.slice(0, 280) || 'Novidade na loja: ' + row.name });
        toast('Produto adicionado à loja.');
      }
      ui.sheets.pop(); ui.storeTab = 'estoque'; renderSheet(true); refreshMain(); return;
    }
    if (id === 'promoForm') {
      const nome = $('prNome').value.trim(), pct = parseInt($('prPct').value, 10), ini = $('prIni').value, fim = $('prFim').value;
      const prods = [...document.querySelectorAll('input[name=prProd]:checked')].map(x => x.value);
      if (nome.length < 3) return showErr('prErr', 'Dê um nome à promoção.', 'prNome');
      if (!(pct >= 1 && pct <= 90)) return showErr('prErr', 'O desconto precisa ficar entre 1% e 90%.', 'prPct');
      if (!ini || !fim) return showErr('prErr', 'Escolha as datas de início e fim.');
      if (fim < ini) return showErr('prErr', 'A data de fim precisa ser igual ou depois do início.', 'prFim');
      if (!ui.promoAll && !prods.length) return showErr('prErr', 'Escolha pelo menos um produto.');
      const r = await sb.from('promotions').insert({ owner_id: uid(), name: nome, pct, starts_on: ini, ends_on: fim, all_products: ui.promoAll, product_ids: ui.promoAll ? [] : prods });
      if (r.error) throw r.error;
      S.promosAt = 0; ui.sheets.pop(); ui.storeTab = 'promos'; toast('Promoção criada.'); renderSheet(true); refreshMain(); return;
    }
    if (id === 'msgForm') {
      const inp = $('msgText'), t = inp.value.trim(); if (!t) return;
      const conv = ui.sheets[ui.sheets.length - 1].id; inp.value = '';
      const { data, error } = await sb.from('messages').insert({ conversation_id: conv, sender_id: uid(), body: t }).select().single();
      if (error) { inp.value = t; throw error; }
      const box = $('msgs'); if (box && !box.querySelector(`[data-mid="${data.id}"]`)) box.insertAdjacentHTML('beforeend', msgHTML(data));
      const b = $('msgBody'); if (b) b.scrollTop = b.scrollHeight;
      sb.rpc('mark_read', { conv }); inp.focus(); return;
    }
    if (id === 'postForm') {
      const t = $('postText').value.trim(), pid = $('postProd') ? $('postProd').value : '';
      if (!t && !pid) return toast('Escreva algo ou anexe um produto.');
      const r = await sb.from('group_posts').insert({ group_id: ui.sheets[ui.sheets.length - 1].id, author_id: uid(), body: t, product_id: pid || null });
      if (r.error) throw r.error; toast('Publicado.'); refreshSheet(); return;
    }
    if (id === 'groupForm') {
      const n = $('gName').value.trim(); if (n.length < 3) return showErr('gErr', 'O nome precisa ter pelo menos 3 letras.', 'gName');
      const r = await sb.from('groups').insert({ owner_id: uid(), name: n, description: $('gDesc').value.trim() }).select('id').single();
      if (r.error) throw r.error; ui.sheets.pop(); if (ui.tab === 'grupos') refreshMain(); push({ type: 'group', id: r.data.id }); toast('Grupo criado.'); return;
    }
    if (id === 'profForm') {
      const handle = $('eHandle').value.trim().replace(/^@/, '').toLowerCase();
      if (!/^[a-z0-9._]{3,24}$/.test(handle)) return showErr('eErr', 'O usuário deve ter de 3 a 24 caracteres: letras minúsculas, números, ponto ou _.', 'eHandle');
      const name = $('eName').value.trim(); if (!name) return showErr('eErr', 'Digite seu nome.', 'eName');
      const d = ui.pdraft;
      const avatar_url = d.photoBlob ? await upload(d.photoBlob, 'perfil', 'jpg', 'image/jpeg') : d.photo;
      const cover_url = d.coverBlob ? await upload(d.coverBlob, 'perfil', 'jpg', 'image/jpeg') : d.cover;
      const { error } = await sb.from('profiles').update({ name, handle, city: $('eCity').value.trim(), bio: $('eBio').value.trim(), avatar_url: avatar_url || null, cover_url: cover_url || null }).eq('id', uid());
      if (error) throw error;
      await loadMe(); ui.sheets.pop(); toast('Perfil atualizado.'); renderNav(); renderSheet(true); refreshMain(); return;
    }
    if (id === 'videoForm') {
      const d = ui.vdraft, cap = $('vCap').value.trim(), pid = $('vProd').value;
      if (!cap && !pid && !d.file) return showErr('vErr', 'Escolha um vídeo, escreva uma legenda ou vincule um produto.');
      let video_url = null;
      if (d.file) { const ext = (d.file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4'; video_url = await upload(d.file, 'videos', ext, d.file.type || 'video/mp4'); }
      const r = await sb.from('videos').insert({ owner_id: uid(), product_id: pid || null, caption: cap, video_url }).select('id').single();
      if (r.error) throw r.error;
      ui.vdraft = null; ui.fyStart = r.data.id; toast('Vídeo publicado.'); location.hash = '#paravoce'; if (ui.tab === 'paravoce') { ui.sheets = []; renderSheet(); renderMain(); }
      return;
    }
  } catch (err) {
    const box = f.querySelector('.err'); if (box) { box.textContent = friendlyError(err); box.hidden = false; } else toast(friendlyError(err));
  } finally { if (document.body.contains(f)) setBusy(f, false); }
});

/* ===================== Início ===================== */
let inbox = null;
function subscribeInbox() {
  if (inbox) { sb.removeChannel(inbox); inbox = null; }
  if (!uid()) return;
  inbox = sb.channel('inbox').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async ({ new: m }) => {
    if (m.sender_id === uid()) return;
    const top = ui.sheets[ui.sheets.length - 1];
    if (top && top.type === 'thread' && top.id === m.conversation_id) return;
    await refreshUnread(); renderNav(); toast('Nova mensagem: ' + m.body.slice(0, 60));
    if (ui.tab === 'chat' && !ui.sheets.length) refreshMain();
  }).subscribe();
}

window.addEventListener('hashchange', route);
let booted = false, lastUid = null;
// O callback não pode esperar outras chamadas do Supabase diretamente (trava o lock de sessão), por isso o setTimeout.
sb.auth.onAuthStateChange((event, session) => {
  S.session = session;
  setTimeout(async () => {
    const now = session ? session.user.id : null;
    if (event === 'PASSWORD_RECOVERY') { await loadMe(); lastUid = now; renderNav(); push({ type: 'auth', mode: 'recover' }); return; }
    if (booted && now === lastUid) return;
    lastUid = now;
    await loadMe(); subscribeInbox();
    if (!booted) { booted = true; route(); return; }
    renderNav(); renderMain();
  }, 0);
});
})();
