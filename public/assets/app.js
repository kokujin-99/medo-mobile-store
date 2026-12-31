"use strict";
/* MeDo Mobile Store — client app. Data and copy live in data.js (C, CITY, R, D, X, BR). */
(() => {
/* "fb" exists in both D (device brand label) and X (WhatsApp fallback); keep the device label under its own key. */
D.en.fbr = D.en.fb; D.ar.fbr = D.ar.fb;
Object.assign(D.en, X.en); Object.assign(D.ar, X.ar);

/* ---------- helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"'`]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]));
let L = "en";
try { L = localStorage.getItem("lang") === "ar" ? "ar" : "en"; } catch (e) {}
const t = k => D[L][k] ?? D.en[k];
const T = k => esc(t(k));
const cats = () => t("cats");
const lab = k => esc(t(k) ?? cats()[k]);
const $ = s => document.querySelector(s);
const li = a => a.map(x => `<li>${esc(x)}</li>`).join("");
const safeUrl = u => { try { const x = new URL(u); return x.protocol === "https:" ? x.href : ""; } catch (e) { return ""; } };
const ID_RE = /^[a-z0-9-]{1,96}$/;
const PHONE_OK = b => b.on && /^\d{11,15}$/.test(b.phone);
const AB = () => BR.filter(PHONE_OK);
const wa = (m, ph) => "https://wa.me/" + encodeURIComponent(ph) + "?text=" + encodeURIComponent(m);
const EXT = 'target="_blank" rel="noopener noreferrer"';

/* ---------- icons (inline SVG, no external requests) ---------- */
const P_ = {
  wa: '<path d="M20.5 3.5A11 11 0 0 0 3.4 17.1L2 22l5-1.3a11 11 0 0 0 5 1.3 11 11 0 0 0 8.5-18.5ZM12 20.1a9 9 0 0 1-4.6-1.3l-.3-.2-3 .8.8-2.9-.2-.3A9.1 9.1 0 1 1 12 20.1Zm5-6.8c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1l-.9 1.1c-.2.2-.3.2-.6.1a7.4 7.4 0 0 1-3.7-3.2c-.3-.5.3-.5.8-1.6.1-.2 0-.3 0-.5l-.9-2c-.2-.5-.4-.5-.6-.5h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3Z" fill="currentColor" stroke="none"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.5-.6-.6-2.5Z"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  phone: '<rect x="6.5" y="2" width="11" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>',
  swap: '<rect x="3" y="4" width="8" height="15" rx="2"/><rect x="13" y="6" width="8" height="15" rx="2"/>',
  plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7ZM12 17v5"/>',
  cable: '<path d="M7 3v4M11 3v4M5 7h8v4a4 4 0 0 1-8 0V7ZM9 15v2a4 4 0 0 0 8 0V9a2 2 0 0 1 4 0v12"/>',
  head: '<path d="M3 17v-5a9 9 0 0 1 18 0v5"/><rect x="2.5" y="14" width="4.5" height="7" rx="1.5"/><rect x="17" y="14" width="4.5" height="7" rx="1.5"/>',
  keypad: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><rect x="8.5" y="4.5" width="7" height="5" rx="1"/><path d="M9 13h.01M12 13h.01M15 13h.01M9 16h.01M12 16h.01M15 16h.01M9 19h.01M12 19h.01M15 19h.01"/>',
  apple: '<rect x="6.5" y="2" width="11" height="20" rx="3"/><path d="M10 4.5h4"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
};
const I = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P_[n]}</svg>`;
const CAT_ICON = {android: "phone", iphone: "apple", keypad: "keypad", headphones: "head", chargers: "plug", accessories: "cable"};

/* ---------- products ---------- */
const DEMO = [["android","Demo Android Phone","موبايل أندرويد تجريبي","Sample A","new","128 GB"],["android","Demo Used Android Phone","موبايل أندرويد مستعمل تجريبي","Sample B","used","64 GB"],["iphone","Demo iPhone Listing","آيفون تجريبي","Apple","used","128 GB"],["keypad","Demo Keypad Phone","موبايل بأزرار تجريبي","Sample B","new",""],["headphones","Demo Wireless Earbuds","سماعات لاسلكية تجريبية","Sample A","new",""]];
let P = DEMO.map(([c,en,ar,b,cond,st],i) => ({id:"demo-"+(i+1),c,n:{en,ar},b,cond,st,f:0,sp:"",price:null,verified:false,stock:null,demo:true}))
  .concat(R.map(([id,c,en,ar,b,sp,f]) => ({id,c,n:{en,ar},b,cond:"new",st:"",f,sp,price:null,verified:false,stock:null,demo:false,img:ID_RE.test(id) ? `/img/${id}.webp` : ""})));

async function syncSupabase() {
  const cfg = window.MEDO_SUPABASE;
  if (!cfg?.url || !cfg?.anonKey) return;
  try {
    const headers = {apikey: cfg.anonKey, Authorization: "Bearer " + cfg.anonKey};
    const [productRes, branchRes, settingsRes, heroRes] = await Promise.all([
      fetch(cfg.url + "/rest/v1/products?select=slug,brand,name_en,name_ar,description_en,description_ar,specs,storage,condition,price,price_verified,stock_status,featured,published,sort,category:categories(slug),images:product_images(path,position)&published=eq.true&order=sort.asc", {headers}),
      fetch(cfg.url + "/rest/v1/branches?select=*&active=eq.true&order=sort.asc", {headers}),
      fetch(cfg.url + "/rest/v1/site_settings?select=*&id=eq.1", {headers}),
      fetch(cfg.url + "/rest/v1/homepage_hero?select=config&id=eq.published", {headers})
    ]);
    if (!productRes.ok || !branchRes.ok || !settingsRes.ok || !heroRes.ok) throw new Error("Unable to load Supabase content");
    const [rows, liveBranches, settingsRows, heroRows] = await Promise.all([productRes.json(), branchRes.json(), settingsRes.json(), heroRes.json()]);
    const settings = settingsRows?.[0];
    const hero = heroRows?.[0]?.config;
    if (hero && typeof hero === "object") {
      for (const lang of ["en","ar"]) {
        if (hero[lang] && typeof hero[lang] === "object") Object.assign(D[lang], hero[lang]);
      }
    }
    if (settings) {
      C.name = settings.store_name || C.name;
      C.wa = settings.whatsapp || C.wa;
      C.phone = settings.whatsapp ? "+" + settings.whatsapp : C.phone;
      C.email = settings.email || C.email;
      CITY.en = settings.city_en || CITY.en;
      CITY.ar = settings.city_ar || CITY.ar;
    }
    if (Array.isArray(rows)) {
      P = rows.filter(p => ID_RE.test(p.slug || "")).map(p => {
        const image = (p.images || []).slice().sort((a,b) => (a.position || 0) - (b.position || 0))[0];
        const imagePath = image?.path || "";
        const img = imagePath.startsWith("/img/") ? imagePath :
          (imagePath ? cfg.url + "/storage/v1/object/public/product-images/" + imagePath : "");
        return {
          id: p.slug, c: p.category?.slug || "accessories", n: {en: p.name_en, ar: p.name_ar}, desc: {en: p.description_en || "", ar: p.description_ar || ""},
          b: p.brand || "Other", cond: p.condition || "new", st: p.storage || "",
          f: p.featured ? 1 : 0, sp: p.specs || "", price: p.price,
          verified: p.price_verified === true, stock: ({in_stock:{en:"In stock",ar:"متوفر"},low:{en:"Low stock",ar:"كمية محدودة"},out:{en:"Out of stock",ar:"غير متوفر"}}[p.stock_status] || null), demo: false, img
        };
      });
    }
    if (Array.isArray(liveBranches)) {
      BR = liveBranches.map(b => ({
        id: b.id, on: b.active !== false,
        name: {en: b.name_en, ar: b.name_ar}, phone: b.phone,
        address: {en: b.address_en || "", ar: b.address_ar || ""},
        map: null, mapQ: b.map_query || ""
      })).filter(b => PHONE_OK(b));
    }
    route();
  } catch (error) {
    console.warn("Supabase storefront sync fallback:", error);
  }
}

const byId = id => ID_RE.test(id || "") ? P.find(p => p.id === id) : undefined;
const nm = p => p.n[L];
const N = p => esc(nm(p));
const priceHtml = p => p.verified && p.price != null ? `<bdi>${esc(p.price.toLocaleString(L === "ar" ? "ar-EG" : "en-US"))} ${esc(C.currency[L])}</bdi>` : T("askp");
const stockTxt = p => esc(typeof p.sctock === "number" ? (p.stock > 0 ? p.stock + " " + t("items") : t("asks")) : (p.stock ? p.stock[L] : t("asks")));
const plink = p => location.origin + location.pathname + "#/p/" + p.id;

/* ---------- WhatsApp wizard triggers ---------- */
const wl = (m, l, c = "btn") => `<button type="button" class="${c}" data-wz="g" data-m="${esc(m)}">${l}</button>`;
const wp = (p, l, c = "btn") => `<button type="button" class="${c}" data-wz="p" data-id="${esc(p.id)}">${l}</button>`;
const wr = (l, c = "btn", k = "") => `<button type="button" class="${c}" data-wz="r" data-me="${esc(k)}">${l}</button>`;
const WAICON = I("wa");

/* ---------- layout ---------- */
const NAV = [["#/","home"],["#/products","products"],["#/repair","repair"],["#/about","about"],["#/contact","contact"]];
const brand = () => `<a class="brand" href="#/"><img src="/img/logo.png" width="44" height="44" alt=""><span><b>${esc(C.name.split(" ")[0] || "MeDo")}</b>${esc(C.name.split(" ").slice(1).join(" ") || "Mobile Store")}</span></a>`;
const head = h => `<header class="hdr"><div class="w hd">${brand()}
<nav id="nv" aria-label="${T("menu")}">${NAV.map(([a,k]) => `<a href="${a}"${(h === a || (a !== "#/" && h.startsWith(a))) ? ' aria-current="page"' : ""}>${lab(k)}</a>`).join("")}</nav>
<div class="lang" role="group" aria-label="Language / اللغة"><button type="button" data-l="en" aria-pressed="${L === "en"}">EN</button><button type="button" data-l="ar" lang="ar" aria-pressed="${L === "ar"}">ع</button></div>
${wl(t("gm"), WAICON + `<span>${T("wa")}</span>`, "btn btn-wa hwa")}
<button type="button" class="ib mb" aria-expanded="false" aria-controls="nv" aria-label="${T("menu")}">${I("menu")}</button></div></header>`;

const foot = () => `<footer class="ftr"><div class="w fg">
<div>${brand()}<p class="mu">${T("fo")}</p></div>
<div><h2 class="fh">${T("products")}</h2>${Object.keys(CAT_ICON).map(c => `<a href="#/products/${c}">${esc(cats()[c])}</a>`).join("")}</div>
<div><h2 class="fh">MeDo</h2>${NAV.slice(1).map(([a,k]) => `<a href="${a}">${lab(k)}</a>`).join("")}</div>
<div><h2 class="fh">${T("wa")}</h2>${AB().map(b => `<a href="${wa(t("gm"), b.phone)}" ${EXT}>${esc(b.name[L])}<br><bdi dir="ltr" class="mu">+${esc(b.phone)}</bdi></a>`).join("")}</div>
</div><div class="w fb"><p>© ${new Date().getFullYear()} ${esc(C.name)} · ${esc(CITY[L])}</p></div></footer>`;

const fab = () => `${wl(t("gm"), WAICON, "fab")}<button class="top" type="button" aria-label="${T("top")}">${I("up")}</button>`;
const sec = (title, body, cls = "", id = "") => `<section${id ? ` id="${id}"` : ""} class="sec ${cls}"><div class="w"><h2 class="st">${title}</h2>${body}</div></section>`;

/* ---------- components ---------- */
const thumb = (p, eager) => p.img
  ? `<img src="${esc(p.img)}" alt="${N(p)}" width="560" height="560" ${eager ? "" : 'loading="lazy"'} decoding="async">`
  : `<span class="ph-ic">${I(CAT_ICON[p.c] || "phone", "i lg")}</span>`;

const card = p => `<article class="pc"><a class="pc-img" href="#/p/${esc(p.id)}" tabindex="-1" aria-hidden="true">${thumb(p)}${p.demo ? `<em class="tag">${T("demo")}</em>` : ""}</a>
<div class="pc-b"><p class="pc-br">${esc(p.b === "Other" ? cats()[p.c] : p.b)}</p><h3><a href="#/p/${esc(p.id)}">${N(p)}</a></h3>${p.sp ? `<p class="pc-sp"><bdi dir="ltr">${esc(p.sp)}</bdi></p>` : ""}
<div class="pc-f"><span class="pc-pr">${priceHtml(p)}</span>${wp(p, WAICON + `<span class="sr">${T("ask")}: ${N(p)}</span>`, "ib ib-wa")}</div></div></article>`;

const MAPT = {en:{ttl:"Map"},ar:{ttl:"الخريطة"}};
const mapQ = b => String(b.mapQ || "").slice(0, 120);
const mapEmbed = b => "https://maps.google.com/maps?q=" + encodeURIComponent(mapQ(b)) + "&hl=" + L + "&z=16&output=embed";
const mapDir = b => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapQ(b));
const mapBox = b => mapQ(b) ? `<div class="map on"><iframe src="${esc(mapEmbed(b))}" title="${esc(MAPT[L].ttl + ": " + b.name[L])}" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe></div>` : "";
const branchCard = b => { const map = b.map ? safeUrl(b.map) : (mapQ(b) ? mapDir(b) : ""); const addr = b.address ? (b.address[L] || b.address) : t("brAddr");
  return `<article class="br">${mapBox(b)}<span class="br-ic">${I("pin")}</span><div><h3>${esc(b.name[L])}</h3><p class="mu">${esc(CITY[L])}</p><p class="mu sm">${esc(addr)}</p>
<div class="row">${map ? `<a class="btn btn-o" href="${esc(map)}" ${EXT}>${T("dirs")}</a>` : ""}<a class="btn btn-wa" href="${wa(t("gm"), b.phone)}" ${EXT}>${WAICON}<span>${T("wa")}</span></a></div>
<p class="mu sm"><bdi dir="ltr">+${esc(b.phone)}</bdi></p></div></article>`; };
const branches = () => `<div class="brs">${AB().map(branchCard).join("")}</div>${BR.some(b => !b.on) ? `<p class="mu sm">${T("soon")}</p>` : ""}`;

/* ---------- pages ---------- */
const SVC_ICON = ["wrench","chip","swap","phone","plug"];

const home = () => {
  // Static homepage images: these are files, not product records in Supabase.
  const hp = [
    { img: "/img/logo.png", alt: "MeDo Mobile Store" },
    { img: "/img/care.png", alt: "Customer Care" },
    { img: "/img/repair.png", alt: "Professional Repair" }
  ];

  const counts = c => P.filter(p => p.c === c && !p.demo).length;

  return `<section class="hero"><div class="w hg">
<div class="hc"><p class="loc">${I("pin")}<span>${esc(CITY[L])}</span></p><h1>${T("h1")}</h1><p class="lead">${T("hp")}</p>
<div class="row">${wl(t("gm"), WAICON + `<span>${T("ask")}</span>`, "btn btn-wa btn-lg")}<a class="btn btn-o btn-lg" href="#/products">${T("c1")}</a></div>
<ul class="facts">${t("why").map(x => `<li>${I("check")}<span>${esc(x)}</span></li>`).join("")}</ul></div>
<div class="ring" aria-hidden="true">
${hp.map((p,i) => `
  <figure class="rp rp${i+1}">
    <img
      src="${esc(p.img)}"
      alt="${esc(p.alt)}"
      width="560"
      height="560"
      ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}
      decoding="async"
    >
  </figure>
`).join("")}
<span class="ring-o"></span>
</div>
</div></section>`
  + sec(T("our"), `<ul class="svc">${t("sv").map(([a,d],i) => `<li><span class="svc-ic">${I(SVC_ICON[i])}</span><div><h3>${esc(a)}</h3><p class="mu">${esc(d)}</p></div>${wl(t("sm") + a, T("ask"), "lnk")}</li>`).join("")}</ul>`, "", "services")
  + sec(T("catT"), `<div class="cats">${Object.keys(CAT_ICON).map(c => { const n = counts(c); return `<a class="cat" href="#/products/${c}"><span class="cat-ic">${I(CAT_ICON[c])}</span><span class="cat-n">${esc(cats()[c])}</span>${n ? `<span class="cat-c">${n}</span>` : ""}</a>`; }).join("")}</div>`, "tint")
  + sec(T("featT"), `<div class="grid">${P.filter(p => p.f).slice(0, 4).map(card).join("")}</div><p class="more"><a class="btn btn-o" href="#/products">${T("c1")}</a></p>`)
  + `<section class="band"><div class="w band-g"><div><h2>${T("ovT")}</h2><p>${T("ov")}</p></div><div class="row"><a class="btn btn-lg" href="#/repair">${T("c2")}</a>${wr(WAICON + `<span>${T("wa")}</span>`, "btn btn-lg btn-ghost")}</div></div></section>`
  + sec(T("faqT"), `<div class="faq">${t("faq").map(([q,a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`)
  + sec(T("ctT"), `<p class="mu lead-s">${T("ctp")}</p>${branches()}`, "tint");
};

let S = {q:"",c:"",b:"",n:"",s:"name"};
const GROUPS = {phones:["android","iphone","keypad"], acc:["headphones","chargers","accessories"]};
const so = (id, o, v, l) => `<label class="fl-f"><span class="sr">${esc(l)}</span><select id="${id}">${o.map(([k,x]) => `<option value="${esc(k)}"${k === v ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const prod = () => `<section class="sec"><div class="w"><h1 class="pt">${T("products")}</h1><p class="note">${T("demoNote")}</p>
<div class="chips" role="group" aria-label="${T("catL")}">${[["", t("all")], ...Object.entries(cats())].map(([k,l]) => `<button type="button" class="chip" data-cat="${esc(k)}" aria-pressed="${S.c === k}">${esc(l)}</button>`).join("")}</div>
<div class="fl"><label class="fl-q">${I("search")}<span class="sr">${T("search")}</span><input id="q" type="search" placeholder="${T("search")}" value="${esc(S.q)}" maxlength="60" autocomplete="off"></label>
${so("fb", [["", t("allb")], ...[...new Set(P.map(p => p.b))].map(b => [b, b])], S.b, t("br"))}${so("fn", [["", t("all")], ["new", t("new")], ["used", t("used")]], S.n, t("cond"))}${so("fs", [["name", t("sortN")], ["lo", t("lo")], ["hi", t("hi")]], S.s, t("sortL"))}
<button type="button" class="btn btn-o fx">${T("clr")}</button></div><p id="cnt" class="mu" role="status"></p><div id="list" class="grid"></div></div></section>`;

function list() {
  const q = S.q.trim().toLowerCase();
  const r = P.filter(p => (!S.c || (GROUPS[S.c] || [S.c]).includes(p.c)) && (!S.b || p.b === S.b) && (!S.n || p.cond === S.n) && (!q || (p.n.en + " " + p.n.ar + " " + p.b + " " + p.id + " " + p.sp).toLowerCase().includes(q)))
    .sort((a,b) => (a.demo - b.demo) || (S.s === "name" ? (a,b) => nm(a).localeCompare(nm(b), L) : (a,b) => ((a.price ?? 1e12) - (b.price ?? 1e12)) * (S.s === "hi" ? -1 : 1))(a,b));
  $("#cnt").textContent = r.length + " " + t("items");
  $("#list").innerHTML = r.length ? r.map(card).join("") : `<div class="empty"><p>${T("empty")}</p><div class="row"><button type="button" class="btn btn-o fx">${T("clr")}</button>${wl(t("gm"), WAICON + `<span>${T("askAny")}</span>`, "btn btn-wa")}</div></div>`;
}

const row = (k, v) => v ? `<dt>${T(k)}</dt><dd>${v}</dd>` : "";
const det = id => { const p = byId(id);
  if (!p) return `<section class="sec"><div class="w"><p>${T("nf")}</p><a class="btn btn-o" href="#/products">${T("back")}</a></div></section>`;
  return `<section class="sec"><div class="w"><a class="bk" href="#/products">${I("back")}<span>${T("back")}</span></a><div class="det">
<div class="det-img">${thumb(p, true)}</div><div><p class="pc-br">${esc(p.b === "Other" ? cats()[p.c] : p.b)}</p><h1 class="pt">${N(p)}</h1>${p.desc?.[L] ? `<p class="mu">${esc(p.desc[L])}</p>` : ""}${p.demo ? `<p class="note">${T("demoNote")}</p>` : ""}
<dl class="spec">${row("catL", esc(cats()[p.c]))}${row("cond", p.cond !== "na" ? T(p.cond) : "")}${row("storage", p.st && `<bdi dir="ltr">${esc(p.st)}</bdi>`)}${row("spec", p.sp && `<bdi dir="ltr">${esc(p.sp)}</bdi>`)}${row("price", priceHtml(p))}${row("avail", stockTxt(p))}${row("ref", `<bdi dir="ltr">${esc(p.id)}</bdi>`)}</dl>
${wp(p, WAICON + `<span>${T("ask")}</span>`, "btn btn-wa btn-lg")}</div></div></div></section>`; };

const rep = () => `<section class="sec"><div class="w"><h1 class="pt">${T("repair")}</h1><p class="note">${T("disc")}</p>
<div class="two"><div class="lst"><h2>${I("wrench")}<span>${T("hwT")}</span></h2><ul class="ck">${li(t("hw"))}</ul></div><div class="lst"><h2>${I("chip")}<span>${T("swT")}</span></h2><ul class="ck">${li(t("sw"))}</ul></div></div></div></section>
<section class="sec tint"><div class="w"><h2 class="st">${T("c2")}</h2><p class="mu lead-s">${T("rq")}</p><div class="two">${[["store","oBring","pin"],["pickup","oPick","swap"]].map(([v,k,ic]) => `<article class="opt-c"><span class="svc-ic">${I(ic)}</span><h3>${T(k)}</h3><p class="mu">${T(k + "d")}</p>${wr(T("c2"), "btn", v)}</article>`).join("")}</div><p class="note">${T("priv")}</p></div></section>`;

const about = () => `<section class="sec"><div class="w narrow"><h1 class="pt">${T("about")}</h1><p class="lead">${T("ab")}</p><ul class="ck">${li(t("why"))}</ul></div></section>`;
const contact = () => `<section class="sec"><div class="w"><h1 class="pt">${T("contact")}</h1><p class="mu lead-s">${T("ctp")}</p>${branches()}</div></section>`;

/* ---------- router ---------- */
function render() {
  const h = location.hash || "#/", g = h.slice(2).split("/"), r = g[0], d = document.documentElement;
  d.lang = L; d.dir = L === "ar" ? "rtl" : "ltr";
  const pg = {products: prod, repair: rep, about, contact, p: () => det(g[1])}[r] || home;
  $("#app").innerHTML = head(h) + "<main id=\"main\">" + pg() + "</main>" + foot() + fab();
  const pp = r === "p" && byId(g[1]);
  document.title = (pp ? nm(pp) : (pg !== home && t(r)) ? t(r) : t("home")) + " | " + C.name;
  const md = $("meta[name=description]"); if (md) md.content = t("md");
  if (r === "products") list();
  tb();
}
function tb() { const b = $(".top"); if (b) b.classList.toggle("show", scrollY > 600); }
addEventListener("scroll", tb, {passive: true});
function route() { const g = (location.hash || "#/").slice(2).split("/"); if (g[0] === "products") S.c = (g[1] in GROUPS || g[1] in cats()) ? g[1] : ""; render(); scrollTo(0, 0); }
addEventListener("hashchange", route);

/* ---------- wizard ---------- */
let W = null, BID = "";
try { BID = localStorage.getItem("br") || ""; } catch (e) {}
if (!AB().some(b => b.id === BID)) BID = "";
const wd = () => $("#wz");
const fm = (k, o) => t(k).replace(/\{(\w+)\}/g, (_, q) => o[q] ?? "");
const cv = k => String(W.f[k] || "").replace(/[\u0000-\u001f\u007f‪-‮⁦-⁩]+/g, " ").trim().slice(0, 300);
const sa = () => W.k === "g" ? ["br","rv"] : W.k === "p" ? ["me","br", ...(W.me === "delivery" ? ["dt"] : []), "rv"] : ["me","dv","br","rv"];
const sq = () => W.b ? sa().filter(s => s !== "br") : sa();
const go = s => { W.h.push(W.s); W.s = s; wv(); };
const nx = () => { const a = sq(); go(a[a.indexOf(W.s) + 1]); };

function pick(id) { if (!AB().some(b => b.id === id)) return; const f = sa(), n = W.ret || f[f.indexOf("br") + 1]; W.ret = ""; W.b = id; BID = id; try { localStorage.setItem("br", id); } catch (e) {} go(n); }

const fi = (id, k, r, ty = "text") => `<label for="w-${id}">${T(k)}${r ? " *" : ""}</label><input id="w-${id}" type="${ty}" maxlength="120" value="${esc(W.f[id] || "")}" data-f="${id}" autocomplete="off"${ty === "tel" ? ' inputmode="tel"' : ""}><small class="er" id="e-w-${id}"></small>`;
const fs = (id, k, a, r) => `<label for="w-${id}">${T(k)}${r ? " *" : ""}</label><select id="w-${id}" data-f="${id}"><option value="">—</option>${a.map(x => `<option${W.f[id] === x ? " selected" : ""}>${esc(x)}</option>`).join("")}</select><small class="er" id="e-w-${id}"></small>`;
const ft = (id, k) => `<label for="w-${id}">${T(k)}</label><textarea id="w-${id}" rows="3" maxlength="300" data-f="${id}">${esc(W.f[id] || "")}</textarea>`;

const PHONE_RE = /^\+?[\d\s-]{8,15}$/;
function vd() {
  const q = W.s === "dt" ? ["a"] : ["ty","bd","m","is", ...(W.me === "pickup" ? ["a","p"] : [])]; let ok = 1;
  for (const k of new Set([...q, "p"])) { const e = document.getElementById("w-" + k); if (!e) continue;
    const v = cv(k), bad = (q.includes(k) && !v) || (k === "p" && v && !PHONE_RE.test(v));
    e.setAttribute("aria-invalid", bad); document.getElementById("e-w-" + k).textContent = bad ? t(k === "p" && v ? "vp" : "req") : "";
    if (bad && ok) { e.focus(); ok = 0; } }
  return ok;
}

function msg() {
  const b = BR.find(x => x.id === W.b), bn = b.name[L], ln = (k, v) => v ? "\n" + t(k) + ": " + v : "", bl = "\n" + t("lb") + ": " + bn;
  if (W.k === "g") return (W.x || t("gm")) + bl;
  if (W.k === "p") return fm({ask:"mA",visit:"mV",delivery:"mD"}[W.me], {P: nm(W.p), B: bn, A: cv("a")}) + ln("lRef", plink(W.p)) + (W.me === "delivery" ? ln("lAdr", cv("ad")) + ln("lNm", cv("n")) + ln("lPh", cv("p")) + ln("lNote", cv("nt")) : "") + bl;
  const pk = W.me === "pickup", l = [["lDev", [cv("ty"), cv("bd"), cv("m")].filter(Boolean).join(" ")], ["lIss", cv("is")], ["lNote", cv("nt")], ...(pk ? [["lArea", cv("a")], ["lAdr", cv("ad")], ["lPh", cv("p")], ["lTime", cv("tm")]] : [])].filter(x => x[1]).map(([k, v]) => t(k) + ": " + v).join("\n");
  return (pk ? fm("mP", {}) : fm("mS", {B: bn})) + "\n" + l + bl + "\n" + t(pk ? "mP2" : "mS2");
}

function rvw(b) {
  const m = msg(), lb = {a:"lArea",ad:"lAdr",n:"lNm",p:"lPh",tm:"lTime",is:"lIss",nt:"lNote"}, ml = {ask:"oAsk",visit:"oVis",delivery:"oDel",store:"oBring",pickup:"oPick"}, r = [["lb", b.name[L]]];
  if (W.me) r.push(["meth", t(ml[W.me])]); if (W.p) r.push(["lPr", nm(W.p)]); if (W.k === "r") r.push(["lDev", [cv("ty"), cv("bd"), cv("m")].filter(Boolean).join(" ")]);
  for (const k in lb) if (cv(k)) r.push([lb[k], cv(k)]);
  return `<dl class="sm">${r.map(([k, v]) => `<div><dt>${T(k)}</dt><dd>${esc(v)}${k === "lb" && AB().length > 1 ? ` <button type="button" class="lnk" data-w="chg">${T("chg")}</button>` : ""}</dd></div>`).join("")}</dl>
<p class="mu sm">${T("prm")}</p><pre class="pv">${esc(m)}</pre><p class="note">${T("rq")}</p>
<div class="row">${W.h.length ? `<button type="button" class="btn btn-o" data-w="bk">${T("ed")}</button>` : ""}<a class="btn btn-wa" href="${wa(m, b.phone)}" ${EXT}>${WAICON}<span>${T("go")}</span></a></div><p class="mu sm">${T("fb")} <bdi dir="ltr">+${esc(b.phone)}</bdi></p>`;
}

function wv() {
  const s = W.s, b = BR.find(x => x.id === W.b), tt = {me: W.k === "p" ? "wTp" : "wTr", br: W.k === "g" ? "wTg" : "wTb", dt: "wTd", dv: "wTv", rv: "wTrv"}[s];
  let h = `<div class="wh">${W.h.length ? `<button type="button" class="ib wb" data-w="bk" aria-label="${T("bk")}">${I("back")}</button>` : ""}<h2 id="wzt" tabindex="-1">${T(tt)}</h2><button type="button" class="ib" data-w="x" aria-label="${T("cl")}">${I("x")}</button></div><div class="stp">`;
  if (W.p && s !== "rv") h += `<div class="wp">${W.p.img ? `<img src="${esc(W.p.img)}" alt="" width="56" height="56">` : ""}<p>${N(W.p)}</p></div>`;
  const nb = `<button type="button" class="btn btn-lg wfull" data-w="nx">${T("nx")}</button>`;
  if (s === "me") h += (W.k === "p" ? [["ask","oAsk"],["visit","oVis"],["delivery","oDel"]] : [["store","oBring"],["pickup","oPick"]]).map(([v, k]) => `<button type="button" class="opt" data-w="me" data-v="${v}"><b>${T(k)}</b><span>${T(k + "d")}</span></button>`).join("");
  else if (s === "br") h += AB().map(x => `<button type="button" class="opt" data-w="br" data-v="${esc(x.id)}"${W.b === x.id ? ' aria-pressed="true"' : ""}><b>${esc(x.name[L])}</b><span>${esc(CITY[L])}</span></button>`).join("") + (BR.some(x => !x.on) ? `<p class="mu sm">${T("soon")}</p>` : "");
  else if (s === "dt") h += fi("a","fa",1) + fi("ad","fad",0) + fi("n","fnn",0) + fi("p","fpp",0,"tel") + ft("nt","fnt") + nb;
  else if (s === "dv") h += fs("ty","dty",t("dtypes"),1) + fi("bd","fbr",1) + fi("m","fm",1) + fs("is","fc",t("ic"),1) + ft("nt","fnt") + (W.me === "pickup" ? fi("a","fa",1) + fi("ad","lAdr",0) + fi("p","pph",1,"tel") + fi("tm","ptm",0) : "") + `<p class="note">${T("priv")}</p>` + nb;
  else h += rvw(b);
  wd().innerHTML = h + "</div>"; const e = $("#wzt"); if (e) e.focus();
}

function wopen(k, x) {
  if (!["g","p","r"].includes(k)) return;
  const p = k === "p" ? byId(x) : null; if (k === "p" && !p) return;
  W = {k, x: k === "g" ? String(x || "").slice(0, 300) : "", p, me: k === "r" && ["store","pickup"].includes(x) ? x : "", f: {}, h: [], b: BID, ret: ""};
  W.s = k === "g" ? (W.b ? "rv" : "br") : (k === "r" && W.me ? "dv" : "me");
  wv(); const d = wd(); if (!d.open) d.showModal ? d.showModal() : d.setAttribute("open", "");
}

/* ---------- events ---------- */
document.addEventListener("input", e => {
  if (W && e.target.dataset.f) W.f[e.target.dataset.f] = String(e.target.value).slice(0, 300);
  const m = {q:"q", fb:"b", fn:"n", fs:"s"}[e.target.id];
  if (m && $("#list")) { S[m] = String(e.target.value).slice(0, 60); list(); }
});

document.addEventListener("click", e => {
  if (e.target.closest(".skip")) { e.preventDefault(); const m = $("#main"); if (m) { m.tabIndex = -1; m.focus(); } return; }
  const z =e.target.closest("[data-wz]");
  if (z) { const d = z.dataset; wopen(d.wz, d.wz === "g" ? d.m : d.wz === "p" ? d.id : d.me); return; }
  const w = e.target.closest("[data-w]");
  if (w && W) { const v = w.dataset;
    if (v.w === "x") wd().close();
    else if (v.w === "bk") { if (W.h.length) { W.s = W.h.pop(); wv(); } else wd().close(); }
    else if (v.w === "me") { if (["ask","visit","delivery","store","pickup"].includes(v.v)) { W.me = v.v; nx(); } }
    else if (v.w === "br") pick(v.v);
    else if (v.w === "chg") { W.ret = "rv"; go("br"); }
    else if (v.w === "nx") { if (vd()) nx(); }
    return; }
  const ch = e.target.closest("[data-cat]");
  if (ch) { S.c = ch.dataset.cat; document.querySelectorAll("[data-cat]").forEach(x => x.setAttribute("aria-pressed", x === ch)); list(); return; }
  if (e.target.closest(".top")) { scrollTo({top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); return; }
  const b = e.target.closest("[data-l]");
  if (b) { L = b.dataset.l === "ar" ? "ar" : "en"; try { localStorage.setItem("lang", L); } catch (x) {} render(); return; }
  const mb = e.target.closest(".mb");
  if (mb) { mb.setAttribute("aria-expanded", $("#nv").classList.toggle("open")); return; }
  if (e.target.closest(".fx")) { S = {q:"",c:"",b:"",n:"",s:"name"}; render(); }
});

const dlg = document.createElement("dialog"); dlg.id = "wz"; dlg.setAttribute("aria-labelledby", "wzt"); document.body.appendChild(dlg);
dlg.addEventListener("close", () => { W = null; dlg.innerHTML = ""; });
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
route();
syncSupabase();
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(error => console.warn("MeDo offline support unavailable:", error)));
})();
