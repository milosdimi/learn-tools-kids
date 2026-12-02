// =========================================================
// Kalender: Wochentage, Monate, Jahreszeiten
// (österreichisch: "Jänner")
// =========================================================

const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

const SEASONS = {
  winter:   { name: "Winter",   emoji: "⛄", text: "Es ist kalt, oft liegt Schnee." },
  fruehling: { name: "Frühling", emoji: "🌷", text: "Es wird wärmer, die Blumen blühen." },
  sommer:   { name: "Sommer",   emoji: "☀️", text: "Es ist heiß, die Tage sind lang." },
  herbst:   { name: "Herbst",   emoji: "🍂", text: "Die Blätter werden bunt und fallen." }
};
const SEASON_ORDER = ["winter", "fruehling", "sommer", "herbst"];

const MONTHS = [
  { name: "Jänner",    days: 31, season: "winter" },
  { name: "Februar",   days: 28, season: "winter" },
  { name: "März",      days: 31, season: "fruehling" },
  { name: "April",     days: 30, season: "fruehling" },
  { name: "Mai",       days: 31, season: "fruehling" },
  { name: "Juni",      days: 30, season: "sommer" },
  { name: "Juli",      days: 31, season: "sommer" },
  { name: "August",    days: 31, season: "sommer" },
  { name: "September", days: 30, season: "herbst" },
  { name: "Oktober",   days: 31, season: "herbst" },
  { name: "November",  days: 30, season: "herbst" },
  { name: "Dezember",  days: 31, season: "winter" }
];

// Was passiert wann? (für "Jahreszeiten")
const EVENTS = [
  { emoji: "⛄", text: "Einen Schneemann bauen", season: "winter" },
  { emoji: "⛷️", text: "Skifahren", season: "winter" },
  { emoji: "🎄", text: "Weihnachten", season: "winter" },
  { emoji: "🎆", text: "Silvester", season: "winter" },
  { emoji: "🎭", text: "Fasching", season: "winter" },
  { emoji: "🌷", text: "Die Tulpen blühen", season: "fruehling" },
  { emoji: "🐣", text: "Ostern", season: "fruehling" },
  { emoji: "🐝", text: "Die Bienen fliegen wieder aus", season: "fruehling" },
  { emoji: "💐", text: "Muttertag", season: "fruehling" },
  { emoji: "🏊", text: "Baden im See", season: "sommer" },
  { emoji: "🍦", text: "Viel Eis essen, weil es heiß ist", season: "sommer" },
  { emoji: "🎒", text: "Die großen Ferien", season: "sommer" },
  { emoji: "🍓", text: "Erdbeeren pflücken", season: "sommer" },
  { emoji: "🍂", text: "Die Blätter fallen von den Bäumen", season: "herbst" },
  { emoji: "🌰", text: "Kastanien sammeln", season: "herbst" },
  { emoji: "🪁", text: "Drachen steigen lassen", season: "herbst" },
  { emoji: "🏫", text: "Die Schule beginnt wieder", season: "herbst" },
  { emoji: "🎃", text: "Kürbisse ernten", season: "herbst" }
];

// ---------- Elemente ----------
const learnView = document.getElementById("learnView");
const quizView = document.getElementById("quizView");
const learnInfo = document.getElementById("learnInfo");
const qEmoji = document.getElementById("qEmoji");
const qBig = document.getElementById("qBig");
const qTask = document.getElementById("qTask");
const qChoices = document.getElementById("qChoices");
const qMessage = document.getElementById("qMessage");

let mode = "learn";
let question = null;       // { task, big, emoji, kind, answer, tip, after }
let solved = false;
let lastKey = "";
let right = 0;
let total = 0;
const flow = Fun.task({ next: document.getElementById("qNext") });

function rand(n) {
  return Math.floor(Math.random() * n);
}

function wrap(i, n) {
  return ((i % n) + n) % n;
}

function listText(list) {
  return list.slice(0, -1).join(", ") + " und " + list[list.length - 1];
}

