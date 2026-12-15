// =========================================================
// AVW DESIGN – FUNKTIONER (samma fil för engelska och svenska)
// 1. Mobilmeny  2. Sidhuvud vid scroll  3. Gamla länkar  4. Förvalt paket
// 5. Kontaktformulär (Web3Forms)  6. Årtal  7. Bildbyte i heron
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
function setMenu(open) { menu.classList.toggle("open", open); tg.setAttribute("aria-expanded", open); }
tg.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); tg.focus(); } });
document.addEventListener("click", (e) => { if (menu.classList.contains("open") && !header.contains(e.target)) setMenu(false); });
window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

/* 2. SIDHUVUD VID SCROLL */
// Menyn göms när man scrollar nedåt och kommer tillbaka direkt när man scrollar uppåt
let lastY = window.scrollY;
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 8);
  if (y > 200 && y > lastY + 4 && !menu.classList.contains("open") && !header.contains(document.activeElement)) header.classList.add("hide");
  else if (y < lastY - 4 || y < 200) header.classList.remove("hide");
  lastY = y;
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* 3. GAMLA LÄNKAR (#priser, #contact ...) från när allt låg på en sida */
const OLD = SV ? { arbeten: "arbeten", priser: "priser", process: "om", om: "om", fragor: "kontakt", kontakt: "kontakt" }
  : { work: "work", pricing: "pricing", process: "about", about: "about", faq: "contact", contact: "contact" };
const moved = OLD[location.hash.slice(1)];
if (moved && document.body.classList.contains("p-home")) location.replace(moved + ".html");

/* 4. FÖRVALT PAKET: knapparna på prissidan länkar till kontaktsidan med ?paket=Standard */
const plan = new URLSearchParams(location.search).get("paket");
if ($("#package") && ["Start", "Standard", "Premium"].includes(plan)) $("#package").value = plan;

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

/* 7. HERON visar demosidorna i tur och ordning, en lugn övertoning var 10:e sekund.
   Pausas när musen eller fokus är på bilden. Stängs av vid "minska rörelse".
   Ny demosida? Lägg till en rad: [adress, datorbild, mobilbild, namn] */
const show = $("#show");
if (show && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const sites = [
    ["norrby-bilservice", "norrby-bilservice", "norrby-mobil", "Norrby Bilservice"],
    ["tassbo-hunddagis", "tassbo-hunddagis", "tassbo-mobil", "Tassbo Hunddagis"],
    ["ryden-bygg", "ryden-bygg", "ryden-mobil", "Rydén Bygg"],
    ["urbancuts", "urban-cuts", "urban-mobil", "Urban Cuts"],
    ["vvskungarna", "vvskungarna", "vvs-mobil", "VVS KUNGARNA"],
    ["sodra-ik", "sodra-ik", "sodra-mobil", "Södra IK"]
  ];
  const big = show.querySelector(".big"), mob = show.querySelector(".mob"), cap = show.querySelector(".cap b");
  const dir = big.querySelector("img").getAttribute("src").replace(/[^/]*$/, "");
  const load = async (src, alt) => {
    const img = big.querySelector("img").cloneNode();
    img.removeAttribute("fetchpriority"); img.src = dir + src + ".jpg"; img.alt = alt; img.className = "in";
    await img.decode();
    return img;
  };
  // Den nya bilden läggs ovanpå och tonar in, så rutan aldrig blir tom
  const fade = (box, img) => {
    const cur = box.querySelector("img");
    box.append(img); img.offsetWidth; img.classList.add("on");
    setTimeout(() => { cur.remove(); img.className = ""; }, 1300);
  };
  let k = 0;
  setInterval(async () => {
    if (document.hidden || show.matches(":hover, :focus-within")) return;
    const n = (k + 1) % sites.length, [path, d, m, name] = sites[n];
    try {
      const [a, b] = await Promise.all([load(d, name), load(m, "")]);
      fade(big, a); fade(mob, b);
    } catch { return; }
    k = n; big.href = "https://avwdesign.github.io/" + path + "/"; cap.textContent = name;
  }, 10000);
}
