/* ---------- Translations (edit your birth date here) ---------- */
const I18N = {
  tr: {
    desc: "Arden Sözen kişisel sayfası",
    hello: "Merhaba Dünya, ben",
    scroll: "Kaydır",
    about: "Bilgiler",
    birth: "Doğum Tarihi",
    birthVal: "03.11.2026",
    birthTime: "12:41 PM",
    photoTitle: "İlk <b>Karemiz</b>",
    weight: "Kilo",
    height: "Boy",
    family: "Aile",
    treeTitle: "Soy<b>ağacı</b>",
    father: "Baba",
    mother: "Anne",
    grandfather: "Dede",
    grandmother: "Anneanne",
    grandmotherP: "Babaanne",
    uncle: "Dayı",
    uncleP: "Amca",
    auntP: "Yenge",
    cousin: "Kuzen",
    rights: "Tüm hakları saklıdır."
  },
  en: {
    desc: "Arden Sözen personal page",
    hello: "Hello World, I'm",
    scroll: "Scroll",
    about: "About",
    birth: "Date of Birth",
    birthVal: "Nov 3, 2026",
    birthTime: "12:41 PM",
    photoTitle: "Our First <b>Frame</b>",
    weight: "Weight",
    height: "Height",
    family: "Family",
    treeTitle: "Family <b>Tree</b>",
    father: "Father",
    mother: "Mother",
    grandfather: "Grandfather",
    grandmother: "Grandmother",
    grandmotherP: "Grandmother",
    uncle: "Uncle",
    uncleP: "Uncle",
    auntP: "Aunt",
    cousin: "Cousin",
    rights: "All rights reserved."
  }
};

/* ---------- Language selection ----------
   Priority: ?lang=tr|en  >  saved choice  >  domain
   .com.tr -> Turkish, everything else (.com, github.io, localhost) -> English */
function pickLang() {
  const q = new URLSearchParams(location.search).get("lang");
  if (q && I18N[q]) return q;
  try {
    const saved = localStorage.getItem("lang");
    if (saved && I18N[saved]) return saved;
  } catch (e) {}
  return location.hostname.toLowerCase().endsWith(".com.tr") ? "tr" : "en";
}

function setLang(lang, save) {
  const dict = I18N[lang];
  document.documentElement.lang = lang;
  document.querySelector('meta[name="description"]').content = dict.desc;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.innerHTML = dict[el.dataset.i18n];
  });
  document.querySelectorAll(".lang button").forEach(b =>
    b.classList.toggle("active", b.dataset.lang === lang));
  if (save) { try { localStorage.setItem("lang", lang); } catch (e) {} }
  if (typeof drawTree === "function") drawTree();
}

document.querySelectorAll(".lang button").forEach(b =>
  b.addEventListener("click", () => setLang(b.dataset.lang, true)));
setLang(pickLang(), false);

/* ---------- Page animations ---------- */
document.getElementById("yr").textContent = new Date().getFullYear();

const bar = document.getElementById("progress");
addEventListener("scroll", () => {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + "%";
}, { passive: true });

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      const sibs = [...e.target.parentElement.children].filter(c => c.classList.contains("reveal"));
      setTimeout(() => e.target.classList.add("show"), sibs.indexOf(e.target) * 160);
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.25 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

function countUp(el) {
  const end = +el.dataset.count, t0 = performance.now(), dur = 1600;
  (function step(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}

const bgs = document.querySelectorAll(".bg");
const bgIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      bgs.forEach((b, i) => b.classList.toggle("on", i === +e.target.dataset.bg));
    }
  });
}, { threshold: 0.55 });
document.querySelectorAll("section[data-bg]").forEach(s => bgIO.observe(s));

/* ---------- Family tree ----------
   1) stretch the parents' marriage line so it touches both boxes
   2) draw the connecting arrows from the real box positions
      (Mehmet + Meral -> Emre and Eren, Metin + Şennur -> İzgü and Onat)
   3) scale the whole tree down when the screen is narrow (no sideways scroll) */
function drawTree() {
  const box = document.querySelector(".tree");
  const fam = document.querySelector(".family");
  const svg = document.getElementById("lines");
  const bond = document.querySelector(".union .bond");
  if (!box || !fam || !svg || !bond || !fam.offsetWidth) return;

  fam.style.transform = "none";
  const F = fam.getBoundingClientRect();
  const k = F.width / fam.offsetWidth || 1;           // ignores animation scaling
  const R = id => {
    const q = document.getElementById(id).getBoundingClientRect();
    const l = (q.left - F.left) / k, t = (q.top - F.top) / k, w = q.width / k, h = q.height / k;
    return { l: l, t: t, r: l + w, b: t + h, cx: l + w / 2, cy: t + h / 2 };
  };

  // 1) Eren + İzgü marriage line
  const eren = R("eren"), izgu = R("izgu");
  bond.style.width = Math.max(izgu.l - eren.r, 20) + "px";

  // 2) arrows
  const mehmet = R("mehmet"), meral = R("meral"), metin = R("metin"), sennur = R("sennur");
  const melodi = R("melodi"), emre = R("emre"), okyanus = R("okyanus"), onat = R("onat");
  const P  = { x: (mehmet.r + meral.l) / 2,  y: mehmet.cy };   // Mehmet + Meral
  const M  = { x: (metin.r + sennur.l) / 2,  y: metin.cy };    // Metin + Şennur
  const EM = { x: (melodi.r + emre.l) / 2,   y: melodi.cy };   // Melodi + Emre

  let out = '';
  const path = (d) => { out += '<path class="ln" d="' + d + '"/>'; };
  const family = (bondPt, kids) => {
    const yBar = kids[0].t - 28;
    const xs = kids.map(c => c.cx).concat(bondPt.x);
    path("M" + bondPt.x + " " + bondPt.y + "V" + yBar);
    path("M" + Math.min.apply(null, xs) + " " + yBar + "H" + Math.max.apply(null, xs));
    kids.forEach(c => path("M" + c.cx + " " + yBar + "V" + c.t));
  };
  family(P, [emre, eren]);       // Mehmet + Meral  -> Emre, Eren
  family(M, [izgu, onat]);       // Metin + Şennur  -> İzgü, Onat
  path("M" + EM.x + " " + EM.y + "V" + okyanus.t);   // Melodi + Emre -> Okyanus
  svg.setAttribute("viewBox", "0 0 " + fam.offsetWidth + " " + fam.offsetHeight);
  svg.innerHTML = out;

  // 3) fit to screen
  const s = Math.min(1, box.clientWidth / fam.offsetWidth);
  fam.style.transform = s < 1 ? "scale(" + s + ")" : "none";
  box.style.height = (fam.offsetHeight * s) + "px";
}

drawTree();
addEventListener("load", drawTree);
addEventListener("resize", drawTree);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawTree);
