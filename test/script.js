// =========================================================
// AvW Design – TESTVERSION, funktioner (engelska + svenska)
// 1 Meny  2 Aktiv menylänk  3 Skärmarna i heron  4 Karusellen  5 Paketknappar  6 Kontaktformulär  7 Årtal
// Hälften så mycket kod som förut: inga partiklar eller mus-effekter.
// =========================================================
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const SV = document.documentElement.lang === "sv";
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const T = SV ? {
  name: "Skriv ditt namn.", email: "Skriv en e-postadress, till exempel namn@foretag.se.", msg: "Berätta lite om projektet (minst 10 tecken).",
  fix: "Kontrollera de markerade fälten.", sending: "Skickar …", thanks: "Tack! Ditt meddelande är skickat. Jag svarar oftast inom en dag.",
  failed: "Det gick inte att skicka just nu. Försök igen om en liten stund.", subject: "Ny förfrågan från hemsidan",
  labels: ["Namn", "E-post", "Företag/webbplats", "Paket", "Meddelande"]
} : {
  name: "Please enter your name.", email: "Please enter an email address, e.g. name@company.com.", msg: "Tell me a little about the project (at least 10 characters).",
  fix: "Please check the highlighted fields.", sending: "Sending …", thanks: "Thank you! Your message has been sent. I usually reply within a day.",
  failed: "The message could not be sent right now. Please try again in a moment.", subject: "New enquiry from the website",
  labels: ["Name", "Email", "Company/website", "Package", "Message"]
};

/* 1. Meny */
const header = $("header.site"), tg = $(".tg"), menu = $("#menu");
const setMenu = (open) => { menu.classList.toggle("open", open); tg.setAttribute("aria-expanded", open); };
tg.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); tg.focus(); } });

/* 2. Aktiv menylänk */
const links = $$("#menu a");
const io = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (!en.isIntersecting) return;
  links.forEach((l) => l.getAttribute("href") === "#" + en.target.id ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => io.observe(s));

/* 3. Skärmarna i heron byter demosida lugnt (tona över, aldrig en tom ruta) */
const SITES = [
  ["norrby-bilservice", "norrby-mobil", "norrby-bilservice"],
  ["sodra-ik", "sodra-mobil", "sodra-ik"],
  ["ryden-bygg", "ryden-mobil", "ryden-bygg"],
  ["urban-cuts", "urban-mobil", "urbancuts"],
  ["tassbo-hunddagis", "tassbo-mobil", "tassbo-hunddagis"],
  ["vvskungarna", "vvs-mobil", "vvskungarna"]
];
const IMG = SV ? "../../images/" : "../images/";
function swap(screen, src) {
  const imgs = screen.querySelectorAll("img");
  const front = [...imgs].find((i) => !i.classList.contains("out")), back = front === imgs[0] ? imgs[1] : imgs[0];
  const pre = new Image();
  pre.onload = () => { back.src = src; requestAnimationFrame(() => { back.classList.remove("out"); front.classList.add("out"); }); };
  pre.src = src;
}
const bScreen = $(".browser .screen"), pScreen = $(".phone .screen"), url = $(".bar em"), cap = $("#shot-link");
if (bScreen && !calm) {
  let n = 0;
  setInterval(() => {
    if (document.hidden) return;
    n = (n + 1) % SITES.length;
    const [d, m, path] = SITES[n];
    swap(bScreen, IMG + d + ".jpg");
    swap(pScreen, IMG + SITES[(n + 3) % SITES.length][1] + ".jpg"); // mobilen visar en annan sida än datorn
    url.textContent = "avwdesign.github.io/" + path;
    if (cap) cap.href = "https://avwdesign.github.io/" + path + "/";
  }, 6500);
}

/* 4. Karusellen med arbeten: pilknappar */
const track = $(".track"), prev = $("#prev"), next = $("#next");
if (track && prev) {
  const step = () => track.querySelector("li").offsetWidth + 22;
  prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: calm ? "auto" : "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: calm ? "auto" : "smooth" }));
  const upd = () => { prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8; };
  track.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
}

/* 5. Paketknappar väljer paket i formuläret */
$$("[data-plan]").forEach((a) => a.addEventListener("click", () => { $("#package").value = a.dataset.plan; }));

/* 6. Kontaktformulär (skickas via Web3Forms, se kommentarer i huvudsidans script.js) */
const ENDPOINT = "https://api.web3forms.com/submit";
const ACCESS_KEY = "0f02a844-bc3e-47c6-8a46-c74043cc2d57";
const form = $("#contact-form");
const rules = {
  name: (el) => el.value.trim().length >= 2 ? "" : T.name,
  email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) ? "" : T.email,
  message: (el) => el.value.trim().length >= 10 ? "" : T.msg
};
const check = (el) => { const m = rules[el.name](el); el.closest(".f").querySelector(".err").textContent = m; el.setAttribute("aria-invalid", m ? "true" : "false"); return !m; };
const required = Object.keys(rules).map((n) => form.elements[n]);
required.forEach((el) => { el.addEventListener("blur", () => check(el)); el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); }); });
const status = $("#form-status"), sendBtn = form.querySelector('button[type="submit"]');
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = required.filter((el) => !check(el));
  if (bad.length) { status.className = "st bad"; status.textContent = T.fix; bad[0].focus(); return; }
  const v = (n) => form.elements[n].value.trim();
  const data = {
    [T.labels[0]]: v("name"), email: v("email"), [T.labels[2]]: v("company") || "–", [T.labels[3]]: v("package"), [T.labels[4]]: v("message"),
    access_key: ACCESS_KEY, subject: T.subject + (v("company") ? " – " + v("company") : ""), from_name: "AvW Design", botcheck: form.elements.botcheck.value
  };
  sendBtn.disabled = true; status.className = "st"; status.textContent = T.sending;
  try {
    const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || String(json.success) !== "true") throw new Error(json.message || res.status);
    form.reset(); required.forEach((el) => el.removeAttribute("aria-invalid"));
    status.className = "st good"; status.textContent = T.thanks;
  } catch (err) { status.className = "st bad"; status.textContent = T.failed; }
  finally { sendBtn.disabled = false; }
});

/* 7. Årtal */
$$(".y").forEach((e) => (e.textContent = new Date().getFullYear()));
