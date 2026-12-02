// ---------- Einstellungen ----------
const MAX = 100;          // 100 cm = 1 m
const PX_PER_CM = 10;     // 1 cm = 10 Einheiten im Bild
const X0 = 20;            // hier beginnt die 0
const RULER_TOP = 60;     // Oberkante vom Meterstab
const PENCIL_COLORS = ["#1e88e5", "#e53935", "#43a047", "#8e24aa", "#fb8c00"];
const SVG_NS = "http://www.w3.org/2000/svg";

// ---------- Elemente ----------
const ruler = document.getElementById("ruler");
const bigValue = document.getElementById("bigValue");
const lenInput = document.getElementById("lenInput");
const tryMessage = document.getElementById("tryMessage");
const answerInput = document.getElementById("answerInput");
const quizMessage = document.getElementById("quizMessage");
const levelSelect = document.getElementById("level");

let current = 0;          // aktuelle Stiftlänge (für die Animation)
let animation = null;
let quizLen = 0;
let right = 0;
let total = 0;
let solved = false;
const flow = Fun.task({
  check: document.getElementById("checkBtn"),
  next: document.getElementById("nextBtn")
});

// Hilfsfunktion: SVG-Element bauen
function svg(name, attrs) {
  const el = document.createElementNS(SVG_NS, name);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  return el;
}

// ---------- Meterstab zeichnen ----------
function buildRuler() {
  // 5 gelbe Glieder zu je 20 cm (wie ein echter Zollstock)
  for (let i = 0; i < 5; i++) {
    ruler.appendChild(svg("rect", {
      x: X0 + i * 20 * PX_PER_CM, y: RULER_TOP,
      width: 20 * PX_PER_CM, height: 70,
      fill: "#ffd54f", stroke: "#b8860b", "stroke-width": 2
    }));
  }

  // Striche: jeder cm klein, jeder 5. mittel, jeder 10. groß
  for (let cm = 0; cm <= MAX; cm++) {
    const x = X0 + cm * PX_PER_CM;
    let len = 12;
    let width = 1;
    if (cm % 5 === 0) len = 22;
    if (cm % 10 === 0) { len = 32; width = 2.5; }
    ruler.appendChild(svg("line", {
      x1: x, y1: RULER_TOP, x2: x, y2: RULER_TOP + len,
      stroke: "#222", "stroke-width": width
    }));

    if (cm % 10 === 0) {
      const label = svg("text", {
        x: x, y: RULER_TOP + 55,
        "text-anchor": "middle", "font-size": 18, "font-weight": "bold"
      });
      label.textContent = cm;
      ruler.appendChild(label);
    }
  }

  // Der Stift (Teile werden in drawPencil() gesetzt)
  const g = svg("g", { id: "pencil" });
  g.appendChild(svg("rect", { id: "pBody", y: 22, height: 26, rx: 3 }));
  g.appendChild(svg("polygon", { id: "pTip", fill: "#f5deb3", stroke: "#a0522d" }));
  g.appendChild(svg("polygon", { id: "pLead", fill: "#333" }));
  g.appendChild(svg("line", {
    id: "pMark", y1: 35, y2: RULER_TOP,
    stroke: "#e53935", "stroke-width": 2, "stroke-dasharray": "4 3"
  }));
  ruler.appendChild(g);
  setPencilColor(PENCIL_COLORS[0]);
}

function setPencilColor(color) {
  document.getElementById("pBody").setAttribute("fill", color);
}

// Stift mit Länge "len" (in cm) zeichnen
function drawPencil(len) {
  const end = X0 + len * PX_PER_CM;
  const tipLen = Math.min(30, len * PX_PER_CM);
  const bodyEnd = end - tipLen;
  const lead = tipLen * 0.35;

  const body = document.getElementById("pBody");
  body.setAttribute("x", X0);
  body.setAttribute("width", Math.max(0, bodyEnd - X0));

  document.getElementById("pTip").setAttribute("points",
    `${bodyEnd},22 ${end},35 ${bodyEnd},48`);
  document.getElementById("pLead").setAttribute("points",
    `${end - lead},${35 - 13 * 0.35} ${end},35 ${end - lead},${35 + 13 * 0.35}`);

  const mark = document.getElementById("pMark");
  mark.setAttribute("x1", end);
  mark.setAttribute("x2", end);
}

// Stift langsam wachsen/schrumpfen lassen
function animateTo(target) {
  cancelAnimationFrame(animation);
  const start = current;
  const startTime = performance.now();
  const duration = 700;

  function step(now) {
    const p = Math.min(1, (now - startTime) / duration);
    const ease = 1 - Math.pow(1 - p, 3);
    current = start + (target - start) * ease;
    drawPencil(current);
    if (p < 1) animation = requestAnimationFrame(step);
  }
  animation = requestAnimationFrame(step);
}

