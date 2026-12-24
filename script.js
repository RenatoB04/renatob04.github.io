const ACCESS_KEY = "ca297013-a602-4b65-8109-bd0b444cff68";

const root = document.documentElement;
const themeBtn = document.getElementById("theme");
const label = () => themeBtn.textContent = root.dataset.theme === "light" ? "Dark mode" : "Light mode";
function toggleTheme() {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
  label();
}
themeBtn.addEventListener("click", () => document.startViewTransition ? document.startViewTransition(toggleTheme) : toggleTheme());
label();

document.getElementById("year").textContent = new Date().getFullYear();

const form = document.getElementById("form");
const status = document.getElementById("status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (ACCESS_KEY.startsWith("COLOCA")) {
    status.textContent = "The form isn’t set up yet. Please reach me on LinkedIn.";
    return;
  }
  const button = form.querySelector("button");
  button.disabled = true;
  status.textContent = "Sending…";
  const data = new FormData(form);
  data.append("access_key", ACCESS_KEY);
  data.append("subject", "New message from your website");
  try {
    const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    form.reset();
    status.textContent = "Message sent. Thank you!";
  } catch (error) {
    status.textContent = "Your message wasn’t sent. Try again or reach me on LinkedIn.";
  } finally {
    button.disabled = false;
  }
});

const $ = (id) => document.getElementById(id);
const go = (id) => $(id).scrollIntoView();
const open = (url) => window.open(url, "_blank", "noopener");
const commands = {
  help: "whoami  stack  now  projects  experience  contact  github  linkedin  theme  clear\n(some commands are not listed)",
  whoami: "Paulo Bastos, software engineering student.\nBarcelos, Portugal.",
  stack: "backend  C#, ASP.NET Core, EF Core, SQL Server\nai       Dify, document extraction\ngames    Unity, Netcode, Photon\ntools    Git, Firebase, OpenCV",
  now: "AI document pipelines for a textile ERP @ Macwin\nKubernetes and agentic dataviz @ IPCA (MSc)",
  projects: "Lesto   last-mile delivery, .NET services\nPVD     LangGraph agents for dataviz",
  "sudo hire paulo": "Permission granted. Type contact."
};
const actions = {
  experience: () => go("experience"),
  contact: () => go("contact"),
  github: () => open("https://github.com/RenatoB04"),
  linkedin: () => open("https://www.linkedin.com/in/renatob04/"),
  theme: toggleTheme
};
const out = $("out");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
const history = [];
let at = 0, queue = Promise.resolve();
async function type(el, text, speed) {
  for (const ch of text) {
    el.append(ch);
    out.scrollTop = out.scrollHeight;
    await wait(speed);
  }
}
function run(raw) {
  const name = raw.trim().toLowerCase();
  if (!name) return;
  at = history.push(name);
  queue = queue.then(async () => {
    if (name === "clear") return out.textContent = "";
    $("term").classList.add("busy");
    const prompt = document.createElement("b");
    out.append(prompt);
    await type(prompt, "$ " + name, 35);
    const known = Object.hasOwn(commands, name) || Object.hasOwn(actions, name);
    const text = Object.hasOwn(commands, name) ? commands[name] : known ? "opening…" : "command not found. Try help";
    out.append("\n");
    await type(out, text + "\n\n", 8);
    $("term").classList.remove("busy");
    if (Object.hasOwn(actions, name)) actions[name]();
  });
}
$("termform").addEventListener("submit", (e) => { e.preventDefault(); run($("cmd").value); $("cmd").value = ""; });
$("cmd").addEventListener("keydown", (e) => {
  const input = e.target;
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    at = Math.max(0, Math.min(history.length, at + (e.key === "ArrowUp" ? -1 : 1)));
    input.value = history[at] || "";
  }
  if (e.key === "Tab" && input.value) {
    const match = [...Object.keys(commands), ...Object.keys(actions)].find((c) => c.startsWith(input.value.toLowerCase()));
    if (match && match !== input.value) { e.preventDefault(); input.value = match; }
  }
});
document.querySelectorAll("[data-cmd]").forEach((b) => b.onclick = () => run(b.dataset.cmd));
run("whoami");

