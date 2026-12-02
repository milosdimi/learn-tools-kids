// =========================================================
// Hunderterfeld: Zahlen bis 100
// Entdecken · Finden · Nachbarn · Rechnen
// =========================================================

// ---------- Elemente ----------
const grid = document.getElementById("grid");
const info = document.getElementById("info");
const findTask = document.getElementById("findTask");
const findMessage = document.getElementById("findMessage");
const findLevel = document.getElementById("findLevel");
const askTask = document.getElementById("askTask");
const askMessage = document.getElementById("askMessage");
const askLevel = document.getElementById("askLevel");
const answerInput = document.getElementById("answerInput");
const score = document.getElementById("score");

const cells = [];          // cells[n] = Knopf für die Zahl n (1 bis 100)
let mode = "try";          // "try", "find", "ask" oder "calc"
let right = 0;
let total = 0;

function rand(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function updateScore() {
  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

// ---------- Das Feld ----------
function buildGrid() {
  for (let n = 1; n <= 100; n++) {
    const row = Math.floor((n - 1) / 10);
    const col = (n - 1) % 10;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cell";
    // 4 Viertel mit zwei Farben – wie im Heft, damit man sich leichter zurechtfindet
    if ((row < 5) !== (col < 5)) btn.classList.add("alt");
    btn.textContent = n;
    btn.addEventListener("click", () => onCell(n));
    grid.appendChild(btn);
    cells[n] = btn;
  }
}

function clearMarks() {
  for (let n = 1; n <= 100; n++) {
    cells[n].classList.remove("target", "found", "miss", "mark", "path");
  }
}

// Welche Zahlen sind zu sehen? "all", "tens" (nur 10, 20 …) oder "none"
function showNumbers(level) {
  for (let n = 1; n <= 100; n++) {
    const hide = level === "none" || (level === "tens" && n % 10 !== 0);
    cells[n].classList.toggle("blank", hide);
  }
}

function onCell(n) {
  if (mode === "try") explain(n);
  if (mode === "find") checkFind(n);
}

// ---------- Modus 1: Entdecken ----------
function explain(n) {
  clearMarks();
  cells[n].classList.add("target");
  if (n > 1) cells[n - 1].classList.add("mark");
  if (n < 100) cells[n + 1].classList.add("mark");

  const tens = Math.floor(n / 10);
  const ones = n % 10;
  let parts;
  if (n === 100) parts = "100 = 10 Zehner";
  else if (tens === 0) parts = `${n} = ${ones} Einer`;
  else parts = `${n} = ${tens} Zehner + ${ones} Einer`;

  let lines = `<b>${parts}</b>`;
  const before = n > 1 ? n - 1 : null;
  const after = n < 100 ? n + 1 : null;
  lines += `<br>Nachbarn: ${before ?? "–"} und ${after ?? "–"}`;
  if (n % 10 !== 0 && n > 10) {
    lines += `<br>Nachbarzehner: ${tens * 10} und ${tens * 10 + 10}`;
  }
  info.innerHTML = lines;
}

// ---------- Modus 2: Zahl finden ----------
let findTarget = null;
let findSolved = false;
const findFlow = Fun.task({ next: document.getElementById("findNext") });

function newFind() {
  let n;
  do { n = rand(1, 100); } while (n === findTarget);
  findTarget = n;
  findSolved = false;
  clearMarks();
  showNumbers(findLevel.value);
  findTask.innerHTML = `Tipp auf die <b>${n}</b>!`;
  findMessage.textContent = "";
  findMessage.className = "message";
  findFlow.start({ all: "Zahlen finden (alle Zahlen sichtbar)", tens: "Zahlen finden (nur Zehner sichtbar)",
    none: "Zahlen finden (ohne Zahlen)" }[findLevel.value]);
}

function checkFind(n) {
  if (findSolved) return;
  total++;
  if (n === findTarget) {
    right++;
    findSolved = true;
    cells[n].classList.remove("miss", "mark");
    cells[n].classList.add("found");
    findMessage.textContent = `🎉 Super! Das ist die ${n}.`;
    findMessage.className = "message right";
    findFlow.solve();
  } else {
    cells[n].classList.add("miss");                // zeigt, welche Zahl das war
    const sameRow = Math.ceil(n / 10) === Math.ceil(findTarget / 10);
    let dir;
    if (sameRow) dir = n < findTarget ? "weiter rechts ➡️" : "weiter links ⬅️";
    else dir = n < findTarget ? "weiter unten ⬇️" : "weiter oben ⬆️";
    findMessage.textContent = `Das ist die ${n}. Die ${findTarget} ist ${dir}`;
    findMessage.className = "message wrong";
    if (findFlow.miss() >= 2) {
      const row = Math.ceil(findTarget / 10);
      const lo = (row - 1) * 10 + 1;
      const hi = row * 10;
      for (let k = lo; k <= hi; k++) {
        if (!cells[k].classList.contains("miss")) cells[k].classList.add("mark");
      }
      Fun.hint(findMessage, `Die ${findTarget} ist in der gelben Reihe – von ${lo} bis ${hi}.`);
    }
  }
  updateScore();
}

findLevel.addEventListener("change", newFind);
document.getElementById("findNext").addEventListener("click", newFind);

// ---------- Modus 3 + 4: Fragen mit Zahlenfeld ----------
const LEVELS = {
  ask: [
    ["one", "Nachbarzahlen (1 davor / danach)"],
    ["ten", "10 mehr / 10 weniger"],
    ["tens", "Nachbarzehner"],
    ["mix", "Gemischt"]
  ],
  calc: [
    ["easy", "Leicht (ohne Zehnerübergang)"],
    ["tens", "Mit Zehnern (z. B. 34 + 20)"],
    ["cross", "Schwer (mit Zehnerübergang)"]
  ]
};

let question = null;       // { text, answer, start, tip, path }
let askSolved = false;
const askFlow = Fun.task({
  check: document.getElementById("checkBtn"),
  next: document.getElementById("askNext")
});

function fillLevels() {
  askLevel.innerHTML = "";
  LEVELS[mode].forEach(([value, text]) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = text;
    askLevel.appendChild(opt);
  });
}

// Nachbarn: verschiedene Fragen rund um eine Zahl
function makeNeighbor(level) {
  const kinds = { one: ["before", "after"], ten: ["plus10", "minus10"], tens: ["tenBefore", "tenAfter"] };
  const list = level === "mix" ? [].concat(...Object.values(kinds)) : kinds[level];
  const kind = list[rand(0, list.length - 1)];
  return { ...neighborOf(kind), kind };
}

function neighborOf(kind) {

  if (kind === "before") {
    const n = rand(2, 100);
    return { text: `Welche Zahl kommt direkt <b>vor</b> der ${n}?`, answer: n - 1, start: n,
      tip: n % 10 === 1
        ? `Die Zahl davor steht ganz rechts in der Reihe darüber.`
        : `Schau im Feld links neben der ${n}.` };
  }
  if (kind === "after") {
    const n = rand(1, 99);
    return { text: `Welche Zahl kommt direkt <b>nach</b> der ${n}?`, answer: n + 1, start: n,
      tip: n % 10 === 0
        ? `Die Zahl danach steht ganz links in der nächsten Reihe.`
        : `Schau im Feld rechts neben der ${n}.` };
  }
  if (kind === "plus10") {
    const n = rand(1, 90);
    return { text: `Was ist <b>10 mehr</b> als ${n}?`, answer: n + 10, start: n,
      tip: "10 mehr ist genau ein Feld tiefer – direkt darunter. Die Einer bleiben gleich!" };
  }
  if (kind === "minus10") {
    const n = rand(11, 100);
    return { text: `Was ist <b>10 weniger</b> als ${n}?`, answer: n - 10, start: n,
      tip: "10 weniger ist genau ein Feld höher – direkt darüber. Die Einer bleiben gleich!" };
  }
  let n;
  do { n = rand(11, 99); } while (n % 10 === 0);
  if (kind === "tenBefore") {
    return { text: `Welcher <b>Zehner</b> kommt vor der ${n}?`, answer: Math.floor(n / 10) * 10, start: n,
      tip: "Zehner enden mit 0 (10, 20, 30 …). Such den, der kleiner ist und am nächsten liegt." };
  }
  return { text: `Welcher <b>Zehner</b> kommt nach der ${n}?`, answer: Math.ceil(n / 10) * 10, start: n,
    tip: "Zehner enden mit 0 (10, 20, 30 …). Such den, der größer ist und am nächsten liegt." };
}

// Rechnen: Plus und Minus bis 100
function makeCalc(level) {
  for (;;) {
    const plus = Math.random() < 0.5;
    const a = rand(1, 99);
    const b = level === "tens" ? rand(1, 9) * 10 : rand(1, 9);
    const result = plus ? a + b : a - b;
    if (result < 1 || result > 100) continue;

    const ones = a % 10;
    const crosses = plus ? ones + b > 10 : ones < b;
    if (level === "easy" && crosses) continue;
    if (level === "cross" && !crosses) continue;

    const op = plus ? "+" : "−";
    let tip;
    if (level === "tens") {
      const rows = b / 10;
      tip = `${op} ${b} heißt: ${rows} ${rows === 1 ? "Reihe" : "Reihen"} nach ${plus ? "unten" : "oben"}. Die Einer bleiben gleich!`;
    } else if (!crosses) {
      tip = `Rechne nur die Einer: ${ones} ${op} ${b} = ${plus ? ones + b : ones - b}. Die Zehner bleiben gleich.`;
    } else if (plus) {
      const toTen = 10 - ones;
      tip = `Erst bis zum Zehner: ${a} + ${toTen} = ${a + toTen}. Dann noch + ${b - toTen}.`;
    } else if (ones === 0) {
      // z. B. 90 − 8: von einem Zehner abziehen
      tip = `Rechne zuerst 10 − ${b} = ${10 - b}. Dann ist es ${a - 10} + ${10 - b}.`;
    } else {
      tip = `Erst bis zum Zehner: ${a} − ${ones} = ${a - ones}. Dann noch − ${b - ones}.`;
    }
    // Weg im Feld: bei Zehnern in Zehnersprüngen, sonst Feld für Feld
    return { text: `${a} ${op} ${b} = ?`, answer: result, start: a, tip, step: level === "tens" ? 10 : 1 };
  }
}

function newAsk() {
  question = mode === "calc" ? makeCalc(askLevel.value) : makeNeighbor(askLevel.value);
  askSolved = false;
  clearMarks();
  showNumbers("all");
  cells[question.start].classList.add("target");
  askTask.innerHTML = question.text;
  answerInput.value = "";
  askMessage.textContent = "";
  askMessage.className = "message";
  askFlow.start(mode === "calc"
    ? { easy: "Plus/Minus ohne Zehnerübergang", tens: "Plus/Minus mit ganzen Zehnern", cross: "Plus/Minus mit Zehnerübergang" }[askLevel.value]
    : { before: "Nachbarzahlen", after: "Nachbarzahlen", plus10: "10 mehr / 10 weniger", minus10: "10 mehr / 10 weniger",
        tenBefore: "Nachbarzehner", tenAfter: "Nachbarzehner" }[question.kind]);
}

function checkAsk() {
  if (askSolved) return;
  const answer = parseInt(answerInput.value, 10);
  if (isNaN(answer)) {
    askMessage.textContent = "Tipp zuerst eine Zahl 🙂";
    askMessage.className = "message";
    return;
  }

  total++;
  if (answer === question.answer) {
    right++;
    askSolved = true;
    // Weg im Feld zeigen: von der Startzahl bis zum Ergebnis
    if (question.step) {
      const lo = Math.min(question.start, answer);
      const hi = Math.max(question.start, answer);
      for (let k = lo + question.step; k < hi; k += question.step) cells[k].classList.add("path");
      askTask.innerHTML = question.text.replace("?", `<b>${answer}</b>`);
    }
    cells[answer].classList.add("found");
    askMessage.textContent = `🎉 Super! Richtig, es ist ${answer}.`;
    askMessage.className = "message right";
    askFlow.solve();
  } else {
    askMessage.textContent = "Nicht ganz. " + (answer < question.answer ? "Es ist mehr." : "Es ist weniger.");
    askMessage.className = "message wrong";
    if (askFlow.miss() >= 2) Fun.hint(askMessage, question.tip);
  }
  updateScore();
}

document.getElementById("checkBtn").addEventListener("click", checkAsk);
document.getElementById("askNext").addEventListener("click", newAsk);
askLevel.addEventListener("change", newAsk);
answerInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (askSolved) newAsk();
  else checkAsk();
});

createNumpad(document.getElementById("pad"), answerInput, { maxLength: 3 });

// ---------- Tabs ----------
const tabs = document.querySelectorAll(".tab");
const modeBoxes = {
  try: document.getElementById("modeTry"),
  find: document.getElementById("modeFind"),
  ask: document.getElementById("modeAsk")
};

function setMode(newMode) {
  mode = newMode;
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
  const box = mode === "calc" ? "ask" : mode;
  for (const key in modeBoxes) modeBoxes[key].classList.toggle("hidden", key !== box);
  info.classList.toggle("hidden", mode !== "try");
  score.classList.toggle("hidden", mode === "try");
  grid.classList.toggle("clickable", mode === "try" || mode === "find");

  if (mode === "try") {
    clearMarks();
    showNumbers("all");
    explain(47);
  }
  if (mode === "find") newFind();
  if (mode === "ask" || mode === "calc") {
    fillLevels();
    newAsk();
  }
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

// ---------- Start ----------
buildGrid();
setMode("try");
