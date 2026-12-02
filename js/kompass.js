// ---------- Die 8 Himmelsrichtungen ----------
// deg = Winkel im Uhrzeigersinn, Norden ist oben (0°)
const DIRS = [
  { key: "N",  name: "Norden",     deg: 0,   info: "⬆️ Dort ist der Nordpol. Da ist es eiskalt! ❄️" },
  { key: "NO", name: "Nordosten",  deg: 45,  info: "↗️ Liegt zwischen Norden und Osten." },
  { key: "O",  name: "Osten",      deg: 90,  info: "➡️ Hier geht morgens die Sonne auf. 🌅" },
  { key: "SO", name: "Südosten",   deg: 135, info: "↘️ Liegt zwischen Süden und Osten." },
  { key: "S",  name: "Süden",      deg: 180, info: "⬇️ Hier steht die Sonne am Mittag. ☀️" },
  { key: "SW", name: "Südwesten",  deg: 225, info: "↙️ Liegt zwischen Süden und Westen." },
  { key: "W",  name: "Westen",     deg: 270, info: "⬅️ Hier geht abends die Sonne unter. 🌇" },
  { key: "NW", name: "Nordwesten", deg: 315, info: "↖️ Liegt zwischen Norden und Westen." }
];
const SVG_NS = "http://www.w3.org/2000/svg";
const C = 150; // Mitte vom Kompass

// ---------- Elemente ----------
const compass = document.getElementById("compass");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
const levelSelect = document.getElementById("level");
const levelRow = document.getElementById("levelRow");
const quizExtra = document.getElementById("quizExtra");
const buttons = document.querySelectorAll(".dir");

let mode = "try";         // "try" oder "quiz"
let angle = 0;            // aktueller Winkel vom Pfeil
let quizDir = null;
let solved = false;
let right = 0;
let total = 0;
const flow = Fun.task({ next: document.getElementById("nextBtn") });

function svg(name, attrs) {
  const el = document.createElementNS(SVG_NS, name);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  return el;
}

function findDir(key) {
  return DIRS.find((d) => d.key === key);
}

// Punkt auf dem Kreis berechnen (Norden oben)
function point(deg, r) {
  const rad = (deg - 90) * Math.PI / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
}

// ---------- Kompass zeichnen ----------
function buildCompass() {
  compass.appendChild(svg("circle", { cx: C, cy: C, r: 145, fill: "#8d6e63" }));
  compass.appendChild(svg("circle", { cx: C, cy: C, r: 135, fill: "#fffdf5", stroke: "#5d4037", "stroke-width": 3 }));

  // Striche rundherum (alle 15°)
  for (let deg = 0; deg < 360; deg += 15) {
    const big = deg % 45 === 0;
    const a = point(deg, 135);
    const b = point(deg, big ? 118 : 126);
    compass.appendChild(svg("line", {
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      stroke: "#5d4037", "stroke-width": big ? 3 : 1.5
    }));
  }

  // Buchstaben
  DIRS.forEach((d) => {
    const isMain = d.key.length === 1;
    const p = point(d.deg, isMain ? 100 : 98);
    const label = svg("text", {
      x: p.x, y: p.y,
      "text-anchor": "middle", "dominant-baseline": "central",
      "font-size": isMain ? 30 : 16, "font-weight": "bold",
      fill: d.key === "N" ? "#c62828" : "#333",
      class: "rose-label",
      "data-dir": d.key
    });
    label.textContent = d.key;
    compass.appendChild(label);
  });

  // Der Pfeil (zeigt am Anfang nach oben)
  const needle = svg("g", { id: "needle" });
  needle.appendChild(svg("polygon", { points: `${C},62 ${C + 13},${C} ${C - 13},${C}`, fill: "#e53935" }));
  needle.appendChild(svg("polygon", { points: `${C - 13},${C} ${C + 13},${C} ${C},238`, fill: "#b0bec5" }));
  needle.appendChild(svg("circle", { cx: C, cy: C, r: 9, fill: "#455a64" }));
  compass.appendChild(needle);
}

