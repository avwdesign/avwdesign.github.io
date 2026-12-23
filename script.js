// =========================================================
// AVW DESIGN – FUNKTIONER (samma fil för engelska och svenska)
// 1. Mobilmeny  2. Sidhuvud vid scroll  3. Gamla länkar
// 4. Förvalt paket  5. Kontaktformulär (skickas via Web3Forms)  6. Årtal
// =========================================================

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const SV = document.documentElement.lang === "sv";

/* Texter på båda språken */
const T = SV ? {
  name: "Skriv ditt namn.",
  email: "Skriv en e-postadress, till exempel namn@foretag.se.",
  msg: "Berätta lite om projektet (minst 10 tecken).",
  fix: "Kontrollera de markerade fälten.",
  sending: "Skickar …",
  thanks: "Tack! Ditt meddelande är skickat. Jag svarar oftast inom en dag.",
  failed: "Det gick inte att skicka just nu. Försök igen om en liten stund.",
  subject: "Ny förfrågan från hemsidan",
  labels: ["Namn", "E-post", "Företag/webbplats", "Paket", "Meddelande"]
} : {
  name: "Please enter your name.",
  email: "Please enter an email address, e.g. name@company.com.",
  msg: "Tell me a little about the project (at least 10 characters).",
  fix: "Please check the highlighted fields.",
  sending: "Sending …",
  thanks: "Thank you! Your message has been sent. I usually reply within a day.",
  failed: "The message could not be sent right now. Please try again in a moment.",
  subject: "New enquiry from the website",
  labels: ["Name", "Email", "Company/website", "Package", "Message"]
};

/* 1. MOBILMENY */
const header = $("header.site"), tg = $(".tg"), menu = $("#menu");
function setMenu(open) { menu.classList.toggle("open", open); tg.setAttribute("aria-expanded", open); tone(); }
tg.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); tg.focus(); } });
document.addEventListener("click", (e) => { if (menu.classList.contains("open") && !header.contains(e.target)) setMenu(false); });
window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

/* 2. SIDHUVUD VID SCROLL */
// Menyn göms när man scrollar nedåt och kommer tillbaka direkt när man scrollar uppåt
// Menyraden följer bakgrunden: ljus över vita avsnitt, mörk över mörkblå
const parts = $$("main > *, .foot");
function tone() {
  const y = header.offsetHeight / 2;
  const under = parts.find((p) => { const b = p.getBoundingClientRect(); return b.top <= y && b.bottom > y; });
  header.classList.toggle("on-top", !!under && under.matches(".top:not(:has(form))"));
  header.classList.toggle("on-light", !!under && !under.matches(".hero, .dark, .strip, .foot") && !menu.classList.contains("open"));
}
let lastY = window.scrollY;
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 8);
  tone();
  if (y > 200 && y > lastY + 4 && !menu.classList.contains("open") && !header.contains(document.activeElement)) header.classList.add("hide");
  else if (y < lastY - 4 || y < 200) header.classList.remove("hide");
  lastY = y;
};
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", tone);
onScroll();

/* 3. GAMLA LÄNKAR (#priser, #contact ...) från när allt låg på en sida */
const OLD = SV ? { priser: "priser", om: "om", fragor: "kontakt", kontakt: "kontakt" }
  : { pricing: "pricing", about: "about", faq: "contact", contact: "contact" };
const moved = OLD[location.hash.slice(1)];
if (moved && document.body.classList.contains("p-home")) location.replace(moved + ".html");

/* 4. FÖRVALT PAKET: knapparna på prissidan länkar till kontaktsidan med ?paket=Standard */
const plan = new URLSearchParams(location.search).get("paket");
if ($("#package") && plan) {
  const o = [...$("#package").options].find((x) => x.value === plan || x.dataset.plan === plan);
  if (o) o.selected = true;
}

/* 5. KONTAKTFORMULÄR
   Sidan har ingen egen server, så meddelandet skickas via tjänsten Web3Forms (web3forms.com)
   som mejlar det vidare. Nyckeln nedan (access key) pekar på din mejladress, så själva
   adressen syns inte någonstans i koden. Nyckeln är inte hemlig: den kan bara skicka mejl till dig.
   Ny nyckel? Skapa den på web3forms.com och byt ut den här. */
const ENDPOINT = "https://api.web3forms.com/submit";
const ACCESS_KEY = "0f02a844-bc3e-47c6-8a46-c74043cc2d57";
const form = $("#contact-form");
if (form) {
const rules = {
  name: (el) => el.value.trim().length >= 2 ? "" : T.name,
  email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) ? "" : T.email,
  message: (el) => el.value.trim().length >= 10 ? "" : T.msg
};
function check(el) {
  const msg = rules[el.name](el);
  el.closest(".f").querySelector(".err").textContent = msg;
  el.setAttribute("aria-invalid", msg ? "true" : "false");
  return !msg;
}
const required = Object.keys(rules).map((n) => form.elements[n]);
required.forEach((el) => {
  el.addEventListener("blur", () => check(el));
  el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); });
});
const status = $("#form-status");
const sendBtn = form.querySelector('button[type="submit"]');