// ---------- Modus 1: Entdecken ----------
function buildLearn() {
  const week = document.getElementById("week");
  DAYS.forEach((d, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-chip" + (i >= 5 ? " weekend" : "");
    btn.innerHTML = `<b>${d.slice(0, 2)}</b><small>${d}</small>`;
    btn.addEventListener("click", () => {
      select(btn);
      const before = DAYS[wrap(i - 1, 7)];
      const after = DAYS[wrap(i + 1, 7)];
      learnInfo.innerHTML = `<b>${d}</b> ist der ${i + 1}. Tag der Woche.<br>` +
        `Davor: ${before} · Danach: ${after}` +
        (i >= 5 ? "<br>🎉 Das ist Wochenende!" : "");
    });
    week.appendChild(btn);
  });

  const year = document.getElementById("year");
  MONTHS.forEach((m, i) => {
    const s = SEASONS[m.season];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "month-tile " + m.season;
    btn.innerHTML = `<span>${s.emoji}</span><b>${m.name}</b>`;
    btn.addEventListener("click", () => {
      select(btn);
      const days = m.days === 28 ? "28 Tage (alle 4 Jahre 29)" : m.days + " Tage";
      learnInfo.innerHTML = `<b>${m.name}</b> ist der ${i + 1}. Monat.<br>` +
        `Er hat ${days}.<br>${s.emoji} Jahreszeit: ${s.name}. ${s.text}`;
    });
    year.appendChild(btn);
  });
}

function select(btn) {
  document.querySelectorAll(".day-chip, .month-tile").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
}

// ---------- Fragen ----------
function makeDayQuestion() {
  const i = rand(7);
  const d = DAYS[i];
  const kinds = [
    { key: "after", step: 1, task: `Welcher Tag kommt <b>nach</b> ${d}?`, big: `${d} ➜ ?` },
    { key: "before", step: -1, task: `Welcher Tag kommt <b>vor</b> ${d}?`, big: `? ➜ ${d}` },
    { key: "morgen", step: 1, task: `Heute ist ${d}. Welcher Tag ist <b>morgen</b>?`, big: `Heute: ${d}` },
    { key: "uebermorgen", step: 2, task: `Heute ist ${d}. Welcher Tag ist <b>übermorgen</b>?`, big: `Heute: ${d}` },
    { key: "gestern", step: -1, task: `Heute ist ${d}. Welcher Tag war <b>gestern</b>?`, big: `Heute: ${d}` },
    { key: "vorgestern", step: -2, task: `Heute ist ${d}. Welcher Tag war <b>vorgestern</b>?`, big: `Heute: ${d}` }
  ];
  const k = kinds[rand(kinds.length)];
  const n = Math.abs(k.step);
  const dir = k.step > 0 ? "weiter" : "zurück";
  return {
    key: k.key + i, task: k.task, big: k.big, emoji: "📆",
    options: DAYS, answer: DAYS[wrap(i + k.step, 7)],
    tip: `Sag die Woche auf: ${listText(DAYS)}. Geh von ${d} aus ${n} ${n === 1 ? "Tag" : "Tage"} ${dir}.`
  };
}

