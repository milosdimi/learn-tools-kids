// =========================================================
// Tagesmix: jeden Tag 10 gemischte Aufgaben aus allen Spielen.
// Am selben Tag gibt es dieselben Aufgaben (Zufall mit dem Datum als Startwert).
// =========================================================

const TASKS_PER_ROUND = 10;
const STORE_KEY = "tagesmix";

// ---------- Zufall mit Startwert ----------
function makeRng(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let rnd = Math.random;
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (list) => list[Math.floor(rnd() * list.length)];
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Antwort + passende falsche Zahlen, ohne doppelte, gemischt
function numberOptions(answer, wrongs, unit = "") {
  const set = [answer];
  for (const w of wrongs) {
    if (set.length === 4) break;
    if (w > 0 && !set.includes(w)) set.push(w);
  }
  let k = 1;
  while (set.length < 4) {
    if (!set.includes(answer + k)) set.push(answer + k);
    k++;
  }
  return shuffle(set).map((n) => n + unit);
}

// ---------- Daten ----------
const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const MONTHS = ["Jänner", "Februar", "März", "April", "Mai", "Juni", "Juli", "August",
  "September", "Oktober", "November", "Dezember"];
const HOUR_WORDS = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht",
  "neun", "zehn", "elf", "zwölf"];