function showFailed() {
  status.className = "st bad";
  status.textContent = T.failed;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = required.filter((el) => !check(el));
  if (bad.length) { status.className = "st bad"; status.textContent = T.fix; bad[0].focus(); return; }

  const v = (n) => form.elements[n].value.trim();
  // Fältnamnen blir rubriker i mejlet du får. "email" blir svarsadress automatiskt.
  const data = {
    [T.labels[0]]: v("name"),
    email: v("email"),
    [T.labels[2]]: v("company") || "–",
    [T.labels[3]]: v("package"),
    [T.labels[4]]: v("message"),
    access_key: ACCESS_KEY,
    subject: T.subject + (v("company") ? " – " + v("company") : ""),
    from_name: "AvW Design",
    botcheck: form.elements.botcheck.value // dolt fält: fylls bara i av spambottar
  };

  sendBtn.disabled = true;
  status.className = "st";
  status.textContent = T.sending;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || String(json.success) !== "true") throw new Error(json.message || res.status);
    form.reset();
    required.forEach((el) => el.removeAttribute("aria-invalid"));
    status.className = "st good";
    status.textContent = T.thanks;
  } catch (err) {
    showFailed();
  } finally {
    sendBtn.disabled = false;
  }
});

}

/* 6. ÅRTAL */
$$(".y").forEach((e) => (e.textContent = new Date().getFullYear()));

/* 7. HERO-EFFEKTER: ljuskägla som följer musen och lätt 3D-lutning.
   Bara på datorer med mus, och aldrig om besökaren har valt "minska rörelse". */
const hero = $(".hero"); // startsidans hero eller undersidans topp
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (hero && fine && !calm) {
  const devices = $(".devices");
  let raf = 0;
  hero.addEventListener("pointermove", (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      hero.style.setProperty("--mx", x + "px");
      hero.style.setProperty("--my", y + "px");
      hero.style.setProperty("--fx-on", "1");
      if (devices) {
        const d = devices.getBoundingClientRect();
        const nx = (e.clientX - (d.left + d.width / 2)) / r.width;   // ca -0.5 … 0.5
        const ny = (e.clientY - (d.top + d.height / 2)) / r.height;
        devices.style.setProperty("--ry", (nx * 16).toFixed(2) + "deg");
        devices.style.setProperty("--rx", (-ny * 12).toFixed(2) + "deg");
      }
    });
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.setProperty("--fx-on", "0");
    if (devices) { devices.style.setProperty("--rx", "0deg"); devices.style.setProperty("--ry", "0deg"); }
  });
}


/* 8. PARTIKELNÄT i heron: prickar som rör sig och binds ihop med linjer,
   och dras mot muspekaren. Pausas när heron inte syns eller fliken är dold.
   Vid "minska rörelse" ritas en stilla bild. */
const fxBox = $(".hero-fx");
if (hero && fxBox) {
  const cv = document.createElement("canvas");
  cv.className = "hero-net";
  fxBox.appendChild(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, pts = [], mouse = null, onScreen = true, running = false;

  const build = () => {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(85, Math.max(28, (W * H) / 20000)));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const L = 140;
    for (const p of pts) {
      if (!calm) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        if (mouse) { // dras svagt mot musen
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < 220 && d > 1) { p.x += dx / d * 0.35; p.y += dy / d * 0.35; }
        }
      }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < L) {
          ctx.strokeStyle = "rgba(255,154,77," + ((1 - d / L) * 0.32).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (mouse) {
        const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (d < 200) {
          ctx.strokeStyle = "rgba(255,190,140," + ((1 - d / 200) * 0.6).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(255,214,180,.75)";
      ctx.beginPath(); ctx.arc(a.x, a.y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  };

  const loop = () => {
    if (!onScreen || document.hidden || calm) { running = false; return; }
    draw();
    requestAnimationFrame(loop);
  };
  const start = () => { if (!running && !calm) { running = true; requestAnimationFrame(loop); } };

  build(); draw(); start();
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, 200); });
  document.addEventListener("visibilitychange", start);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; start(); }).observe(hero);
  }
  if (fine) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    hero.addEventListener("pointerleave", () => { mouse = null; });
  }
}

/* 9. SKÄRMARNA I HERON visar mina fem demosidor i tur och ordning.
   Webbläsaren och mobilen (de bakre korten togs bort 2026-12-17) tar var sin plats
   i en rullande kö, så samma sida syns aldrig på två skärmar samtidigt.
   Adressen "skrivs" in i webbläsaren. Stängs av vid "minska rörelse". */