const node = (n) => document.querySelector(`[data-n="${n}"]`);
let speed = 1;
$("speed").onclick = (e) => { speed = speed === 1 ? 2 : 1; e.currentTarget.textContent = `Speed: ${speed}x`; };
const pause = (ms) => new Promise((r) => setTimeout(r, ms / speed));
function show_json(data) {
  $("json").innerHTML = JSON.stringify(data, null, 2)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/("[^"]*")(:)?|\b(true|false|null|\d+(\.\d+)?)\b/g, (m, str, colon) => str ? `<span class="${colon ? "k" : "s"}">${str}</span>${colon || ""}` : `<span class="s">${m}</span>`);
  $("json").parentElement.scrollTop = $("json").parentElement.scrollHeight;
}
const details = {
  in: ["           sha256 checksum computed, not a duplicate", "           job queued, worker #2 picked it up"],
  class: ["           confidence 0.98", "           route: order extraction template"],
  ocr: ["           page 1/2 done", "           page 2/2 done, tables detected"],
  qr: ["           reference checked against page header"],
  llm: ["           header: number, dates, currency", "           parties: client, supplier", "           sizes normalised to S/M/L"],
  valid: ["           required fields and types checked", "           line quantities compared with totals"],
  human: ["           change saved to the audit trail"],
  erp: ["           POST /orders 201 Created", "           job closed, ready for the next file"]
};
let clock = 0;
async function step(n, caption, message, state = "done", data) {
  node(n).className = "on";
  $("caption").textContent = caption;
  await pause(1100);
  clock += 0.4;
  node(n).className = state;
  const extra = state === "error" ? ["           flagged, see next step"] : details[n];
  for (const line of [`${clock.toFixed(1).padStart(4)}s  ${message}`, ...extra]) {
    $("log").append(line + "\n");
    $("log").scrollTop = $("log").scrollHeight;
    await pause(220);
  }
  if (data) show_json(data);
  await pause(900);
}
const runners = document.querySelectorAll("[data-run]");
runners.forEach((button) => button.onclick = async () => {
  const bad = button.dataset.run === "scan";
  runners.forEach((b) => b.disabled = true);
  document.querySelectorAll(".nodes li").forEach((li) => li.className = "");
  $("log").textContent = "$ pipeline run purchase_order.pdf\n\n";
  clock = 0;
  const data = { schemaVersion: "1.0", source: { file: "purchase_order.pdf", pages: 2, textLayer: !bad } };
  show_json(data);
  await step("in", "The PDF arrives and is queued.", "[ingest]   file received, 2 pages", "done", data);
  data.documentType = "purchase_order";
  await step("class", "A model decides what kind of document this is.", "[classify] purchase_order", "done", data);
  if (bad) await step("ocr", "It is a scan with no text, so OCR reads the image.", "[ocr]      text recovered from images");
  else node("ocr").className = "skip";
  data.qr = bad ? null : { reference: "PO-1042", verified: true };
  await step("qr", bad ? "The QR code is damaged. The pipeline carries on without it." : "The QR code gives a trusted reference.", bad ? "[qr]       unreadable" : "[qr]       PO-1042 decoded", bad ? "error" : "done", data);
  data.order = { number: "PO-1042", issued: "2027-01-20", delivery: "2027-03-15", currency: "EUR" };
  data.client = { name: "Example Textiles", country: "PT" };
  data.supplier = { name: "Sample Knitwear", country: "PT" };
  data.lines = [
    { sku: "TS-001", description: "Organic cotton tee", colour: "navy", sizes: { S: 200, M: 500, L: 500 }, quantity: bad ? null : 1200, unitPrice: 4.5 },
    { sku: "HD-014", description: "Fleece hoodie", colour: "grey", sizes: { M: 150, L: 150 }, quantity: 300, unitPrice: 11 }
  ];
  data.totals = { quantity: bad ? null : 1500, amount: bad ? null : 8700 };
  await step("llm", "An LLM maps the content to one schema, whatever the layout.", "[llm]      2 order lines extracted", "done", data);
  if (bad) {
    await step("valid", "Validation catches a missing quantity.", "[validate] lines[0].quantity is null", "error");
    data.lines[0].quantity = 1200;
    data.totals = { quantity: 1500, amount: 8700 };
    data.review = { required: true, fields: ["lines[0].quantity"] };
    await step("llm", "Only the table region is extracted again.", "[retry]    quantity recovered: 1200", "done", data);
  }
  data.validation = { schema: "ok", totalsMatch: true };
  await step("valid", "Types, required fields and totals are checked.", "[validate] schema ok, totals match", "done", data);
  if (bad) {
    data.review = { required: false, fields: ["lines[0].quantity"], status: "approved" };
    await step("human", "A person confirms the recovered value (simulated).", "[review]   approved", "done", data);
  } else node("human").className = "skip";
  data.erp = { status: "synced", recordId: "DEMO-0001" };
  await step("erp", "Done: the order is in the ERP.", "[erp]      record created ✓", "done", data);
  $("log").append(`\n--- run complete: ${bad ? "1 issue found and resolved" : "0 issues"}\n$ waiting for next file…\n`);
  $("log").scrollTop = $("log").scrollHeight;
  runners.forEach((b) => b.disabled = false);
});

