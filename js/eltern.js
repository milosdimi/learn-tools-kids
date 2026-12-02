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
  if (!confirm("Wirklich alle Sterne löschen? Dann sind auch das Sticker-Album und die Tage-Serie wieder leer. Das kann man nicht rückgängig machen.")) return;
  Fun.resetStars();
  showStars();
  const msg = document.getElementById("resetMessage");
  msg.textContent = "Alle Sterne wurden gelöscht.";
  msg.className = "message";
});
