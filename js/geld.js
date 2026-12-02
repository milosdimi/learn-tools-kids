// ---------- Alle Münzen und Scheine ----------
// v = Wert in Cent (100 Cent = 1 Euro)
const MONEY = [
  { v: 1,     label: "1",   unit: "Cent", kind: "coin", cls: "copper", size: 36 },
  { v: 2,     label: "2",   unit: "Cent", kind: "coin", cls: "copper", size: 40 },
  { v: 5,     label: "5",   unit: "Cent", kind: "coin", cls: "copper", size: 44 },
  { v: 10,    label: "10",  unit: "Cent", kind: "coin", cls: "gold",   size: 42 },
  { v: 20,    label: "20",  unit: "Cent", kind: "coin", cls: "gold",   size: 46 },
  { v: 50,    label: "50",  unit: "Cent", kind: "coin", cls: "gold",   size: 50 },
  { v: 100,   label: "1",   unit: "Euro", kind: "coin", cls: "euro1",  size: 48 },
  { v: 200,   label: "2",   unit: "Euro", kind: "coin", cls: "euro2",  size: 54 },
  { v: 500,   label: "5",   unit: "Euro", kind: "note", cls: "n5" },
  { v: 1000,  label: "10",  unit: "Euro", kind: "note", cls: "n10" },
  { v: 2000,  label: "20",  unit: "Euro", kind: "note", cls: "n20" },
  { v: 5000,  label: "50",  unit: "Euro", kind: "note", cls: "n50" },
  { v: 10000, label: "100", unit: "Euro", kind: "note", cls: "n100" }
];

// Stufen fürs Üben
const LEVELS = {
  1: { pool: [100, 200, 500, 1000],              min: 2, max: 4, limit: 2000,  unit: "€" },
  2: { pool: [100, 200, 500, 1000, 2000, 5000],  min: 3, max: 6, limit: 10000, unit: "€" },
  3: { pool: [1, 2, 5, 10, 20, 50],              min: 3, max: 6, limit: 100,   unit: "ct" }
};

// ---------- Elemente ----------
const tray = document.getElementById("tray");
const bigValue = document.getElementById("bigValue");
const palette = document.getElementById("palette");
const answerInput = document.getElementById("answerInput");
const quizMessage = document.getElementById("quizMessage");
const levelSelect = document.getElementById("level");
const unitLabel = document.getElementById("unit");

let mode = "try";
let items = [];        // Geld auf dem Tisch (Werte in Cent)
let quizSum = 0;
let right = 0;
let total = 0;
let solved = false;
const flow = Fun.task({
  check: document.getElementById("checkBtn"),
  next: document.getElementById("nextBtn")
});

// ---------- Hilfsfunktionen ----------
function findMoney(v) {
  return MONEY.find((m) => m.v === v);
}

// 1234 Cent -> "12,34 €", 35 -> "35 ct", 500 -> "5 €"
function formatMoney(cents) {
  if (cents === 0) return "0 €";
  if (cents < 100) return cents + " ct";
  if (cents % 100 === 0) return cents / 100 + " €";
  return Math.floor(cents / 100) + "," + String(cents % 100).padStart(2, "0") + " €";
}

// Eine Münze oder einen Schein als Knopf bauen
function makeMoney(m) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = m.kind + " " + m.cls;
  if (m.kind === "coin") {
    el.style.width = m.size + "px";
    el.style.height = m.size + "px";
  }
  el.innerHTML = `<b>${m.label}</b><small>${m.unit}</small>`;
  return el;
}

// ---------- Tisch zeichnen ----------
function drawTray(showSum) {
  tray.innerHTML = "";
  // Großes Geld zuerst – so zählt man am leichtesten
  const sorted = [...items].sort((a, b) => b - a);

  sorted.forEach((v) => {
    const el = makeMoney(findMoney(v));
    if (mode === "try") {
      el.addEventListener("click", () => {
        items.splice(items.indexOf(v), 1);
        drawTray(true);
      });
    } else {
      el.disabled = true;
    }
    tray.appendChild(el);
  });

  if (items.length === 0) {
    tray.innerHTML = '<span class="tray-empty">Der Tisch ist leer</span>';
  }

  const sum = items.reduce((a, b) => a + b, 0);
  bigValue.textContent = showSum ? formatMoney(sum) : "? " + LEVELS[levelSelect.value].unit;
}

