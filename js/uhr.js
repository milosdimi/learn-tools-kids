// ---------- Einstellungen ----------
// Die Uhrzeit wird in Minuten gespeichert: 0 = 12:00, 90 = 1:30, 195 = 3:15 ...
const WORDS = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs",
               "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
const C = 180;                 // Mitte der Uhr
const SVG_NS = "http://www.w3.org/2000/svg";

// ---------- Elemente ----------
const clock = document.getElementById("clock");
const timeDigital = document.getElementById("timeDigital");
const timeWords = document.getElementById("timeWords");
const levelSelect = document.getElementById("level");
const levelRow = document.getElementById("levelRow");
const task = document.getElementById("task");
const setControls = document.getElementById("setControls");
const minuteRow = document.getElementById("minuteRow");
const choices = document.getElementById("choices");
const message = document.getElementById("message");
const checkBtn = document.getElementById("checkBtn");
const quizExtra = document.getElementById("quizExtra");

let mode = "try";        // "try" (Probieren), "read" (Ablesen), "set" (Stellen)
let shown = 180;         // was die Uhr gerade zeigt (darf über 720 gehen, für die Animation)
let target = null;       // richtige Uhrzeit der Aufgabe
let solved = false;
let right = 0;
let total = 0;
const nextBtn = document.getElementById("nextBtn");
const readFlow = Fun.task({ next: nextBtn });
const setFlow = Fun.task({ check: checkBtn, next: nextBtn });

// Tipp zum langen Zeiger: worauf zeigt er, was heißt das?
function minuteTip(t) {
  const m = norm(t) % 60;
  const num = m === 0 ? 12 : m / 5;
  const meaning = { 0: "eine volle Stunde", 15: "Viertel nach", 30: "halb", 45: "Viertel vor" }[m]
    || `${m} Minuten nach der vollen Stunde`;
  return `Der lange Zeiger zeigt auf die ${num}. Das heißt: ${meaning}.`;
}

// Tipp zum kurzen Zeiger
function hourTip(t) {
  const m = norm(t) % 60;
  const h = hourOf(t);
  const next = h === 12 ? 1 : h + 1;
  if (m === 0) return `Der kurze Zeiger zeigt genau auf die ${h}.`;
  return `Der kurze Zeiger steht zwischen ${h} und ${next}.` +
    (m >= 25 ? ` Bei „halb“ und „vor“ sagt man schon die ${next}.` : "");
}

// ---------- Hilfsfunktionen ----------
function svg(name, attrs) {
  const el = document.createElementNS(SVG_NS, name);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  return el;
}

function point(deg, r) {
  const rad = (deg - 90) * Math.PI / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
}

function norm(t) {
  return ((t % 720) + 720) % 720;     // immer zwischen 0 und 719
}

function hourOf(t) {
  const h = Math.floor(norm(t) / 60);
  return h === 0 ? 12 : h;
}

function digital(t) {
  const m = norm(t) % 60;
  return hourOf(t) + ":" + String(m).padStart(2, "0");
}

