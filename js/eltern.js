// ---------- Elternbereich ----------
// Einstellungen und Sterne. Alles bleibt auf diesem Gerät (localStorage).

const GAMES = [
  { key: "tagesmix",    icon: "🎲", name: "Tagesmix" },
  { key: "silben",      icon: "👏", name: "Silben" },
  { key: "artikel",     icon: "🏷️", name: "der, die, das" },
  { key: "reime",       icon: "🎵", name: "Reime" },
  { key: "wortarten",   icon: "🔤", name: "Wortarten" },
  { key: "uhr",         icon: "🕐", name: "Uhr" },
  { key: "kalender",    icon: "📅", name: "Kalender" },
  { key: "einmaleins",  icon: "✖️", name: "Einmaleins" },
  { key: "hunderter",   icon: "💯", name: "Hunderterfeld" },
  { key: "geld",        icon: "💶", name: "Geld" },
  { key: "meterstab",   icon: "📏", name: "Meterstab" },
  { key: "thermometer", icon: "🌡️", name: "Thermometer" },
  { key: "kaltwarm",    icon: "🧊", name: "Kalt oder warm?" },
  { key: "verkehr",     icon: "🚦", name: "Verkehrszeichen" },
  { key: "kompass",     icon: "🧭", name: "Kompass" },
  { key: "tiere",       icon: "🐄", name: "Tiere am Bauernhof" },
  { key: "erdteile",    icon: "🌍", name: "Erdteile" }
];

// ---------- Sperre ----------
// Zweistellig mal einstellig (z. B. 23 × 7) – das lernt man erst ab der 3. Klasse.
const gateA = 12 + Math.floor(Math.random() * 18);   // 12 bis 29
const gateB = 3 + Math.floor(Math.random() * 7);     // 3 bis 9
const gateInput = document.getElementById("gateInput");
const gateMessage = document.getElementById("gateMessage");

document.getElementById("gateTask").textContent = `${gateA} × ${gateB} =`;

document.getElementById("gateForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (parseInt(gateInput.value, 10) === gateA * gateB) {
    document.getElementById("gate").classList.add("hidden");
    document.getElementById("settingsArea").classList.remove("hidden");
    showSettings();
    showLearn();
    showStars();
  } else {
    gateMessage.textContent = "Das stimmt leider nicht.";
    gateMessage.className = "message wrong";
    gateInput.value = "";
  }
});

// ---------- Schalter ----------
function showSettings() {
  const s = Fun.settings();
  document.querySelectorAll(".switch").forEach((box) => {
    box.checked = !!s[box.dataset.setting];
  });
}

document.querySelectorAll(".switch").forEach((box) => {
  box.addEventListener("change", () => {
    Fun.saveSettings({ [box.dataset.setting]: box.checked });
  });
});

document.getElementById("voiceTest").addEventListener("click", () => {
  if (Fun.hasVoice()) {
    Fun.speak("Hallo! So klingt das Vorlesen.");
  } else {
    document.getElementById("noVoice").classList.remove("hidden");
  }
});

// ---------- Lernstand: Wo hakt es, was klappt? ----------
const MIN_TASKS = 5;

function learnRow(e, kind) {
  const g = GAMES.find((x) => x.key === e.game) || { icon: "🎮", name: e.game };
  const pct = Math.round(e.ok / e.n * 100);
  return `<div class="learn-row ${kind}">
    <span class="learn-name">${g.icon} <b>${g.name}</b> · ${e.topic}</span>
    <span class="learn-bar"><i style="width:${pct}%"></i></span>
    <span class="learn-num">${e.ok} von ${e.n}</span>
    <a class="learn-link" href="${e.game}.html">Üben ➜</a>
  </div>`;
}

function showLearn() {
  const data = Fun.learnData();
  const entries = [];
  for (const game in data) {
    for (const topic in data[game]) {
      const s = data[game][topic];
      const ok = [...s].filter((c) => c === "1").length;
      if (s.length >= MIN_TASKS) entries.push({ game, topic, ok, n: s.length, rate: ok / s.length });
    }
  }
  const box = document.getElementById("learnBox");
  if (entries.length === 0) {
    box.innerHTML = `<p class="learn-empty">Noch zu wenig geübt. Nach ein paar Runden steht hier, was schon gut klappt und wo es noch hakt.</p>`;
    return;
  }
  const weak = entries.filter((e) => e.rate < 0.7).sort((a, b) => a.rate - b.rate || b.n - a.n).slice(0, 6);
  const good = entries.filter((e) => e.rate >= 0.85).sort((a, b) => b.rate - a.rate || b.n - a.n).slice(0, 6);
  box.innerHTML = `
    <h3 class="learn-title weak">🧩 Hier hakt es noch</h3>
    ${weak.length ? weak.map((e) => learnRow(e, "weak")).join("") : `<p class="learn-empty">Zurzeit hakt es nirgends – super! 👍</p>`}
    <h3 class="learn-title good">🌟 Das klappt schon super</h3>
    ${good.length ? good.map((e) => learnRow(e, "good")).join("") : `<p class="learn-empty">Noch nichts mit 85 % oder mehr – weiter üben!</p>`}`;
}

// ---------- Sterne ----------
function showStars() {
  const stars = Fun.stars();
  let sum = 0;
  const rows = GAMES.map((g) => {
    const n = stars[g.key] || 0;
    sum += n;
    return `<tr><td>${g.icon} ${g.name}</td><td>⭐ ${n}</td></tr>`;
  });
  rows.push(`<tr class="sum"><td>Zusammen</td><td>⭐ ${sum}</td></tr>`);
  const s = Fun.serie();
  rows.push(`<tr><td>🔥 Tage-Serie jetzt</td><td>${s.current} ${s.current === 1 ? "Tag" : "Tage"}</td></tr>`);
  rows.push(`<tr><td>🏅 Längste Serie</td><td>${s.best} ${s.best === 1 ? "Tag" : "Tage"}</td></tr>`);
  rows.push(`<tr><td>🗂️ Sticker im Album</td><td>${Fun.stickerCount()} von ${Fun.STICKERS.length}</td></tr>`);
  document.getElementById("starTable").innerHTML = rows.join("");
}

document.getElementById("resetStars").addEventListener("click", () => {
  if (!confirm("Wirklich alle Sterne löschen? Dann sind auch das Sticker-Album, die Tage-Serie und der Lernstand wieder leer. Das kann man nicht rückgängig machen.")) return;
  Fun.resetStars();
  showStars();
  showLearn();
  const msg = document.getElementById("resetMessage");
  msg.textContent = "Alle Sterne wurden gelöscht.";
  msg.className = "message";
});