// ---------- Aufgaben-Bausteine (einer pro Spiel) ----------
const MAKERS = {
  einmaleins() {
    const b = pick([2, 3, 4, 5, 10]);
    const a = int(2, 10);
    const ans = a * b;
    return { emoji: "✖️", game: "Einmaleins", task: `${a} · ${b} = ?`,
      options: numberOptions(ans, [ans + b, ans - b, ans + 1, ans - 1]), answer: String(ans),
      tip: `Zähl immer ${b} dazu: ${b}, ${2 * b}, ${3 * b} …` };
  },

  hunderter() {
    if (rnd() < 0.5) {
      const a = int(11, 89);
      const b = int(2, 9);
      const plus = rnd() < 0.5 || a - b < 1;
      const ans = plus ? a + b : a - b;
      return { emoji: "💯", game: "Hunderterfeld", task: `${a} ${plus ? "+" : "−"} ${b} = ?`,
        options: numberOptions(ans, [ans + 10, ans - 10, ans + 1, ans - 1]), answer: String(ans),
        tip: "Rechne zuerst bis zum nächsten Zehner, dann den Rest." };
    }
    const n = int(12, 98);
    const before = rnd() < 0.5;
    const ans = before ? n - 1 : n + 1;
    return { emoji: "💯", game: "Hunderterfeld",
      task: `Welche Zahl kommt direkt <b>${before ? "vor" : "nach"}</b> der ${n}?`,
      options: numberOptions(ans, [before ? n + 1 : n - 1, ans + 10, ans - 10]), answer: String(ans),
      tip: before ? "Die Zahl davor ist um 1 kleiner." : "Die Zahl danach ist um 1 größer." };
  },

  uhr() {
    const h = int(1, 12);
    const half = rnd() < 0.5;
    const next = h === 12 ? 1 : h + 1;
    // "ein Uhr" (nicht "eins Uhr"), aber "halb eins"
    const say = (hh, isHalf) => isHalf
      ? `halb ${HOUR_WORDS[hh === 12 ? 1 : hh + 1]}`
      : (hh === 1 ? "ein Uhr" : `${HOUR_WORDS[hh]} Uhr`);
    const answer = say(h, half);
    const wrongs = [say(next, half), say(h, !half), say(h === 1 ? 12 : h - 1, half)];
    return { emoji: null, clock: [h, half ? 30 : 0], game: "Uhr", task: "Wie spät ist es?",
      options: shuffle([answer, ...wrongs.filter((w) => w !== answer)].slice(0, 4)), answer,
      tip: half
        ? `Der lange Zeiger zeigt auf die 6 – das heißt „halb“. Bei „halb“ sagt man schon die nächste Stunde: halb ${HOUR_WORDS[next]}.`
        : "Der lange Zeiger zeigt genau nach oben auf die 12 – das ist eine volle Stunde." };
  },

  geld() {
    const coins = [1, 2, 5, 10, 20];
    const items = [pick(coins), pick(coins), pick(coins)].sort((x, y) => y - x);
    const ans = items.reduce((x, y) => x + y, 0);
    return { emoji: "💶", game: "Geld", task: `Wie viel Geld ist das zusammen?<br><b>${items.join(" € + ")} €</b>`,
      options: numberOptions(ans, [ans + 1, ans - 1, ans + 5, ans - 5], " €"), answer: ans + " €",
      tip: "Fang mit dem größten Geld an und zähl die anderen dazu." };
  },

  meterstab() {
    if (rnd() < 0.4) {
      return { emoji: "📏", game: "Meterstab", task: "1 Meter hat wie viele Zentimeter?",
        options: shuffle(["10 cm", "100 cm", "1000 cm"]), answer: "100 cm",
        tip: "Auf dem Meterstab stehen die Zahlen von 0 bis 100. Ganz am Ende ist 1 Meter." };
    }
    let a, b;
    do { a = int(2, 19) * 5; b = int(2, 19) * 5; } while (a === b);
    return { emoji: "📏", game: "Meterstab", task: "Was ist <b>länger</b>?",
      options: [`${a} cm`, `${b} cm`], answer: `${Math.max(a, b)} cm`,
      tip: "Mehr Zentimeter = länger." };
  },

  thermometer() {
    if (rnd() < 0.3) {
      return { emoji: "🧊", game: "Thermometer", task: "Bei wie viel Grad wird Wasser zu Eis?",
        options: shuffle(["0 °C", "10 °C", "100 °C"]), answer: "0 °C",
        tip: "Das ist der Gefrierpunkt – genau bei null." };
    }
    let a, b;
    do { a = int(-10, 30); b = int(-10, 30); } while (a === b);
    const fmt = (t) => (t > 0 ? "+" + t : t < 0 ? "−" + -t : "0") + " °C";
    return { emoji: "🌡️", game: "Thermometer", task: "Was ist <b>kälter</b>?",
      options: [fmt(a), fmt(b)], answer: fmt(Math.min(a, b)),
      tip: "Minusgrade sind kälter als 0. Und −8 ist kälter als −3!" };
  },

  kalender() {
    if (rnd() < 0.5) {
      const i = int(0, 6);
      const after = rnd() < 0.5;
      const ans = DAYS[(i + (after ? 1 : 6)) % 7];
      return { emoji: "📆", game: "Kalender", task: `Welcher Tag kommt <b>${after ? "nach" : "vor"}</b> ${DAYS[i]}?`,
        options: shuffle([ans, ...shuffle(DAYS.filter((d) => d !== ans)).slice(0, 3)]), answer: ans,
        tip: "Sag die Woche auf: Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag." };
    }
    const i = int(0, 11);
    const ans = MONTHS[(i + 1) % 12];
    return { emoji: "🗓️", game: "Kalender", task: `Welcher Monat kommt <b>nach</b> ${MONTHS[i]}?`,
      options: shuffle([ans, ...shuffle(MONTHS.filter((m) => m !== ans)).slice(0, 3)]), answer: ans,
      tip: "Sag die Monate auf: Jänner, Februar, März, April …" };
  },

  kaltwarm() {
    const item = pick([
      ["❄️", "Die Schneeflocke", "kalt"], ["🧊", "Der Eiswürfel", "kalt"], ["⛄", "Der Schneemann", "kalt"],
      ["🍦", "Das Speiseeis", "kalt"], ["🔥", "Das Feuer", "warm"], ["☀️", "Die Sonne im Sommer", "warm"],
      ["☕", "Der heiße Tee", "warm"], ["🌋", "Der Vulkan", "warm"]
    ]);
    return { emoji: item[0], game: "Kalt oder warm", task: `${item[1]} – ist das <b>kalt</b> oder <b>warm</b>?`,
      options: ["🥶 kalt", "🥵 warm"], answer: item[2] === "kalt" ? "🥶 kalt" : "🥵 warm",
      tip: "Stell dir vor, du greifst es an. Brrr – oder autsch, heiß?" };
  },

  verkehr() {
    const q = pick([
      ["Dreieck mit rotem Rand", "Gefahrenzeichen"],
      ["Rund und rot", "Verbotszeichen"],
      ["Rund und blau", "Gebotszeichen"]
    ]);
    return { emoji: "🚦", game: "Verkehrszeichen", task: `<b>${q[0]}</b> – was für ein Schild ist das?`,
      options: ["Gefahrenzeichen", "Verbotszeichen", "Gebotszeichen"], answer: q[1],
      tip: "Dreieck, rot – gib gut acht! · Rund und rot – ein Verbot! · Rund und blau – das muss ich tun!" };
  },

  kompass() {
    const q = pick([
      ["Wo geht morgens die <b>Sonne auf</b>?", "Osten", "🌅"],
      ["Wo geht abends die <b>Sonne unter</b>?", "Westen", "🌇"],
      ["Was liegt <b>gegenüber</b> von Norden?", "Süden", "🧭"],
      ["Was liegt <b>gegenüber</b> von Osten?", "Westen", "🧭"],
      ["Wo steht die Sonne zu <b>Mittag</b>?", "Süden", "☀️"]
    ]);
    return { emoji: q[2], game: "Kompass", task: q[0],
      options: ["Norden", "Osten", "Süden", "Westen"], answer: q[1],
      tip: "Merkspruch: Nie Ohne Seife Waschen – Norden, Osten, Süden, Westen im Uhrzeigersinn." };
  },

  erdteile() {
    const a = pick([
      ["🦘", "das Känguru", "Australien"], ["🐼", "der Pandabär", "Asien"], ["🦒", "die Giraffe", "Afrika"],
      ["🐧", "der Kaiserpinguin", "Antarktis"], ["🦙", "das Lama", "Südamerika"], ["🦬", "der Bison", "Nordamerika"]
    ]);
    const all = ["Europa", "Asien", "Afrika", "Nordamerika", "Südamerika", "Australien", "Antarktis"];
    return { emoji: a[0], game: "Erdteile", task: `Wo lebt ${a[1]}?`,
      options: shuffle([a[2], ...shuffle(all.filter((x) => x !== a[2])).slice(0, 3)]), answer: a[2],
      tip: "Denk an die Weltkarte: Wo ist es heiß, wo ist Eis, wo ist Wüste?" };
  },

  silben() {
    const item = pick(WORDS);
    const n = Woerter.count(item);
    return { emoji: item.e, game: "Silben", task: `Wie viele Silben hat <b>${Woerter.word(item)}</b>?`,
      options: ["1", "2", "3", "4"], answer: String(n),
      tip: "Sprich das Wort langsam und klatsch bei jeder Silbe mit." };
  },

  artikel() {
    const item = pick(WORDS);
    return { emoji: item.e, game: "der, die, das", task: `Wie heißt es richtig? ___ <b>${Woerter.word(item)}</b>`,
      options: ["der", "die", "das"], answer: item.art,
      tip: item.art === "die" ? `Sag „eine ${Woerter.word(item)}“ – passt „eine“?` : `Man sagt „ein ${Woerter.word(item)}“ – also nicht die.` };
  },

  reime() {
    const g = pick(RHYMES);
    const [a, b] = shuffle(g.words);
    const wrongs = shuffle(RHYMES.filter((x) => x !== g)).slice(0, 3).map((x) => pick(x.words));
    const label = ([e, w]) => `${e} ${w}`;
    return { emoji: a[0], game: "Reime", task: `Was reimt sich auf <b>${a[1]}</b>?`,
      options: shuffle([b, ...wrongs]).map(label), answer: label(b),
      tip: `Hör auf das Ende: …${g.end}` };
  },

  wortarten() {
    const kind = pick(["nomen", "verb", "adj"]);
    const w = kindWord(kind, rnd);
    return { emoji: w.e, game: "Wortarten", task: `Was für ein Wort ist <b>${w.w}</b>?`,
      options: ["Namenwort", "Tunwort", "Wiewort"], answer: KINDS[kind].name, tip: KIND_TIP };
  },

  tiere() {
    const f = pick([["Kuh", "von der", "Kalb"], ["Schwein", "vom", "Ferkel"], ["Pferd", "vom", "Fohlen"],
      ["Schaf", "vom", "Lamm"], ["Huhn", "vom", "Küken"], ["Ziege", "von der", "Kitz"]]);
    if (rnd() < 0.5) {
      return { emoji: "🐄", game: "Tiere", task: `Wie heißt das Kind ${f[1]} <b>${f[0]}</b>?`,
        options: shuffle(shuffle(["Kalb", "Ferkel", "Fohlen", "Lamm", "Küken", "Kitz"].filter((k) => k !== f[2])).slice(0, 3).concat(f[2])),
        answer: f[2], tip: `Das Wort fängt mit „${f[2].slice(0, 2)}“ an.` };
    }
    const v = pick([["Kuh", "muht", "🐄"], ["Hund", "bellt", "🐕"], ["Katze", "miaut", "🐈"], ["Hahn", "kräht", "🐓"],
      ["Ente", "quakt", "🦆"], ["Pferd", "wiehert", "🐎"], ["Schwein", "grunzt", "🐖"]]);
    const art = { Kuh: "Die", Hund: "Der", Katze: "Die", Hahn: "Der", Ente: "Die", Pferd: "Das", Schwein: "Das" }[v[0]];
    return { emoji: v[2], game: "Tiere", task: `Was macht ${art.toLowerCase()} <b>${v[0]}</b>?`,
      options: shuffle(shuffle(["muht", "bellt", "miaut", "kräht", "quakt", "wiehert", "grunzt"].filter((x) => x !== v[1])).slice(0, 3).concat(v[1])),
      answer: v[1], tip: "Mach das Geräusch vom Tier nach!" };
  },

  oesterreich() {
    return { emoji: "📍", game: "Erdteile", task: "In welchem Erdteil liegt <b>Österreich</b>?",
      options: shuffle(["Europa", "Asien", "Afrika", "Nordamerika"]),
      answer: "Europa", tip: "Österreich ist der rote Punkt auf der Weltkarte – oben in der Mitte." };
  }
};