// Uhrzeit in Worten, so wie man es in der Schule lernt
function words(t) {
  const m = norm(t) % 60;
  const h = hourOf(t);
  const hw = WORDS[h];
  const nw = WORDS[h === 12 ? 1 : h + 1];   // die nächste Stunde
  let text;

  switch (m) {
    case 0:  text = (h === 1 ? "ein" : hw) + " Uhr"; break;
    case 5:  text = "fünf nach " + hw; break;
    case 10: text = "zehn nach " + hw; break;
    case 15: text = "Viertel nach " + hw; break;
    case 20: text = "zwanzig nach " + hw; break;
    case 25: text = "fünf vor halb " + nw; break;
    case 30: text = "halb " + nw; break;
    case 35: text = "fünf nach halb " + nw; break;
    case 40: text = "zwanzig vor " + nw; break;
    case 45: text = "Viertel vor " + nw; break;
    case 50: text = "zehn vor " + nw; break;
    case 55: text = "fünf vor " + nw; break;
    default: text = digital(t) + " Uhr";
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function randomTime(step) {
  return Math.floor(Math.random() * (720 / step)) * step;
}

function shuffle(list) {
  return list.sort(() => Math.random() - 0.5);
}

function level() {
  return parseInt(levelSelect.value, 10);
}

// ---------- Uhr zeichnen ----------
function buildClock() {
  clock.appendChild(svg("circle", { cx: C, cy: C, r: 150, fill: "white", stroke: "#37474f", "stroke-width": 7 }));

  // Minuten-Striche
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const a = point(i * 6, 145);
    const b = point(i * 6, big ? 128 : 137);
    clock.appendChild(svg("line", {
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      stroke: "#37474f", "stroke-width": big ? 4 : 1.5
    }));
  }

  // Stunden-Zahlen 1–12
  for (let h = 1; h <= 12; h++) {
    const p = point(h * 30, 108);
    const label = svg("text", {
      x: p.x, y: p.y, "text-anchor": "middle", "dominant-baseline": "central",
      "font-size": 30, "font-weight": "bold", fill: "#c62828"
    });
    label.textContent = h;
    clock.appendChild(label);
  }

  // Minuten-Zahlen außen (0, 5, 10 ... 55) als Hilfe
  const minLabels = svg("g", { id: "minLabels" });
  for (let i = 0; i < 12; i++) {
    const p = point(i * 30, 167);
    const label = svg("text", {
      x: p.x, y: p.y, "text-anchor": "middle", "dominant-baseline": "central",
      "font-size": 14, "font-weight": "bold", fill: "#1565c0"
    });
    label.textContent = i * 5;
    minLabels.appendChild(label);
  }
  clock.appendChild(minLabels);

  // Zeiger (zeigen am Anfang nach oben)
  const hourHand = svg("g", { id: "hourHand", class: "hand" });
  hourHand.appendChild(svg("line", {
    x1: C, y1: C + 14, x2: C, y2: C - 72,
    stroke: "#e53935", "stroke-width": 11, "stroke-linecap": "round"
  }));
  const minuteHand = svg("g", { id: "minuteHand", class: "hand" });
  minuteHand.appendChild(svg("line", {
    x1: C, y1: C + 18, x2: C, y2: C - 122,
    stroke: "#1e88e5", "stroke-width": 6, "stroke-linecap": "round"
  }));
  clock.appendChild(hourHand);
  clock.appendChild(minuteHand);
  clock.appendChild(svg("circle", { cx: C, cy: C, r: 9, fill: "#37474f" }));
}

// Zeiger auf "shown" drehen
function drawHands() {
  document.getElementById("minuteHand").style.transform = `rotate(${shown * 6}deg)`;
  document.getElementById("hourHand").style.transform = `rotate(${shown * 0.5}deg)`;
}

function showText(visible) {
  if (visible) {
    timeDigital.textContent = digital(shown) + " Uhr";
    timeWords.textContent = words(shown);
  } else {
    timeDigital.textContent = "? Uhr";
    timeWords.textContent = "";
  }
}

// ---------- Zeiger stellen ----------
function minuteStep() {
  return mode === "try" ? 5 : Math.min(level(), 30);
}

function move(minutes) {
  if (solved && mode === "set") return;
  shown += minutes;
  drawHands();
  if (mode === "try") showText(true);
}

document.getElementById("hourPlus").addEventListener("click", () => move(60));
document.getElementById("hourMinus").addEventListener("click", () => move(-60));
document.getElementById("minPlus").addEventListener("click", () => move(minuteStep()));
document.getElementById("minMinus").addEventListener("click", () => move(-minuteStep()));

// ---------- Ablesen: 4 Antworten ----------
function makeChoices(t, step) {
  const result = [t];
  // typische Fehler: Stunde daneben (bei "halb"!), Minuten daneben
  const candidates = [norm(t + 60)].concat(shuffle([
    norm(t - 60), norm(t + step), norm(t - step), norm(t + 2 * step), norm(t + 180)
  ]));
  for (const c of candidates) {
    if (result.length === 4) break;
    if (!result.includes(c) && c % step === 0) result.push(c);
  }
  while (result.length < 4) {
    const r = randomTime(step);
    if (!result.includes(r)) result.push(r);
  }
  return shuffle(result);
}

function showChoices() {
  choices.innerHTML = "";
  makeChoices(target, level()).forEach((t) => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.innerHTML = `${words(t)}<small>${digital(t)} Uhr</small>`;
    btn.addEventListener("click", () => checkChoice(t, btn));
    choices.appendChild(btn);
  });
}

