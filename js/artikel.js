// =========================================================
// der, die oder das? – Bild ansehen, Begleiter wählen.
// Farben wie oft in der Schule: der = blau, die = rot, das = grün.
// =========================================================

const TASKS_PER_ROUND = 10;
const ARTICLES = ["der", "die", "das"];

const visual = document.getElementById("visual");
const word = document.getElementById("word");
const plural = document.getElementById("plural");
const choices = document.getElementById("choices");
const message = document.getElementById("message");
const next = document.getElementById("next");
const progress = document.getElementById("progress");

let round = [];
let index = 0;
let stars = 0;
let firstTry = true;
let solved = false;
let finished = false;
const flow = Fun.task({ next });

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 10 Wörter: der, die und das ungefähr gleich oft
function makeRound() {
  const groups = ARTICLES.map((a) => shuffle(WORDS.filter((w) => w.art === a)));
  const plan = shuffle([0, 0, 0, 1, 1, 1, 2, 2, 2, Math.floor(Math.random() * 3)]);
  return plan.map((g) => groups[g].pop());
}

function updateProgress() {
  progress.innerHTML = "";
  for (let i = 0; i < TASKS_PER_ROUND; i++) {
    const dot = document.createElement("span");
    dot.className = "mix-dot" + (i < index ? " done" : i === index ? " now" : "");
    progress.appendChild(dot);
  }
  const label = document.createElement("b");
  label.textContent = ` ⭐ ${stars}`;
  progress.appendChild(label);
}

function showTask() {
  const item = round[index];
  solved = false;
  firstTry = true;
  visual.innerHTML = `<span class="mix-emoji">${item.e}</span>`;
  word.innerHTML = `<span class="art-gap">___</span> ${Woerter.word(item)}`;
  plural.textContent = "";
  message.textContent = "";
  message.className = "message";
  choices.innerHTML = "";
  choices.className = "choices three";
  ARTICLES.forEach((a) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `choice art-${a}`;
    btn.textContent = a;
    btn.addEventListener("click", () => check(a, btn));
    choices.appendChild(btn);
  });
  next.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
  updateProgress();
  flow.start(`Begleiter „${item.art}“`);
}

function check(a, btn) {
  if (solved || finished) return;
  const item = round[index];
  if (a === item.art) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    word.innerHTML = `<span class="art-word ${a}">${a}</span> ${Woerter.word(item)}`;
    plural.textContent = `${Woerter.one(item)} ${Woerter.word(item)} – viele ${item.pl}`;
    message.textContent = `🎉 Richtig! Es heißt: ${a} ${Woerter.word(item)}.`;
    message.className = "message right";
    flow.solve();
    updateProgress();
  } else {
    firstTry = false;
    btn.classList.add("wrong");
    btn.disabled = true;
    message.textContent = "Nicht ganz – sag es laut und probier nochmal!";
    message.className = "message wrong";
    flow.miss();
    // Tipp schon nach dem 1. Fehler: bei nur 3 Knöpfen wäre der 2. Fehler zu spät
    Fun.hint(message, item.art === "die"
      ? `Sag „eine ${Woerter.word(item)}“. Passt „eine“? Dann heißt es die.`
      : `Man sagt „ein ${Woerter.word(item)}“ – also nicht die!`);
  }
}

function finish() {
  finished = true;
  index = TASKS_PER_ROUND;
  updateProgress();
  visual.innerHTML = `<span class="mix-emoji">🏆</span>`;
  word.textContent = "Geschafft!";
  plural.textContent = "";
  choices.innerHTML = "";
  message.textContent = `Du hast ${stars} von ${TASKS_PER_ROUND} gleich beim ersten Mal richtig!`;
  message.className = "message right";
  Fun.party();
  next.textContent = "Nochmal 🔁";
  next.classList.remove("hidden");
}

next.addEventListener("click", () => {
  if (finished) { startRound(); return; }
  if (index < TASKS_PER_ROUND - 1) {
    index++;
    showTask();
  } else {
    finish();
  }
});

function startRound() {
  round = makeRound();
  index = 0;
  stars = 0;
  finished = false;
  showTask();
}

startRound();