// ---------- Uhr zeichnen ----------
function clockSvg(h, m) {
  const nums = [];
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 - 90) * Math.PI / 180;
    nums.push(`<text x="${100 + 72 * Math.cos(a)}" y="${107 + 72 * Math.sin(a)}">${i}</text>`);
  }
  const hand = (deg, len, cls) => {
    const a = (deg - 90) * Math.PI / 180;
    return `<line class="${cls}" x1="100" y1="100" x2="${100 + len * Math.cos(a)}" y2="${100 + len * Math.sin(a)}"/>`;
  };
  return `<svg class="mix-clock" viewBox="0 0 200 200" role="img" aria-label="Uhr">
    <circle cx="100" cy="100" r="92" class="face"/>${nums.join("")}
    ${hand(((h % 12) + m / 60) * 30, 45, "hour")}${hand(m * 6, 70, "minute")}
    <circle cx="100" cy="100" r="6" class="pin"/></svg>`;
}

// ---------- Ablauf ----------
const visual = document.getElementById("mixVisual");
const gameLabel = document.getElementById("mixGame");
const qTask = document.getElementById("qTask");
const qChoices = document.getElementById("qChoices");
const qMessage = document.getElementById("qMessage");
const qNext = document.getElementById("qNext");
const progress = document.getElementById("mixProgress");
const dayNote = document.getElementById("dayNote");