const shot = $(".devices .browser img");
const bar = $(".hero .browser-bar em");
const back1 = $(".hero .s1 img");
const back2 = $(".hero .s2 img");
const mob = $(".hero .phone img");
if (shot && bar && mob && !calm) {
  const dir = shot.getAttribute("src").replace(/[^/]*$/, "");
  // [adress, datorbild, mobilbild, namn, beskrivning]
  const sites = [
    ["norrby-bilservice", "norrby-bilservice.jpg", "norrby-mobil.jpg", "Norrby Bilservice", SV ? "startsida med bokning via registreringsnummer" : "home page with booking by licence plate"],
    ["ryden-bygg", "ryden-bygg.jpg", "ryden-mobil.jpg", "Rydén Bygg", SV ? "grön startsida om renoveringar" : "green home page about renovations"],
    ["tassbo-hunddagis", "tassbo-hunddagis.jpg", "tassbo-mobil.jpg", "Tassbo Hunddagis", SV ? "sandfärgad startsida med två hundar" : "sand-coloured home page with two dogs"],
    ["urbancuts", "urban-cuts.jpg", "urban-mobil.jpg", "Urban Cuts", SV ? "mörk startsida för en barberare" : "dark home page for a barber shop"],
    ["vvskungarna", "vvskungarna.jpg", "vvs-mobil.jpg", "VVS KUNGARNA", SV ? "ljusblå startsida om ventilation och VVS" : "light blue home page about ventilation and plumbing"],
    ["sodra-ik", "sodra-ik.jpg", "sodra-mobil.jpg", "Södra IK", SV ? "kvällsarena med strålkastare för en fotbollsklubb" : "floodlit match-night stadium for a football club"],
    ["penselverket-maleri", "penselverket.jpg", "penselverket-mobil.jpg", "Penselverket Måleri", SV ? "helbild och penseldrag för en målerifirma" : "full-width photo and brushstroke for a painting company"],
    ["tidvatten-restaurang", "tidvatten.jpg", "tidvatten-mobil.jpg", "Tidvatten", SV ? "mörk restaurangsida med loggan i mitten" : "dark restaurant site with a centred logo"],
  ];
  // Ladda alla bilder i förväg så bytet går mjukt
  sites.forEach((x) => { new Image().src = dir + x[1]; new Image().src = dir + x[2]; });
  const host = "avwdesign.github.io/";
  const at = (n) => sites[n % sites.length];
  let k = 0; // webbläsaren visar sites[k], kort 1 k+1, kort 2 k+2, mobilen k+3
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ready = (im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve());
  // Mjukt byte: en kopia med den nya bilden läggs exakt ovanpå och tonar in.
  // Först när den nya bilden är helt färdig byts originalet och kopian tas bort,
  // så skärmen är aldrig tom eller vit.
  const crossfade = async (img, src, alt) => {
    const pre = new Image(); pre.src = src;
    await ready(pre);
    const g = img.cloneNode();
    g.className = "ghost"; g.alt = ""; g.src = src;
    g.style.left = img.offsetLeft + "px"; g.style.top = img.offsetTop + "px";
    g.style.width = img.offsetWidth + "px"; g.style.height = img.offsetHeight + "px";
    img.after(g);
    await ready(g);
    requestAnimationFrame(() => g.classList.add("in"));
    await wait(650);
    img.src = src; if (alt) img.alt = alt;
    await ready(img);
    g.remove();
  };
  const next = async () => {
    k = (k + 1) % sites.length;
    const [path] = at(k);
    bar.classList.add("typing");
    let t = bar.textContent;
    while (t.length > host.length) { t = t.slice(0, -1); bar.textContent = t; await wait(22); }
    for (const ch of path) { t += ch; bar.textContent = t; await wait(55); }
    bar.classList.remove("typing");
    await Promise.all([
      crossfade(shot, dir + at(k)[1], at(k)[3] + ": " + at(k)[4]),
      back1 && crossfade(back1, dir + at(k + 1)[1]),
      back2 && crossfade(back2, dir + at(k + 2)[1]),
      crossfade(mob, dir + at(k + 3)[2], at(k + 3)[3] + (SV ? " i en mobil" : " on a phone")),
    ]);
  };
  let busy = false;
  setInterval(async () => {
    if (busy || document.hidden) return;
    busy = true; try { await next(); } finally { busy = false; }
  }, 12000); // lugnt tempo: minst 10 s mellan byten
}

/* 10. BENTO-TJÄNSTER: kanten lyser svagt där musen är (bara med mus, inte vid "minska rörelse") */
if (fine && !calm) {
  document.querySelectorAll(".bx").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--x", e.clientX - r.left + "px");
      b.style.setProperty("--y", e.clientY - r.top + "px");
    });
  });
}