// Pfeil drehen (immer den kurzen Weg)
function rotateTo(deg, extraSpin) {
  let delta = ((deg - angle) % 360 + 540) % 360 - 180;
  if (extraSpin) delta += 360; // im Spiel einmal extra drehen – macht Spaß
  angle += delta;
  document.getElementById("needle").style.transform = `rotate(${angle}deg)`;
}

// Welche Buchstaben und Knöpfe sind zu sehen?
function updateVisibility() {
  const level = mode === "quiz" ? parseInt(levelSelect.value, 10) : 2;

  buttons.forEach((btn) => {
    const isDiag = btn.dataset.dir.length === 2;
    btn.classList.toggle("invisible", level === 1 && isDiag);
    btn.classList.remove("correct", "wrong");
  });

  document.querySelectorAll(".rose-label").forEach((label) => {
    const key = label.dataset.dir;
    let show = true;
    if (level === 1 && key.length === 2) show = false;
    if (level === 3 && key !== "N") show = false;
    label.style.display = show ? "" : "none";
  });
}

// ---------- Modus 1: Ausprobieren ----------
function showDir(key) {
  const d = findDir(key);
  rotateTo(d.deg, false);
  message.innerHTML = `<b>${d.key} = ${d.name}</b><br>${d.info}`;
  message.className = "message";
}

// ---------- Modus 2: Richtung raten ----------
function allowedDirs() {
  const level = parseInt(levelSelect.value, 10);
  return level === 1 ? DIRS.filter((d) => d.key.length === 1) : DIRS;
}

function newQuestion() {
  const list = allowedDirs();
  let d;
  do {
    d = list[Math.floor(Math.random() * list.length)];
  } while (d === quizDir);

  quizDir = d;
  solved = false;
  updateVisibility();
  rotateTo(d.deg, true);
  message.textContent = "Wohin zeigt der rote Pfeil?";
  message.className = "message";
  flow.start((d.key.length === 2 ? "Zwischen-Richtungen (NO, SO, SW, NW)" : "Haupt-Richtungen (N, O, S, W)")
    + (levelSelect.value === "3" ? " – nur N sichtbar" : ""));
}

function checkAnswer(key, btn) {
  if (solved) return;
  total++;

  if (key === quizDir.key) {
    right++;
    solved = true;
    btn.classList.add("correct");
    message.innerHTML = `🎉 Richtig! Das ist <b>${quizDir.name}</b>.`;
    message.className = "message right";
    flow.solve();
  } else {
    btn.classList.add("wrong");
    message.innerHTML = `Nicht ganz – ${key} ist ${findDir(key).name}. Versuch es nochmal!`;
    message.className = "message wrong";
    if (flow.miss() >= 2) {
      Fun.hint(message, quizDir.key.length === 2
        ? `Schräge Richtungen haben 2 Buchstaben. Der Pfeil zeigt zwischen ${findDir(quizDir.key[0]).name} und ${findDir(quizDir.key[1]).name}.`
        : "Merkspruch im Uhrzeigersinn: Nie Ohne Seife Waschen – N, O, S, W. Norden ist immer oben.");
    }
  }

  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

// ---------- Knöpfe ----------
buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (mode === "try") showDir(btn.dataset.dir);
    else checkAnswer(btn.dataset.dir, btn);
  });
});

document.getElementById("nextBtn").addEventListener("click", newQuestion);
levelSelect.addEventListener("change", newQuestion);

// ---------- Tabs ----------
const tabTry = document.getElementById("tabTry");
const tabQuiz = document.getElementById("tabQuiz");

tabTry.addEventListener("click", () => {
  mode = "try";
  tabTry.classList.add("active");
  tabQuiz.classList.remove("active");
  levelRow.classList.add("hidden");
  quizExtra.classList.add("hidden");
  hint.textContent = "Klick auf eine Richtung. Der rote Pfeil dreht sich dorthin.";
  updateVisibility();
  showDir("N");
});

tabQuiz.addEventListener("click", () => {
  mode = "quiz";
  tabQuiz.classList.add("active");
  tabTry.classList.remove("active");
  levelRow.classList.remove("hidden");
  quizExtra.classList.remove("hidden");
  hint.textContent = "Schau auf den roten Pfeil und klick die richtige Richtung!";
  newQuestion();
});

// ---------- Start ----------
buildCompass();
showDir("N");
