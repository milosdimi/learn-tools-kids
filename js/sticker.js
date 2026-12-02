// =========================================================
// Sticker-Album: Für je 10 Sterne gibt es einen Sticker.
// Die Sticker-Liste steht in js/shared/fun.js (Fun.STICKERS).
// =========================================================

const spot = document.getElementById("spot");
const spotName = document.getElementById("spotName");
const spotText = document.getElementById("spotText");
const barFill = document.getElementById("barFill");
const barText = document.getElementById("barText");
const themesBox = document.getElementById("albumThemes");

const STEP = Fun.STAR_STEP;
const total = Fun.totalStars();
const owned = Fun.stickerCount();
const all = Fun.STICKERS.length;

let seen = 0;
try { seen = parseInt(localStorage.getItem(Fun.SEEN_KEY), 10) || 0; } catch { /* egal */ }
seen = Math.min(seen, owned);   // falls Sterne gelöscht wurden

function showSpot(emoji, name, text) {
  spot.textContent = emoji;
  spotName.textContent = name;
  spotText.textContent = text;
  spot.classList.remove("pop");
  void spot.offsetWidth;          // Animation neu starten
  spot.classList.add("pop");
}

// ---------- Fortschritt bis zum nächsten Sticker ----------
if (owned >= all) {
  barFill.style.width = "100%";
  barText.textContent = `Du hast alle ${all} Sticker! 🏆`;
} else {
  const part = total % STEP;
  barFill.style.width = (part / STEP * 100) + "%";
  barText.textContent = `⭐ ${part} von ${STEP} – noch ${STEP - part} ${STEP - part === 1 ? "Stern" : "Sterne"} bis zum nächsten Sticker`;
}

// ---------- Album aufbauen ----------
let number = 0;
Fun.STICKER_THEMES.forEach((theme) => {
  const start = number;
  const title = document.createElement("h2");
  title.className = "album-theme";
  const have = Math.max(0, Math.min(theme.items.length, owned - start));
  title.textContent = `${theme.icon} ${theme.name} · ${have} von ${theme.items.length}`;
  const grid = document.createElement("div");
  grid.className = "sticker-grid";

  theme.items.forEach(([emoji, name]) => {
    const i = number++;
    const tile = document.createElement("button");
    tile.type = "button";
    const unlocked = i < owned;
    const isNew = unlocked && i >= seen;
    tile.className = "sticker" + (unlocked ? "" : " locked") + (isNew ? " new" : "");
    if (unlocked) {
      tile.innerHTML = `<span class="sticker-emoji">${emoji}</span><span class="sticker-name">${name}</span>`;
      tile.addEventListener("click", () => {
        showSpot(emoji, name, `Sticker Nummer ${i + 1} von ${all}`);
        Fun.speak(name);
      });
    } else {
      const need = (i + 1) * STEP - total;
      tile.innerHTML = `<span class="sticker-emoji">🔒</span><span class="sticker-name">⭐ ${(i + 1) * STEP}</span>`;
      tile.setAttribute("aria-label", `Gesperrt, ab ${(i + 1) * STEP} Sternen`);
      tile.addEventListener("click", () => showSpot("🔒", "Noch geheim!",
        `Noch ⭐ ${need} ${need === 1 ? "Stern" : "Sterne"}, dann bekommst du diesen Sticker.`));
    }
    grid.appendChild(tile);
  });
  themesBox.append(title, grid);
});

// ---------- Oben: neuester Sticker ----------
if (owned === 0) {
  showSpot("📭", "Dein Album ist noch leer", `Sammle Sterne in den Spielen! Für je ${STEP} Sterne bekommst du einen Sticker.`);
} else {
  const last = Fun.STICKERS[owned - 1];
  const fresh = owned - seen;
  showSpot(last.e, last.name, fresh > 0
    ? `🎉 ${fresh === 1 ? "Ein neuer Sticker" : `${fresh} neue Sticker`} für dein Album!`
    : `Dein neuester Sticker – du hast ${owned} von ${all}.`);
  if (fresh > 0) Fun.party();
}

try { localStorage.setItem(Fun.SEEN_KEY, String(owned)); } catch { /* egal */ }
