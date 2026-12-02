// ---------- Einstellungen ----------
// Zwei Skalen: wie im Schulbuch (-10 bis +40) oder groß (-50 bis +50).
// Die Höhe der Skala steht im CSS als --h (auf dem Handy kleiner).
const RANGES = {
  school: { min: -10, max: 40 },
  big:    { min: -50, max: 50 }
};
let MIN = -10;
let MAX = 40;

// ---------- Elemente ----------
const scale = document.getElementById("scale");
const scaleRight = document.getElementById("scaleRight");
const mercury = document.getElementById("mercury");
const bigValue = document.getElementById("bigValue");

const tempInput = document.getElementById("tempInput");
const tryMessage = document.getElementById("tryMessage");

const answerInput = document.getElementById("answerInput");
const quizMessage = document.getElementById("quizMessage");
const levelSelect = document.getElementById("level");

let quizTemp = 0;
let right = 0;
let total = 0;
let solved = false;

// Anteil der Skala (0 = ganz unten, 1 = ganz oben)
function frac(temp) {
  return (temp - MIN) / (MAX - MIN);
}

// Position auf der Skala (von unten), passend zu --h
function pos(temp) {
  return `calc(var(--h) * ${frac(temp)})`;
}

// ---------- Skala bauen (links und rechts, wie im Schulbuch) ----------
function buildScale() {
  buildScaleSide(scale);
  buildScaleSide(scaleRight);
}

function buildScaleSide(scale) {
  for (let t = MIN; t <= MAX; t++) {
    const tick = document.createElement("div");
    tick.classList.add("tick");
    if (t === 0) tick.classList.add("zero");
    else if (t % 10 === 0) tick.classList.add("big");
    else if (t % 5 === 0) tick.classList.add("medium");
    else tick.classList.add("small");
    tick.style.bottom = pos(t);
    scale.appendChild(tick);

    // Zahl nur bei 10er Schritten
    if (t % 10 === 0) {
      const label = document.createElement("div");
      label.classList.add("tick-label");
      if (t < 0) label.classList.add("neg");
      if (t > 0) label.classList.add("pos");
      if (t === 0) label.classList.add("zero");
      label.textContent = t > 0 ? "+" + t : t;
      label.style.bottom = pos(t);
      scale.appendChild(label);
    }
  }
}

// ---------- Thermometer anzeigen ----------
// showNumber = false im Übungsmodus (Kind soll selbst ablesen)
function setThermometer(temp, showNumber) {
  // Röhrchen-Innenraum endet 20px unter der untersten Linie
  mercury.style.height = `calc(var(--h) * ${frac(temp)} + 20px)`;

  // Die Farbe (unter 0 blau, über 0 rot) macht das CSS automatisch
  const isCold = temp <= 0;

  if (showNumber) {
    bigValue.textContent = (temp > 0 ? "+" : "") + temp + " °C";
    bigValue.className = "big-value " + (isCold ? "cold-text" : "warm-text");
  } else {
    bigValue.textContent = "? °C";
    bigValue.className = "big-value";
  }
}

// Kleiner Satz, damit das Kind die Temperatur versteht
function describe(temp) {
  if (temp <= -20) return "🥶 Eiskalt! Wie am Nordpol.";
  if (temp < 0)    return "❄️ Minusgrade! Wasser wird zu Eis.";
  if (temp === 0)  return "🧊 Genau 0 Grad – hier gefriert Wasser.";
  if (temp < 10)   return "🧥 Kalt. Jacke anziehen!";
  if (temp < 20)   return "🍂 Kühl. Ein Pulli reicht.";
  if (temp < 30)   return "☀️ Warm! Schönes Wetter.";
  if (temp < 40)   return "🏖️ Heiß! Ab ins Schwimmbad.";
  return "🔥 Super heiß! Wie in der Wüste.";
}