let round = [];
let index = 0;
let stars = 0;
let firstTry = true;
let solved = false;
let finished = false;
let isDaily = false;
const flow = Fun.task({ next: qNext });

function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; }
}

function startRound(daily) {
  isDaily = daily;
  const today = todayKey();
  // Startwert aus dem Datum, z. B. 20261202
  rnd = daily ? makeRng(parseInt(today.replace(/-/g, ""), 10)) : Math.random;
  const keys = shuffle(Object.keys(MAKERS)).slice(0, TASKS_PER_ROUND);
  round = keys.map((k) => ({ ...MAKERS[k](), src: k === "oesterreich" ? "erdteile" : k }));
  rnd = Math.random;
  index = 0;
  stars = 0;
  finished = false;
  dayNote.textContent = daily ? "🗓️ Die Aufgaben von heute" : "🔁 Neue Übungsrunde";
  showTask();
}

function showTask() {
  const q = round[index];
  solved = false;
  firstTry = true;
  visual.innerHTML = q.clock ? clockSvg(q.clock[0], q.clock[1]) : `<span class="mix-emoji">${q.emoji}</span>`;
  gameLabel.textContent = q.game;
  qTask.innerHTML = q.task;
  qMessage.textContent = "";
  qMessage.className = "message";
  qChoices.innerHTML = "";
  qChoices.className = "choices" + (q.options.length === 3 ? " three" : "");
  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.textContent = opt;
    btn.addEventListener("click", () => check(opt, btn));
    qChoices.appendChild(btn);
  });
  qChoices.classList.remove("hidden");
  qNext.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
  updateProgress();
  flow.start("Aufgaben im Tagesmix", q.src);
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

