// =========================================================
// Kalt oder warm? – wie im Heft: Bild ansehen, kalt oder warm wählen
// =========================================================

const ITEMS = [
  // ---- kalt ----
  { emoji: "❄️", name: "Schneeflocke",  answer: "kalt", info: "Schnee gibt es nur, wenn es unter 0 °C hat." },
  { emoji: "🧊", name: "Eiswürfel",     answer: "kalt", info: "Eis ist gefrorenes Wasser. Wasser gefriert bei 0 °C." },
  { emoji: "⛄", name: "Schneemann",    answer: "kalt", info: "Wenn es warm wird, schmilzt der Schneemann." },
  { emoji: "🍦", name: "Speiseeis",     answer: "kalt", info: "Eis kommt aus dem Tiefkühler. Brrr!" },
  { emoji: "🏔️", name: "Schneeberg",    answer: "kalt", info: "Oben auf hohen Bergen liegt oft Schnee." },
  { emoji: "🐧", name: "Pinguin",       answer: "kalt", info: "Pinguine leben dort, wo es eiskalt ist." },
  { emoji: "🌨️", name: "Schneefall",    answer: "kalt", info: "Wenn es schneit, ist es draußen sehr kalt." },
  { emoji: "⛸️", name: "Eislaufen",     answer: "kalt", info: "Zum Eislaufen braucht man Eis – und das ist kalt." },
  { emoji: "🌬️", name: "eisiger Wind",  answer: "kalt", info: "Im Winter bläst oft ein kalter Wind." },
  // ---- warm ----
  { emoji: "☀️", name: "Sonne",         answer: "warm", info: "Die Sonne wärmt uns – im Sommer ist es heiß." },
  { emoji: "🔥", name: "Feuer",         answer: "warm", info: "Feuer ist sehr heiß. Nicht anfassen!" },
  { emoji: "☕", name: "heißer Tee",    answer: "warm", info: "Tee wird mit kochendem Wasser gemacht. Wasser kocht bei 100 °C." },
  { emoji: "🍲", name: "Suppe",         answer: "warm", info: "Eine Suppe isst man warm. Vorsicht, heiß!" },
  { emoji: "🛁", name: "Badewanne",     answer: "warm", info: "Ein Bad ist schön warm." },
  { emoji: "🕯️", name: "Kerze",         answer: "warm", info: "Die Flamme einer Kerze ist heiß." },
  { emoji: "🧤", name: "Handschuhe",    answer: "warm", info: "Handschuhe halten deine Hände warm." },
  { emoji: "🧣", name: "Schal",         answer: "warm", info: "Ein Schal hält deinen Hals warm." },
  { emoji: "🥾", name: "Winterstiefel", answer: "warm", info: "Winterstiefel halten deine Füße warm." },
  { emoji: "🏜️", name: "Wüste",         answer: "warm", info: "In der Wüste ist es am Tag sehr heiß." },
  { emoji: "🏖️", name: "Strand",        answer: "warm", info: "Im Sommer am Strand ist es schön warm." },
  { emoji: "🍕", name: "Pizza",         answer: "warm", info: "Eine Pizza kommt heiß aus dem Ofen." }
];

const TASKS_PER_ROUND = 10;

// ---------- Elemente ----------
const kwEmoji = document.getElementById("kwEmoji");
const kwName = document.getElementById("kwName");
const kwInfo = document.getElementById("kwInfo");
const kwMessage = document.getElementById("kwMessage");
const kwNext = document.getElementById("kwNext");
const kwProgress = document.getElementById("kwProgress");
const buttons = document.querySelectorAll(".kw-btn");

let round = [];       // die 10 Bilder dieser Runde
let index = 0;
let stars = 0;
let firstTry = true;
let solved = false;
let roundDone = false;

function shuffle(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function current() {
  return round[index];
}

function showItem() {
  const item = current();
  kwEmoji.textContent = item.emoji;
  kwName.textContent = item.name;
  kwInfo.textContent = "";
  kwEmoji.className = "kw-emoji";
  solved = false;
  firstTry = true;
  buttons.forEach((b) => b.classList.remove("correct", "wrong"));
  kwMessage.textContent = "";
  kwMessage.className = "message";
  kwNext.classList.add("hidden");
  kwProgress.textContent = `Bild ${index + 1} von ${TASKS_PER_ROUND} · ⭐ ${stars}`;
}

function startRound() {
  round = shuffle(ITEMS).slice(0, TASKS_PER_ROUND);
  index = 0;
  stars = 0;
  roundDone = false;
  showItem();
}

function answer(choice, btn) {
  if (solved || roundDone) return;
  const item = current();

  if (firstTry) Fun.record("kaltwarm", item.answer === "kalt" ? "Kalte Dinge erkennen" : "Warme Dinge erkennen", choice === item.answer);
  if (choice === item.answer) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    kwEmoji.classList.add(item.answer === "kalt" ? "is-cold" : "is-warm");
    kwMessage.textContent = `🎉 Richtig! Das ist ${item.answer}.`;
    kwMessage.className = "message right";
    Fun.right();
    kwInfo.textContent = item.info;
    kwNext.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
    kwNext.classList.remove("hidden");
    kwProgress.textContent = `Bild ${index + 1} von ${TASKS_PER_ROUND} · ⭐ ${stars}`;
  } else {
    firstTry = false;
    btn.classList.add("wrong");
    kwMessage.textContent = "Nicht ganz – überleg nochmal!";
    kwMessage.className = "message wrong";
    Fun.wrong();
  }
}

buttons.forEach((btn) => btn.addEventListener("click", () => answer(btn.dataset.answer, btn)));

kwNext.addEventListener("click", () => {
  if (roundDone) {
    startRound();
    return;
  }
  if (index < TASKS_PER_ROUND - 1) {
    index++;
    showItem();
    return;
  }
  // Runde fertig
  roundDone = true;
  kwEmoji.textContent = "🏆";
  kwEmoji.className = "kw-emoji";
  kwName.textContent = "Geschafft!";
  kwInfo.textContent = "";
  kwMessage.textContent = `${stars} von ${TASKS_PER_ROUND} gleich beim ersten Mal richtig!`;
  kwMessage.className = "message right";
  Fun.party();
  kwNext.textContent = "Nochmal 🔁";
  kwProgress.textContent = "";
});

// ---------- Start ----------
startRound();