// ---------- Modus 1: Ausprobieren ----------
// silent = true: bei halber Eingabe (z.B. nur "-") nichts meckern
function showTemp(silent) {
  const temp = parseInt(tempInput.value, 10);

  if (isNaN(temp)) {
    if (!silent) tryMessage.textContent = "Bitte eine Zahl tippen 🙂";
    return;
  }
  if (temp < MIN || temp > MAX) {
    tryMessage.textContent = `Nur von ${MIN} bis ${MAX}!`;
    return;
  }

  setThermometer(temp, true);
  tryMessage.textContent = describe(temp);
}

function changeBy(amount) {
  let temp = parseInt(tempInput.value, 10) || 0;
  temp = Math.min(MAX, Math.max(MIN, temp + amount));
  tempInput.value = temp;
  showTemp();
}

document.getElementById("showBtn").addEventListener("click", () => showTemp());
document.getElementById("plusBtn").addEventListener("click", () => changeBy(1));
document.getElementById("minusBtn").addEventListener("click", () => changeBy(-1));
tempInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") showTemp();
});

// ---------- Modus 2: Ablesen üben ----------
function newQuestion() {
  const step = parseInt(levelSelect.value, 10);
  const count = (MAX - MIN) / step;
  let temp;
  do {
    temp = MIN + Math.floor(Math.random() * (count + 1)) * step;
  } while (temp === quizTemp);               // nicht zweimal dieselbe Zahl

  quizTemp = temp;
  solved = false;
  setThermometer(quizTemp, false);
  answerInput.value = "";
  quizMessage.textContent = "";
  quizMessage.className = "message";
  quizFlow.start(quizTemp < 0 ? "Ablesen: Minus-Grade" : "Ablesen: Plus-Grade");
}

const quizFlow = Fun.task({
  check: document.getElementById("checkBtn"),
  next: document.getElementById("nextBtn")
});

function tempLabel(t) {
  return t === 0 ? "0" : withSign(t);
}

// Ablesen-Tipp: zwischen welchen großen Zahlen? (verrät die Lösung nicht)
function betweenTip(t) {
  if (t % 10 === 0) return "Die Flüssigkeit endet genau bei einer großen Zahl. Lies sie ab!";
  const base = t > 0 ? Math.floor(t / 10) * 10 : Math.ceil(t / 10) * 10;   // Richtung 0
  const other = t > 0 ? base + 10 : base - 10;
  const dir = t > 0 ? "nach oben" : "nach unten";
  return `Die Flüssigkeit endet zwischen ${tempLabel(base)} und ${tempLabel(other)}. Zähl die Striche ab ${tempLabel(base)} ${dir}!`;
}

// Anmalen-Tipp: wo man anfängt und wie weit man zählt
function paintTip(t) {
  if (t % 10 === 0) return `Such die ${tempLabel(t)} an der Skala und mal genau bis dorthin.`;
  const base = t > 0 ? Math.floor(t / 10) * 10 : Math.ceil(t / 10) * 10;
  const steps = Math.abs(t - base);
  const dir = t > 0 ? "nach oben" : "nach unten";
  return `Such zuerst die ${tempLabel(base)} an der Skala. Dann zähl ${steps} ${steps === 1 ? "Strich" : "Striche"} ${dir}.`;
}