function showValue(len, showNumber) {
  if (showNumber) {
    bigValue.textContent = len === 100 ? "100 cm = 1 m" : len + " cm";
  } else {
    bigValue.textContent = "? cm";
  }
}

// Kleiner Satz, damit das Kind ein Gefühl für die Länge bekommt
function describe(len) {
  if (len <= 2)  return "🐜 Winzig – so groß wie eine Ameise.";
  if (len <= 7)  return "🧽 Klein – so lang wie ein Radiergummi.";
  if (len <= 20) return "✏️ So lang wie ein Bleistift.";
  if (len <= 35) return "📏 So lang wie ein Lineal.";
  if (len <= 60) return "💪 So lang wie dein Arm.";
  if (len < 100) return "😮 Fast ein ganzer Meter!";
  return "🎉 Genau 1 Meter! 1 m = 100 cm.";
}

// ---------- Modus 1: Ausprobieren ----------
function showLen(silent) {
  const len = parseInt(lenInput.value, 10);

  if (isNaN(len)) {
    if (!silent) tryMessage.textContent = "Bitte eine Zahl tippen 🙂";
    return;
  }
  if (len < 1 || len > MAX) {
    tryMessage.textContent = "Nur von 1 bis 100!";
    return;
  }

  animateTo(len);
  showValue(len, true);
  tryMessage.textContent = describe(len);
}

function changeBy(amount) {
  let len = parseInt(lenInput.value, 10) || 1;
  len = Math.min(MAX, Math.max(1, len + amount));
  lenInput.value = len;
  showLen();
}

document.getElementById("showBtn").addEventListener("click", () => showLen());
document.getElementById("plusBtn").addEventListener("click", () => changeBy(1));
document.getElementById("minusBtn").addEventListener("click", () => changeBy(-1));
lenInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") showLen();
});

// ---------- Modus 2: Messen üben ----------
function newQuestion() {
  const step = parseInt(levelSelect.value, 10);
  const count = MAX / step;
  let len;
  do {
    len = (1 + Math.floor(Math.random() * count)) * step;
  } while (len === quizLen);

  quizLen = len;
  solved = false;
  setPencilColor(PENCIL_COLORS[Math.floor(Math.random() * PENCIL_COLORS.length)]);
  animateTo(quizLen);
  showValue(quizLen, false);
  answerInput.value = "";
  quizMessage.textContent = "";
  quizMessage.className = "message";
  flow.start({ 10: "Länge ablesen in 10er-Schritten", 5: "Länge ablesen in 5er-Schritten", 1: "Länge ablesen (jede Zahl)" }[step]);
}

function checkAnswer() {
  if (solved) return;
  const answer = parseInt(answerInput.value, 10);

  if (isNaN(answer)) {
    quizMessage.textContent = "Schreib zuerst eine Zahl 🙂";
    quizMessage.className = "message";
    return;
  }

  total++;
  if (answer === quizLen) {
    right++;
    solved = true;
    quizMessage.textContent = "🎉 Super! Richtig!";
    quizMessage.className = "message right";
    flow.solve();
    showValue(quizLen, true);
  } else {
    const tip = answer < quizLen ? "Der Stift ist länger ➡️" : "Der Stift ist kürzer ⬅️";
    quizMessage.textContent = "Nicht ganz. " + tip;
    quizMessage.className = "message wrong";
    if (flow.miss() >= 2) {
      const ten = Math.floor(quizLen / 10) * 10;
      Fun.hint(quizMessage, quizLen % 10 === 0
        ? "Die Spitze zeigt genau auf eine große Zahl (10, 20, 30 …)."
        : `Die Spitze ist zwischen ${ten} und ${ten + 10} cm. Zähl die kleinen Striche ab ${ten}!`);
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

// ---------- Zahlenfelder ----------
createNumpad(document.getElementById("padTry"), lenInput, {
  maxLength: 3, onChange: () => showLen(true)
});
createNumpad(document.getElementById("padQuiz"), answerInput, { maxLength: 3 });

// ---------- Tabs ----------
const tabTry = document.getElementById("tabTry");
const tabQuiz = document.getElementById("tabQuiz");
const modeTry = document.getElementById("modeTry");
const modeQuiz = document.getElementById("modeQuiz");

tabTry.addEventListener("click", () => {
  tabTry.classList.add("active");
  tabQuiz.classList.remove("active");
  modeTry.classList.remove("hidden");
  modeQuiz.classList.add("hidden");
  setPencilColor(PENCIL_COLORS[0]);
  showLen();
});

tabQuiz.addEventListener("click", () => {
  tabQuiz.classList.add("active");
  tabTry.classList.remove("active");
  modeQuiz.classList.remove("hidden");
  modeTry.classList.add("hidden");
  newQuestion();
});

// ---------- Start ----------
buildRuler();
showLen();