// ---------- Modus 1: Ausprobieren ----------
function buildPalette() {
  MONEY.forEach((m) => {
    const el = makeMoney(m);
    el.addEventListener("click", () => {
      if (items.length >= 30) return;    // nicht zu voll machen
      items.push(m.v);
      drawTray(true);
    });
    palette.appendChild(el);
  });
}

document.getElementById("clearBtn").addEventListener("click", () => {
  items = [];
  drawTray(true);
});

// ---------- Modus 2: Zählen üben ----------
function newQuestion() {
  const L = LEVELS[levelSelect.value];
  let sum;

  do {
    const count = L.min + Math.floor(Math.random() * (L.max - L.min + 1));
    items = [];
    sum = 0;
    for (let i = 0; i < count; i++) {
      const v = L.pool[Math.floor(Math.random() * L.pool.length)];
      items.push(v);
      sum += v;
    }
  } while (sum > L.limit || sum === quizSum);

  quizSum = sum;
  solved = false;
  unitLabel.textContent = L.unit;
  drawTray(false);
  answerInput.value = "";
  quizMessage.textContent = "";
  quizMessage.className = "message";
  flow.start({ 1: "Euro zählen bis 20 €", 2: "Euro zählen bis 100 €", 3: "Cent zählen bis 1 €" }[levelSelect.value]);
}

function checkAnswer() {
  if (solved) return;
  const answer = parseInt(answerInput.value, 10);

  if (isNaN(answer)) {
    quizMessage.textContent = "Tipp zuerst eine Zahl 🙂";
    quizMessage.className = "message";
    return;
  }

  const L = LEVELS[levelSelect.value];
  const answerCents = L.unit === "€" ? answer * 100 : answer;

  total++;
  if (answerCents === quizSum) {
    right++;
    solved = true;
    quizMessage.textContent = "🎉 Super! Richtig!";
    quizMessage.className = "message right";
    flow.solve();
    drawTray(true);
  } else {
    const tip = answerCents < quizSum ? "Es ist mehr." : "Es ist weniger.";
    quizMessage.textContent = "Nicht ganz. " + tip + " Fang mit dem großen Geld an!";
    quizMessage.className = "message wrong";
    const misses = flow.miss();
    if (misses >= 2) {
      // Einen Teil schon zusammenzählen (großes Geld zuerst)
      const sorted = [...items].sort((x, y) => y - x);
      const count = misses === 2 ? Math.ceil(sorted.length / 2) : sorted.length - 1;
      const part = sorted.slice(0, count).reduce((x, y) => x + y, 0);
      const rest = sorted.length - count;
      Fun.hint(quizMessage, count === 1
        ? `Das größte Geld ist ${formatMoney(part)}. Zähl den Rest dazu!`
        : `Die ${count} größten zusammen sind ${formatMoney(part)}. Zähl ${rest === 1 ? "das letzte" : `die anderen ${rest}`} dazu!`);
    }
  }

  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

document.getElementById("checkBtn").addEventListener("click", checkAnswer);
document.getElementById("nextBtn").addEventListener("click", newQuestion);
levelSelect.addEventListener("change", newQuestion);
answerInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (solved) newQuestion();
  else checkAnswer();
});

createNumpad(document.getElementById("padQuiz"), answerInput, { maxLength: 3 });

// ---------- Tabs ----------
const tabTry = document.getElementById("tabTry");
const tabQuiz = document.getElementById("tabQuiz");
const modeTry = document.getElementById("modeTry");
const modeQuiz = document.getElementById("modeQuiz");

tabTry.addEventListener("click", () => {
  mode = "try";
  tabTry.classList.add("active");
  tabQuiz.classList.remove("active");
  modeTry.classList.remove("hidden");
  modeQuiz.classList.add("hidden");
  items = [];
  drawTray(true);
});

tabQuiz.addEventListener("click", () => {
  mode = "quiz";
  tabQuiz.classList.add("active");
  tabTry.classList.remove("active");
  modeQuiz.classList.remove("hidden");
  modeTry.classList.add("hidden");
  newQuestion();
});

// ---------- Start ----------
buildPalette();
drawTray(true);