function checkAnswer() {
  if (solved) return;
  const answer = parseInt(answerInput.value, 10);

  if (isNaN(answer)) {
    quizMessage.textContent = "Tipp zuerst eine Zahl 🙂";
    quizMessage.className = "message";
    return;
  }

  total++;
  if (answer === quizTemp) {
    right++;
    solved = true;
    quizMessage.textContent = "🎉 Super! Richtig!";
    quizMessage.className = "message right";
    quizFlow.solve();
    setThermometer(quizTemp, true);
  } else {
    let tip = answer < quizTemp ? "Es ist wärmer ⬆️" : "Es ist kälter ⬇️";
    if (quizTemp < 0 && answer > 0) tip = "Es ist unter 0! Drück ± für das Minus.";
    quizMessage.textContent = "Nicht ganz. " + tip;
    quizMessage.className = "message wrong";
    if (quizFlow.miss() >= 2) {
      Fun.hint(quizMessage, betweenTip(quizTemp));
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
createNumpad(document.getElementById("padTry"), tempInput, {
  minus: true, maxLength: 2, onChange: () => showTemp(true)
});
createNumpad(document.getElementById("padQuiz"), answerInput, {
  minus: true, maxLength: 2
});

// ---------- Modus 3: Anmalen (wie die Hausübung) ----------
const TASKS_PER_ROUND = 10;
const thermo = document.querySelector(".thermo");
const paintTask = document.getElementById("paintTask");
const paintMessage = document.getElementById("paintMessage");
const paintNext = document.getElementById("paintNext");
const paintCheck = document.getElementById("paintCheck");
const paintLevel = document.getElementById("paintLevel");
const paintProgress = document.getElementById("paintProgress");

let mode = "try";          // "try", "quiz" oder "paint"
let painted = null;        // bis wohin gemalt wurde (null = noch leer)
let paintTarget = null;    // bis wohin es gemalt werden soll
let paintIndex = 0;        // welche Aufgabe (0 bis 9)
let paintStars = 0;        // beim ersten Versuch richtig
let firstTry = true;
let paintSolved = false;
let roundDone = false;
let dragging = false;

function withSign(temp) {
  return temp > 0 ? "+" + temp : String(temp);
}

// Thermometer ganz leer machen
function emptyThermometer() {
  painted = null;
  mercury.style.height = "0px";
  thermo.classList.add("empty");
  bigValue.textContent = "? °C";
  bigValue.className = "big-value";
}

// Bis "temp" anmalen (die Zahl bleibt versteckt)
function paintTo(temp) {
  painted = Math.min(MAX, Math.max(MIN, temp));
  thermo.classList.remove("empty");
  setThermometer(painted, false);
}

// Welche Temperatur ist an dieser Stelle vom Finger/der Maus?
function tempAtPointer(e) {
  const rect = scale.getBoundingClientRect();
  const perDegree = rect.height / (MAX - MIN);
  return Math.round(MIN + (rect.bottom - e.clientY) / perDegree);
}

thermo.addEventListener("pointerdown", (e) => {
  if (mode !== "paint" || paintSolved || roundDone) return;
  dragging = true;
  thermo.setPointerCapture(e.pointerId);
  thermo.classList.add("dragging");
  paintTo(tempAtPointer(e));
});

thermo.addEventListener("pointermove", (e) => {
  if (dragging) paintTo(tempAtPointer(e));
});

function stopDragging() {
  dragging = false;
  thermo.classList.remove("dragging");
}
thermo.addEventListener("pointerup", stopDragging);
thermo.addEventListener("pointercancel", stopDragging);

function nudge(amount) {
  if (paintSolved || roundDone) return;
  paintTo(painted === null ? MIN : painted + amount);
}
document.getElementById("paintUp").addEventListener("click", () => nudge(1));
document.getElementById("paintDown").addEventListener("click", () => nudge(-1));

function updateProgress() {
  paintProgress.textContent = `Aufgabe ${paintIndex + 1} von ${TASKS_PER_ROUND} · ⭐ ${paintStars}`;
}

function newPaintTask() {
  const step = parseInt(paintLevel.value, 10);
  const count = (MAX - MIN) / step;
  let temp;
  do {
    temp = MIN + Math.floor(Math.random() * (count + 1)) * step;
  } while (temp === paintTarget || temp === MIN);   // ganz unten wäre zu einfach

  paintTarget = temp;
  paintSolved = false;
  firstTry = true;
  emptyThermometer();
  paintTask.innerHTML = `Mal an: <b>${withSign(temp)} °C</b>`;
  paintMessage.textContent = "";
  paintMessage.className = "message";
  paintFlow.start(temp < 0 ? "Anmalen: Minus-Grade" : "Anmalen: Plus-Grade");
  updateProgress();
}

const paintFlow = Fun.task({ check: paintCheck, next: paintNext });

function startRound() {
  paintIndex = 0;
  paintStars = 0;
  roundDone = false;
  newPaintTask();
}

function checkPaint() {
  if (paintSolved || roundDone) return;

  if (painted === null) {
    paintMessage.textContent = "Mal zuerst das Thermometer an 🖍️";
    paintMessage.className = "message";
    return;
  }

  if (painted === paintTarget) {
    paintSolved = true;
    if (firstTry) paintStars++;
    paintMessage.textContent = "🎉 Super! Genau richtig!";
    paintMessage.className = "message right";
    paintFlow.solve();
    setThermometer(painted, true);           // jetzt die Zahl zeigen
    paintNext.textContent = paintIndex === TASKS_PER_ROUND - 1
      ? "Ergebnis ansehen 🏆"
      : "Weiter ➜";
    updateProgress();
    return;
  }

  firstTry = false;
  let tip = painted < paintTarget ? "Mal noch höher ⬆️" : "Zu hoch – mal weniger ⬇️";
  if (paintTarget < 0 && painted > 0) tip = "Es ist unter 0 – also nur Blau! ⬇️";
  if (paintTarget > 0 && painted < 0) tip = "Es ist über 0 – es muss auch Rot dabei sein! ⬆️";
  paintMessage.textContent = `Du hast bis ${withSign(painted)} gemalt. ${tip}`;
  paintMessage.className = "message wrong";
  if (paintFlow.miss() >= 2) Fun.hint(paintMessage, paintTip(paintTarget));
}

paintNext.addEventListener("click", () => {
  if (roundDone) {
    startRound();
    return;
  }
  if (paintIndex < TASKS_PER_ROUND - 1) {
    paintIndex++;
    newPaintTask();
    return;
  }
  // Alle 10 Aufgaben geschafft
  roundDone = true;
  paintTask.innerHTML = "🏆 <b>Geschafft!</b>";
  paintMessage.textContent = `${paintStars} von ${TASKS_PER_ROUND} gleich beim ersten Mal richtig!`;
  paintMessage.className = "message right";
  Fun.party();
  paintNext.textContent = "Nochmal 🔁";
  paintProgress.textContent = "";
});

paintCheck.addEventListener("click", checkPaint);
paintLevel.addEventListener("change", startRound);

// ---------- Tabs ----------
const tabs = document.querySelectorAll(".tab");
const modes = {
  try: document.getElementById("modeTry"),
  quiz: document.getElementById("modeQuiz"),
  paint: document.getElementById("modePaint"),
  parts: document.getElementById("modeParts"),
  theory: document.getElementById("modeTheory")
};

function setMode(newMode) {
  mode = newMode;
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
  for (const key in modes) modes[key].classList.toggle("hidden", key !== mode);
  thermo.classList.toggle("paintable", mode === "paint");
  thermo.classList.remove("empty");
  thermo.classList.toggle("parts", mode === "parts");
  document.body.classList.toggle("parts-mode", mode === "parts");
  document.body.classList.toggle("theory-mode", mode === "theory");

  if (mode === "try") showTemp();
  if (mode === "quiz") newQuestion();
  if (mode === "paint") startRound();
  if (mode === "parts") {
    setThermometer(25, true);
    placeBadges();
  }
  if (mode === "theory") setThermometer(0, true);   // 0 °C = Gefrierpunkt
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

// ---------- Modus 4: Teile beschriften ----------
const badges = document.querySelectorAll(".part-badge");

// Wie im Heft: Nummer steht außen, ein Pfeil zeigt genau auf das Teil.
// Alles wird in Pixeln aus dem echten Thermometer berechnet
// (passt also auf Computer, iPad und Handy).
function placeBadges() {
  thermo.querySelectorAll(".part-arrow").forEach((a) => a.remove());

  const tube = thermo.querySelector(".tube");
  const bulbEl = document.getElementById("bulb");
  const width = thermo.offsetWidth;
  const yOf = (t) => scale.offsetTop + scale.offsetHeight * (1 - frac(t));
  const rightEnd = scaleRight.offsetLeft + scaleRight.offsetWidth;   // Ende der rechten Zahlen

  // side = Seite der Nummer, y = Höhe, x = wohin die Pfeilspitze zeigt
  const parts = {
    Glasrohr:    { side: "left",  y: yOf(MAX - 4), x: tube.offsetLeft },
    Skala:       { side: "left",  y: yOf(12),      x: scale.offsetLeft + scale.offsetWidth - 4 },
    Plusgrade:   { side: "right", y: yOf(30),      x: rightEnd },
    Minusgrade:  { side: "right", y: yOf(MIN),     x: rightEnd },
    Flüssigkeit: { side: "right", y: bulbEl.offsetTop + bulbEl.offsetHeight / 2,
                   x: bulbEl.offsetLeft + bulbEl.offsetWidth }
  };

  const BADGE = 30;   // Breite der Nummer
  const GAP = 14;     // Abstand Nummer – Thermometer
  const HEAD = 11;    // Länge der Pfeilspitze

  badges.forEach((badge) => {
    const p = parts[badge.dataset.part];
    const arrow = document.createElement("div");
    arrow.className = "part-arrow";
    arrow.style.top = p.y + "px";
    badge.style.top = p.y + "px";

    if (p.side === "left") {
      badge.style.left = (-GAP - BADGE) + "px";
      const start = -GAP;
      arrow.classList.add("point-right");
      arrow.style.left = start + "px";
      arrow.style.width = Math.max(0, p.x - HEAD - start) + "px";
    } else {
      badge.style.left = (width + GAP) + "px";
      const start = width + GAP;
      arrow.classList.add("point-left");
      arrow.style.left = (p.x + HEAD) + "px";
      arrow.style.width = Math.max(0, start - p.x - HEAD) + "px";
    }
    thermo.appendChild(arrow);
  });
}

// Bei Größenänderung (z. B. iPad drehen) Pfeile neu setzen
window.addEventListener("resize", () => {
  if (mode === "parts") placeBadges();
});

const partsGame = createWordGame(document.getElementById("partsList"), document.getElementById("partsBank"));
const partsMessage = document.getElementById("partsMessage");
document.getElementById("partsCheck").addEventListener("click", () => {
  wordGameMessage(partsGame.check(), partsMessage, partsGame);
});
document.getElementById("partsReset").addEventListener("click", () => {
  partsGame.reset();
  partsMessage.textContent = "";
  partsMessage.className = "message";
});

// ---------- Modus 5: Theorie (Lückentext) ----------
const theoryGame = createWordGame(document.getElementById("theoryText"), document.getElementById("theoryBank"));
const theoryMessage = document.getElementById("theoryMessage");
document.getElementById("theoryCheck").addEventListener("click", () => {
  wordGameMessage(theoryGame.check(), theoryMessage, theoryGame);
});
document.getElementById("theoryReset").addEventListener("click", () => {
  theoryGame.reset();
  theoryMessage.textContent = "";
  theoryMessage.className = "message";
});

// ---------- Skala umschalten ----------
const rangeSelect = document.getElementById("rangeSelect");

function setRange(key) {
  MIN = RANGES[key].min;
  MAX = RANGES[key].max;
  scale.innerHTML = "";
  scaleRight.innerHTML = "";
  buildScale();
  thermo.style.setProperty("--zero", frac(0));   // wo die 0-Linie ist (für Blau/Rot)
  document.getElementById("rangeText").textContent = `${MIN} bis ${MAX}`;
  localStorage.setItem("thermoRange", key);      // Browser merkt sich die Wahl
  rangeSelect.value = key;

  const temp = parseInt(tempInput.value, 10);
  if (isNaN(temp) || temp < MIN || temp > MAX) tempInput.value = 0;
  setMode(mode);
}

rangeSelect.addEventListener("change", () => setRange(rangeSelect.value));

// ---------- Start ----------
setRange(RANGES[localStorage.getItem("thermoRange")] ? localStorage.getItem("thermoRange") : "school");