function checkChoice(t, btn) {
  if (solved) return;
  total++;

  if (t === target) {
    right++;
    solved = true;
    btn.classList.add("correct");
    message.textContent = "🎉 Super! Richtig!";
    message.className = "message right";
    readFlow.solve();
    showText(true);
  } else {
    btn.classList.add("wrong");
    btn.disabled = true;
    let tip;
    if (t % 60 === target % 60) {
      tip = "Schau auf den kurzen roten Zeiger (Stunde)!";
      if (target % 60 >= 25) tip += " Bei „halb“ und „vor“ sagt man schon die nächste Stunde.";
    } else {
      tip = "Schau auf den langen blauen Zeiger (Minuten)!";
    }
    message.textContent = "Nicht ganz. " + tip;
    message.className = "message wrong";
    if (readFlow.miss() >= 2) {
      Fun.hint(message, t % 60 === target % 60 ? hourTip(target) : minuteTip(target));
    }
  }
  updateScore();
}

// ---------- Stellen: prüfen ----------
function checkSet() {
  if (solved) return;
  total++;

  if (norm(shown) === target) {
    right++;
    solved = true;
    message.textContent = "🎉 Super! Die Uhr stimmt!";
    message.className = "message right";
    setFlow.solve();
    showText(true);
  } else if (norm(shown) % 60 === target % 60) {
    message.textContent = "Die Minuten stimmen! Jetzt noch den kurzen Zeiger (Stunde) richtig stellen.";
    message.className = "message wrong";
    if (setFlow.miss() >= 2) Fun.hint(message, hourTip(target));
  } else {
    message.textContent = "Nicht ganz. Schau auf den langen blauen Zeiger (Minuten)!";
    message.className = "message wrong";
    if (setFlow.miss() >= 2) Fun.hint(message, minuteTip(target));
  }
  updateScore();
}

function updateScore() {
  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

// Für den Elternbereich: welche Art von Uhrzeit?
function timeTopic(t) {
  const m = norm(t) % 60;
  return m === 0 ? "Volle Stunden" : m === 30 ? "Halbe Stunden" : m % 15 === 0 ? "Viertelstunden" : "5-Minuten-Schritte";
}

// ---------- Neue Aufgabe ----------
function newQuestion() {
  const step = level();
  solved = false;
  message.textContent = "";
  message.className = "message";

  if (mode === "read") {
    do { target = randomTime(step); } while (target === norm(shown));
    shown += norm(target - shown);     // Zeiger laufen vorwärts zur neuen Zeit
    drawHands();
    showText(false);
    showChoices();
    message.textContent = "Wie spät ist es?";
    readFlow.start(timeTopic(target) + " ablesen");
  }

  if (mode === "set") {
    // Uhr auf passende Schritte bringen (z.B. bei "volle Stunden" auf :00)
    shown -= norm(shown) % step;
    drawHands();
    do { target = randomTime(step); } while (target === norm(shown));
    task.innerHTML = `Stell die Uhr auf:<br><b>${words(target)}</b> (${digital(target)} Uhr)`;
    minuteRow.classList.toggle("hidden", step === 60);
    showText(false);
    setFlow.start(timeTopic(target) + " stellen");
  }
}

nextBtn.addEventListener("click", newQuestion);
levelSelect.addEventListener("change", newQuestion);
checkBtn.addEventListener("click", checkSet);

// ---------- Tabs ----------
const tabs = document.querySelectorAll(".tab");

function setMode(newMode) {
  mode = newMode;
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));

  levelRow.classList.toggle("hidden", mode === "try");
  quizExtra.classList.toggle("hidden", mode === "try");
  setControls.classList.toggle("hidden", mode === "read");
  choices.classList.toggle("hidden", mode !== "read");
  task.classList.toggle("hidden", mode !== "set");
  checkBtn.classList.toggle("hidden", mode !== "set");
  minuteRow.classList.remove("hidden");

  if (mode === "try") {
    solved = false;
    message.textContent = "Dreh die Zeiger mit + und −.";
    message.className = "message";
    showText(true);
  } else {
    newQuestion();
  }
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

document.getElementById("minHelp").addEventListener("change", (e) => {
  document.getElementById("minLabels").style.display = e.target.checked ? "" : "none";
});

// ---------- Start ----------
buildClock();
drawHands();
setMode("try");