const palette = $("palette"), search = $("search");
const items = ["now", "pipeline", "experience", "projects", "education", "contact", "github", "linkedin", "theme"];
function list() {
  $("results").replaceChildren(...items.filter((i) => i.includes(search.value.toLowerCase())).map((name) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.onclick = () => { palette.close(); actions[name] ? actions[name]() : go(name); };
    li.append(b);
    return li;
  }));
}
function show() { if (palette.open) return palette.close(); search.value = ""; list(); palette.showModal(); }
$("cmdk").onclick = show;
search.oninput = list;
search.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); $("results").querySelector("button")?.click(); } };
palette.onclick = (e) => { if (e.target === palette) palette.close(); };
addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); show(); } });

addEventListener("pointerdown", (e) => {
  const b = e.target.closest("button, .btn");
  if (!b) return;
  const r = b.getBoundingClientRect(), dot = document.createElement("span");
  dot.className = "ripple";
  dot.style.left = e.clientX - r.left + "px";
  dot.style.top = e.clientY - r.top + "px";
  b.append(dot);
  dot.onanimationend = () => dot.remove();
});
document.querySelectorAll(".card, article").forEach((card) => card.onpointermove = (e) => {
  const r = card.getBoundingClientRect();
  card.style.setProperty("--x", e.clientX - r.left + "px");
  card.style.setProperty("--y", e.clientY - r.top + "px");
});
const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (en.isIntersecting) { en.target.classList.add("shown"); seen.unobserve(en.target); }
}));
document.querySelectorAll("section:not(.hero) h2, .card, article, .timeline > li, .rows > div, #form").forEach((el) => { el.classList.add("reveal"); seen.observe(el); });
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("progress").style.transform = `scaleX(${max ? scrollY / max : 0})`;
  let current;
  document.querySelectorAll("main section[id]").forEach((s) => { if (s.getBoundingClientRect().top < innerHeight / 3) current = s.id; });
  document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("active", a.hash === "#" + current));
}, { passive: true });

const menu = $("menu"), burger = $("burger");
function setMenu(open) {
  menu.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.textContent = open ? "Close" : "Menu";
}
burger.onclick = () => setMenu(!menu.classList.contains("open"));
menu.onclick = (e) => { if (e.target.closest("a")) setMenu(false); };
addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
console.log("Reading the source? Good instinct. github.com/RenatoB04");