function makeMonthQuestion() {
  const i = rand(12);
  const m = MONTHS[i];
  const names = MONTHS.map((x) => x.name);
  const order = `Jänner, Februar, März … zähl weiter bis ${m.name}!`;
  const kinds = [
    () => ({ key: "after" + i, task: `Welcher Monat kommt <b>nach</b> ${m.name}?`, big: `${m.name} ➜ ?`,
      options: names, answer: names[wrap(i + 1, 12)], tip: `Sag die Monate der Reihe nach auf: ${order}` }),
    () => ({ key: "before" + i, task: `Welcher Monat kommt <b>vor</b> ${m.name}?`, big: `? ➜ ${m.name}`,
      options: names, answer: names[wrap(i - 1, 12)], tip: `Sag die Monate der Reihe nach auf: ${order}` }),
    () => ({ key: "nr" + i, task: `Welcher ist der <b>${i + 1}. Monat</b> im Jahr?`, big: `${i + 1}. Monat`,
      options: names, answer: m.name, tip: `Zähl mit den Fingern: Jänner ist 1, Februar ist 2, März ist 3 …` }),
    () => ({ key: "days" + i, task: `Wie viele Tage hat der <b>${m.name}</b>?`, big: m.name,
      options: ["28", "30", "31"], answer: String(m.days),
      tip: "Knöchel-Trick: Mach eine Faust und zähl die Monate auf Knöcheln und Lücken. Knöchel = 31 Tage, Lücke = 30 Tage. Nur der Februar hat 28." }),
    () => ({ key: "season" + i, task: `In welcher Jahreszeit ist der <b>${m.name}</b>?`, big: m.name,
      options: SEASON_ORDER.map((s) => SEASONS[s].name), answer: SEASONS[m.season].name,
      tip: "Winter: Dezember, Jänner, Februar · Frühling: März, April, Mai · Sommer: Juni, Juli, August · Herbst: September, Oktober, November" })
  ];
  return { emoji: "🗓️", ...kinds[rand(kinds.length)]() };
}

function makeSeasonQuestion() {
  const e = EVENTS[rand(EVENTS.length)];
  return {
    key: e.text, task: `„${e.text}“ – in welcher <b>Jahreszeit</b> ist das?`, big: e.text, emoji: e.emoji,
    options: SEASON_ORDER.map((s) => `${SEASONS[s].emoji} ${SEASONS[s].name}`),
    answer: `${SEASONS[e.season].emoji} ${SEASONS[e.season].name}`,
    tip: SEASON_ORDER.map((s) => `${SEASONS[s].name}: ${SEASONS[s].text}`).join(" · ")
  };
}

const MAKERS = { days: makeDayQuestion, months: makeMonthQuestion, seasons: makeSeasonQuestion };

function newQuestion() {
  do { question = MAKERS[mode](); } while (question.key === lastKey);
  lastKey = question.key;
  solved = false;

  qEmoji.textContent = question.emoji;
  qBig.textContent = question.big;
  qTask.innerHTML = question.task;
  qMessage.textContent = "";
  qMessage.className = "message";

  qChoices.innerHTML = "";
  qChoices.className = "choices " + (question.options.length > 7 ? "many" : question.options.length === 7 ? "seven" : "few");
  question.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.textContent = opt;
    btn.addEventListener("click", () => check(opt, btn));
    qChoices.appendChild(btn);
  });
  const k = String(question.key);
  flow.start(mode === "days" ? "Wochentage (gestern, morgen …)"
    : mode === "seasons" ? "Jahreszeiten"
    : k.startsWith("days") ? "Wie viele Tage hat der Monat?"
    : k.startsWith("season") ? "Monate und Jahreszeiten"
    : "Monate der Reihe nach");
}

function check(opt, btn) {
  if (solved) return;
  total++;
  if (opt === question.answer) {
    right++;
    solved = true;
    btn.classList.add("correct");
    qMessage.textContent = `🎉 Richtig! ${question.answer}.`;
    qMessage.className = "message right";
    flow.solve();
  } else {
    btn.classList.add("wrong");
    btn.disabled = true;
    qMessage.textContent = "Nicht ganz – versuch es nochmal!";
    qMessage.className = "message wrong";
    if (flow.miss() >= 2) Fun.hint(qMessage, question.tip);
  }
  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

document.getElementById("qNext").addEventListener("click", newQuestion);

// ---------- Tabs ----------
const tabs = document.querySelectorAll(".tab");

function setMode(newMode) {
  mode = newMode;
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
  const learning = mode === "learn";
  document.getElementById("modeLearn").classList.toggle("hidden", !learning);
  document.getElementById("modeQuiz").classList.toggle("hidden", learning);
  learnView.classList.toggle("hidden", !learning);
  quizView.classList.toggle("hidden", learning);
  if (!learning) newQuestion();
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

// ---------- Start ----------
buildLearn();
document.querySelector(".day-chip").click();
setMode("learn");
