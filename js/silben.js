// =========================================================
// Silben klatschen: Wie viele Silben hat das Wort?
// Nach dem Lösen sieht man die Silbenbögen (wie im Heft).
// =========================================================

const TASKS_PER_ROUND = 10;

const visual = document.getElementById("visual");
const word = document.getElementById("word");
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

// 10 Wörter: von jeder Silbenzahl etwas dabei
function makeRound() {
  const groups = [1, 2, 3, 4].map((n) => shuffle(WORDS.filter((w) => Woerter.count(w) === n)));
  const plan = shuffle([1, 1, 2, 2, 2, 3, 3, 3, 4, 4]);
  return plan.map((n) => groups[n - 1].pop());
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
  word.textContent = Woerter.word(item);
  message.textContent = "";
  message.className = "message";
  choices.innerHTML = "";
  choices.className = "choices four";
  for (let n = 1; n <= 4; n++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.textContent = n;
    btn.setAttribute("aria-label", n === 1 ? "1 Silbe" : `${n} Silben`);
    btn.addEventListener("click", () => check(n, btn));
    choices.appendChild(btn);
  }
  next.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
  updateProgress();
  const syl = Woerter.count(item);
  flow.start(`Wörter mit ${syl} ${syl === 1 ? "Silbe" : "Silben"}`);
}

function check(n, btn) {
  if (solved || finished) return;
  const item = round[index];
  const count = Woerter.count(item);
  if (n === count) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    word.innerHTML = Woerter.arcsHtml(item);
    message.textContent = `🎉 Richtig! ${Woerter.syllables(item).join(" – ")}: ${count} ${count === 1 ? "Silbe" : "Silben"}.`;
    message.className = "message right";
    flow.solve();
    updateProgress();
  } else {
    firstTry = false;
    btn.classList.add("wrong");
    btn.disabled = true;
    message.textContent = n < count ? "Das sind zu wenig – klatsch nochmal!" : "Das sind zu viele – klatsch nochmal!";
    message.className = "message wrong";
    if (flow.miss() >= 2) {
      word.innerHTML = Woerter.vowelsHtml(item);
      Fun.hint(message, "In jeder Silbe steckt ein Selbstlaut. Zähl die roten Stellen!");
    }
  }
}

function finish() {
  finished = true;
  index = TASKS_PER_ROUND;
  updateProgress();
  visual.innerHTML = `<span class="mix-emoji">🏆</span>`;
  word.textContent = "Geschafft!";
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
