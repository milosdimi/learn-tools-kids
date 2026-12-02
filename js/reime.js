// =========================================================
// Reime: "Was reimt sich auf …?" und "Was reimt sich nicht?"
// Die Wörter stehen in js/shared/woerter.js (RHYMES).
// =========================================================

const TASKS_PER_ROUND = 10;

const visual = document.getElementById("visual");
const word = document.getElementById("word");
const task = document.getElementById("task");
const choices = document.getElementById("choices");
const message = document.getElementById("message");
const next = document.getElementById("next");
const progress = document.getElementById("progress");
const tabs = document.querySelectorAll(".tab");

let mode = "match";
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

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const toWord = ([e, w], group) => ({ e, w, end: group.end });

// Ein Wort aus einer anderen Gruppe (reimt sich sicher nicht)
function others(group, count) {
  return shuffle(RHYMES.filter((g) => g !== group)).slice(0, count).map((g) => toWord(pick(g.words), g));
}

// "Was reimt sich auf Haus?" – 1 richtig, 3 falsch
function makeMatch(group) {
  const [a, b] = shuffle(group.words);
  const target = toWord(a, group);
  const answer = toWord(b, group);
  return { type: "match", target, answer, end: group.end, options: shuffle([answer, ...others(group, 3)]) };
}

// "Was reimt sich nicht?" – 2 reimen sich, 1 passt nicht
function makeOdd(group) {
  const [a, b] = shuffle(group.words);
  const pair = [toWord(a, group), toWord(b, group)];
  const answer = others(group, 1)[0];
  return { type: "odd", pair, answer, end: group.end, options: shuffle([...pair, answer]) };
}

function makeRound() {
  const groups = shuffle(RHYMES).slice(0, TASKS_PER_ROUND);
  return groups.map((g) => (mode === "match" ? makeMatch(g) : makeOdd(g)));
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
  const q = round[index];
  solved = false;
  firstTry = true;
  if (q.type === "match") {
    visual.innerHTML = `<span class="mix-emoji">${q.target.e}</span>`;
    word.textContent = q.target.w;
    task.innerHTML = `Was reimt sich auf <b>${q.target.w}</b>?`;
  } else {
    visual.innerHTML = `<span class="mix-emoji">🎵</span>`;
    word.textContent = q.options.map((o) => o.w).join(", ");
    task.innerHTML = `Welches Wort reimt sich <b>nicht</b>?`;
  }
  message.textContent = "";
  message.className = "message";
  choices.innerHTML = "";
  choices.className = "choices rhyme" + (q.options.length === 3 ? " three" : "");
  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.innerHTML = `<span class="rhyme-emoji">${opt.e}</span>${opt.w}`;
    btn.addEventListener("click", () => check(opt, btn));
    choices.appendChild(btn);
  });
  next.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
  updateProgress();
  flow.start(q.type === "match" ? "Reimwort finden" : "Was reimt sich nicht?");
}

function check(opt, btn) {
  if (solved || finished) return;
  const q = round[index];
  if (opt === q.answer) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    if (q.type === "match") {
      word.innerHTML = `${rhymeHtml(q.target.w, q.end)} – ${rhymeHtml(q.answer.w, q.end)}`;
      message.textContent = `🎉 Richtig! ${q.target.w} und ${q.answer.w} reimen sich.`;
    } else {
      word.innerHTML = `${rhymeHtml(q.pair[0].w, q.end)} – ${rhymeHtml(q.pair[1].w, q.end)}`;
      message.textContent = `🎉 Richtig! ${q.pair[0].w} und ${q.pair[1].w} reimen sich – ${q.answer.w} passt nicht.`;
    }
    message.className = "message right";
    flow.solve();
    updateProgress();
    return;
  }

  firstTry = false;
  btn.classList.add("wrong");
  btn.disabled = true;
  message.className = "message wrong";
  const misses = flow.miss();
  if (q.type === "match") {
    message.textContent = `${q.target.w} und ${opt.w} reimen sich nicht. Hör nochmal hin!`;
    if (misses >= 2) {
      word.innerHTML = rhymeHtml(q.target.w, q.end);
      Fun.hint(message, `Hör auf das Ende von ${q.target.w}: …${q.end}. Welches Wort endet genauso?`);
    }
  } else {
    message.textContent = `${opt.w} reimt sich mit einem anderen Wort. Sag alle laut!`;
    // Nur 3 Knöpfe: Tipp schon nach dem 1. Fehler
    Fun.hint(message, `Zwei Wörter enden gleich: …${q.end}. Welches klingt anders?`);
  }
}

function finish() {
  finished = true;
  index = TASKS_PER_ROUND;
  updateProgress();
  visual.innerHTML = `<span class="mix-emoji">🏆</span>`;
  word.textContent = "Geschafft!";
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
