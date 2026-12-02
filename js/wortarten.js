// =========================================================
// Wortarten: Namenwort, Tunwort (Zeitwort), Wiewort (Eigenschaftswort)
//  - Sortieren: Ein Wort kommt in den richtigen Korb.
//  - Finden: Welches der drei Wörter ist ein Tunwort?
// Die Wörter stehen in js/shared/woerter.js.
// =========================================================

const TASKS_PER_ROUND = 10;
const KIND_KEYS = ["nomen", "verb", "adj"];

const visual = document.getElementById("visual");
const word = document.getElementById("word");
const proof = document.getElementById("proof");
const task = document.getElementById("task");
const choices = document.getElementById("choices");
const message = document.getElementById("message");
const next = document.getElementById("next");
const progress = document.getElementById("progress");
const tabs = document.querySelectorAll(".tab");

let mode = "sort";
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

// Name mit Zusatz, z. B. "Tunwort (Zeitwort)"
const kindLabel = (k) => KINDS[k].name + (KINDS[k].extra ? ` (${KINDS[k].extra})` : "");

// Gleiches Wort nicht zweimal in einer Runde
function makeRound() {
  const used = new Set();
  const fresh = (kind) => {
    for (;;) {
      const w = kindWord(kind);
      if (!used.has(w.w)) { used.add(w.w); return w; }
    }
  };
  const plan = shuffle([...KIND_KEYS, ...KIND_KEYS, ...KIND_KEYS, KIND_KEYS[Math.floor(Math.random() * 3)]]);
  return plan.map((kind) => {
    if (mode === "sort") return { type: "sort", answer: fresh(kind) };
    // Finden: ein Wort von jeder Art, gesucht ist "kind"
    const options = shuffle(KIND_KEYS.map((k) => fresh(k)));
    return { type: "find", kind, options, answer: options.find((o) => o.kind === kind) };
  });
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

function addButton(html, cls, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "choice " + cls;
  btn.innerHTML = html;
  btn.addEventListener("click", () => onClick(btn));
  choices.appendChild(btn);
}

function showTask() {
  const q = round[index];
  solved = false;
  firstTry = true;
  proof.textContent = "";
  message.textContent = "";
  message.className = "message";
  choices.innerHTML = "";
  choices.className = "choices three kinds";

  if (q.type === "sort") {
    visual.innerHTML = `<span class="mix-emoji">${q.answer.e}</span>`;
    word.textContent = q.answer.w;
    task.textContent = "In welchen Korb gehört das Wort?";
    KIND_KEYS.forEach((k) => addButton(
      `<span class="kind-icon">${KINDS[k].icon}</span>${KINDS[k].name}${KINDS[k].extra ? `<small>${KINDS[k].extra}</small>` : ""}`,
      `kind-${k}`, (btn) => check(k === q.answer.kind, btn, k)));
  } else {
    visual.innerHTML = `<span class="mix-emoji">${KINDS[q.kind].icon}</span>`;
    word.textContent = q.options.map((o) => o.w).join(", ");
    task.innerHTML = `Welches Wort ist ein <b>${kindLabel(q.kind)}</b>?`;
    q.options.forEach((o) => addButton(`<span class="rhyme-emoji">${o.e}</span>${o.w}`, "", (btn) => check(o === q.answer, btn, o.kind)));
  }
  next.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
  updateProgress();
  flow.start({ nomen: "Namenwörter erkennen", verb: "Tunwörter erkennen", adj: "Wiewörter erkennen" }[q.answer.kind]
    + (q.type === "find" ? " (finden)" : ""));
}

function check(ok, btn, picked) {
  if (solved || finished) return;
  const q = round[index];
  if (ok) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    word.textContent = q.answer.w;
    proof.textContent = q.answer.proof;
    message.textContent = `🎉 Richtig! „${q.answer.w}“ ist ein ${kindLabel(q.answer.kind)}.`;
    message.className = "message right";
    flow.solve();
    updateProgress();
    return;
  }
  firstTry = false;
  btn.classList.add("wrong");
  btn.disabled = true;
  message.textContent = q.type === "sort"
    ? `„${q.answer.w}“ ist kein ${KINDS[picked].name}. Probier es nochmal!`
    : `Das ist ein ${KINDS[picked].name}. Probier es nochmal!`;
  message.className = "message wrong";
  flow.miss();
  // Nur 3 Knöpfe: Tipp schon nach dem 1. Fehler
  Fun.hint(message, KIND_TIP);
}

function finish() {
  finished = true;
  index = TASKS_PER_ROUND;
  updateProgress();
  visual.innerHTML = `<span class="mix-emoji">🏆</span>`;
  word.textContent = "Geschafft!";
  proof.textContent = "";
  task.textContent = "";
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

tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => t.classList.toggle("active", t === tab));
  mode = tab.dataset.mode;
  startRound();
}));

function startRound() {
  round = makeRound();
  index = 0;
  stars = 0;
  finished = false;
  showTask();
}

startRound();