function check(opt, btn) {
  if (solved || finished) return;
  const q = round[index];
  if (opt === q.answer) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    qMessage.textContent = firstTry ? "🎉 Richtig! ⭐" : "🎉 Richtig!";
    qMessage.className = "message right";
    flow.solve();
    updateProgress();
  } else {
    firstTry = false;
    btn.classList.add("wrong");
    btn.disabled = true;
    qMessage.textContent = "Nicht ganz – versuch es nochmal!";
    qMessage.className = "message wrong";
    if (flow.miss() >= 2) Fun.hint(qMessage, q.tip);
  }
}

function finish() {
  finished = true;
  index = TASKS_PER_ROUND;
  updateProgress();
  visual.innerHTML = `<span class="mix-emoji">🏆</span>`;
  gameLabel.textContent = "Geschafft!";
  qTask.innerHTML = `Du hast <b>${stars} von ${TASKS_PER_ROUND}</b> Aufgaben gleich beim ersten Mal richtig!`;
  qChoices.innerHTML = "";
  qChoices.classList.add("hidden");
  qMessage.textContent = stars === TASKS_PER_ROUND ? "🌟 Alles perfekt – super gemacht!"
    : stars >= 7 ? "👏 Toll gemacht!" : "💪 Gut geübt! Morgen gibt es neue Aufgaben.";
  qMessage.className = "message right";
  Fun.party();

  if (isDaily) {
    const data = loadStore();
    const today = todayKey();
    const best = data.date === today ? Math.max(data.stars || 0, stars) : stars;
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ date: today, stars: best })); } catch { /* egal */ }
  }
  qNext.textContent = "Neue Aufgaben 🔁";
  qNext.classList.remove("hidden");
}

qNext.addEventListener("click", () => {
  if (finished) { startRound(false); return; }
  if (index < TASKS_PER_ROUND - 1) {
    index++;
    showTask();
  } else {
    finish();
  }
});

// ---------- Start ----------
// Heute schon gespielt? Dann gleich eine neue Übungsrunde.
const doneToday = loadStore().date === todayKey();
startRound(!doneToday);
if (doneToday) dayNote.textContent = `✔ Den Tagesmix von heute hast du schon geschafft (⭐ ${loadStore().stars}). Hier ist eine Extra-Runde!`;
