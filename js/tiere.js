// =========================================================
// Tiere am Bauernhof – mit Resi, der Kuh 🐄
//  - Resi: Steckbrief, Resi antippen = Muh + Kuh-Wissen
//  - Kuh-Quiz, Tierfamilien, Tierstimmen, Was gibt uns das Tier?
// =========================================================

const TASKS_PER_ROUND = 10;

// ---------- Kuh-Wissen (für das Antippen von Resi) ----------
const COW_FACTS = [
  "Muuuh! Ich bin Resi. Ich fresse am liebsten frisches Gras.",
  "Mein Kind heißt Kalb. Der Papa heißt Stier.",
  "Ich kaue mein Futter zweimal. Darum bin ich ein Wiederkäuer.",
  "Mein Magen hat 4 Teile. So kann ich das harte Gras gut verdauen.",
  "Ich trinke jeden Tag mehr als 50 Liter Wasser – das sind viele Kübel voll!",
  "Im Sommer bin ich oben auf der Alm. Dort fresse ich frische Kräuter.",
  "Im Herbst gehen wir geschmückt von der Alm ins Tal. Das ist der Almabtrieb.",
  "Meine Glocke klingelt, damit der Bauer hört, wo ich bin.",
  "Unter meinem Bauch ist das Euter. Dort wird die Milch gemacht.",
  "Aus meiner Milch macht man Käse, Butter, Joghurt, Topfen und Schlagobers.",
  "Jede Kuh hat ein eigenes Nasen-Muster – wie dein Fingerabdruck!",
  "Ich bin ein Fleckvieh. Das ist die häufigste Kuh in Österreich.",
  "Meine Milch ist weiß – auch wenn ich braun bin!",
  "Mit meinem Schwanz verscheuche ich lästige Fliegen.",
  "Ich habe Hufe. An jedem Fuß habe ich 2 Zehen."
];

// ---------- Kuh-Quiz ----------
const COW_QUIZ = [
  { e: "🌱", q: "Was frisst eine Kuh am liebsten?", a: "Gras und Heu", o: ["Fleisch", "Schokolade", "Fische"],
    tip: "Schau, was auf der Wiese wächst!", info: "Im Winter wächst kein Gras. Dann frisst die Kuh Heu – das ist getrocknetes Gras." },
  { e: "🦷", q: "Kühe kauen ihr Futter zweimal. Wie nennt man solche Tiere?", a: "Wiederkäuer", o: ["Raubtiere", "Nagetiere", "Vögel"],
    tip: "Sie kauen es wieder – noch einmal.", info: "Die Kuh schluckt das Gras, holt es später wieder hoch und kaut es noch einmal in Ruhe." },
  { e: "🫃", q: "Wie viele Teile hat der Magen einer Kuh?", a: "4", o: ["1", "2", "10"],
    tip: "Es sind so viele wie die Beine der Kuh.", info: "Der Kuh-Magen hat 4 Teile. So kann die Kuh das harte Gras gut verdauen." },
  { e: "🐄", q: "Wie viele Beine hat eine Kuh?", a: "4", o: ["2", "6", "8"],
    tip: "Zähl die Beine: vorne 2, hinten …", info: "Die Kuh hat 4 Beine – wie Pferd, Schaf und Schwein." },
  { e: "🥛", q: "Wo wird bei der Kuh die Milch gemacht?", a: "im Euter", o: ["im Schwanz", "in den Hörnern", "in den Ohren"],
    tip: "Es hängt unter dem Bauch.", info: "Das Euter hängt unter dem Bauch. Es hat 4 Zitzen – dort kommt die Milch heraus." },
  { e: "🏔️", q: "Wo sind viele Kühe im Sommer in Österreich?", a: "auf der Alm", o: ["im Meer", "in der Wüste", "im Keller"],
    tip: "Hoch oben in den Bergen …", info: "Auf der Alm fressen die Kühe frische Kräuter. Im Herbst ziehen sie geschmückt ins Tal – das ist der Almabtrieb." },
  { e: "🔔", q: "Warum trägt eine Kuh auf der Alm eine Glocke?", a: "Damit man hört, wo sie ist", o: ["Weil sie gern singt", "Damit sie schneller läuft", "Als Spielzeug"],
    tip: "Auf der Alm ist es groß und weit. Wie findet der Bauer seine Kühe?", info: "Auf der großen Alm hört der Bauer am Klingeln, wo seine Kühe gerade sind." },
  { e: "💧", q: "Wie viel Wasser trinkt eine Kuh an einem Tag?", a: "viele Kübel voll", o: ["ein Glas", "eine Tasse", "gar nichts"],
    tip: "Eine Kuh ist sehr groß – sie hat großen Durst!", info: "Eine Kuh trinkt jeden Tag mehr als 50 Liter Wasser. An heißen Tagen sogar über 100 Liter!" },
  { e: "🪣", q: "Wie oft wird eine Milchkuh meistens gemolken?", a: "2-mal am Tag", o: ["1-mal im Jahr", "jede Stunde", "nie"],
    tip: "In der Früh und am Abend …", info: "Meistens wird in der Früh und am Abend gemolken – oft mit einer Melkmaschine." },
  { e: "🏠", q: "Wo wohnen die Kühe im Winter?", a: "im Stall", o: ["im Baumhaus", "im Wasser", "in einer Höhle"],
    tip: "Ein Haus für Tiere am Bauernhof …", info: "Im Winter ist es draußen kalt. Dann wohnen die Kühe im warmen Stall und fressen Heu." },
  { e: "👃", q: "Was ist bei jeder Kuh anders – so wie dein Fingerabdruck?", a: "das Muster der Nase", o: ["die Zahl der Beine", "die Farbe der Milch", "die Zahl der Ohren"],
    tip: "Schau der Kuh ins Gesicht!", info: "Jede Kuh hat ein eigenes Nasen-Muster. Kein Muster gibt es zweimal!" },
  { e: "🐄", q: "Wie heißt die häufigste Kuh in Österreich?", a: "Fleckvieh", o: ["Dackel", "Haflinger", "Pinguin"],
    tip: "Ein Dackel ist ein Hund und ein Haflinger ist ein Pferd.", info: "Fleckvieh-Kühe sind meistens braun-weiß gefleckt." },
  { e: "🧀", q: "Was macht man aus Kuhmilch?", a: "Käse", o: ["Brot", "Eier", "Honig"],
    tip: "Es ist gelb und hat manchmal Löcher.", info: "Aus Milch macht man Käse, Butter, Joghurt, Topfen und Schlagobers." },
  { e: "🤎", q: "Welche Farbe hat die Milch einer braunen Kuh?", a: "weiß", o: ["braun", "rosa", "grün"],
    tip: "Alle Kühe geben die gleiche Milch.", info: "Alle Kühe geben weiße Milch. Kakao macht man aus Milch und Kakaopulver." },
  { e: "🪰", q: "Womit verscheucht die Kuh lästige Fliegen?", a: "mit dem Schwanz", o: ["mit der Glocke", "mit den Hufen", "mit der Milch"],
    tip: "Hinten wedelt etwas hin und her …", info: "Die Kuh wedelt mit dem Schwanz – husch, weg mit den Fliegen!" },
  { e: "🦶", q: "Wie heißen die harten Füße der Kuh?", a: "Hufe", o: ["Pfoten", "Flossen", "Krallen"],
    tip: "Pferde haben sie auch.", info: "Kühe haben an jedem Fuß 2 Zehen mit Hufen. Man nennt sie Paarhufer." },
  { e: "🐂", q: "Wie heißt der Papa vom Kalb?", a: "Stier", o: ["Hengst", "Hahn", "Eber"],
    tip: "Er ist sehr stark und hat Hörner.", info: "Kuh, Stier und Kalb sind eine Familie. Ein Stier heißt auch Bulle." },
  { e: "👶", q: "Wie lange dauert es, bis ein Kalb auf die Welt kommt?", a: "ungefähr 9 Monate", o: ["1 Tag", "1 Woche", "5 Jahre"],
    tip: "Ungefähr so lange wie bei einem Menschen-Baby.", info: "Das Kalb wächst ungefähr 9 Monate im Bauch der Kuh – so lange wie ein Menschen-Baby." }
];

// ---------- Tierfamilien ----------
const FAMILIES = [
  { e: "🐄", tier: "Kuh",     von: "von der", mutter: "Kuh",     vater: "Stier",  kind: "Kalb",        kindE: "🐮" },
  { e: "🐖", tier: "Schwein", von: "vom",     mutter: "Sau",     vater: "Eber",   kind: "Ferkel",      kindE: "🐷" },
  { e: "🐎", tier: "Pferd",   von: "vom",     mutter: "Stute",   vater: "Hengst", kind: "Fohlen",      kindE: "🐴" },
  { e: "🐑", tier: "Schaf",   von: "vom",     mutter: "Mutterschaf", vater: "Widder", kind: "Lamm",    kindE: "🐑" },
  { e: "🐔", tier: "Huhn",    von: "vom",     mutter: "Henne",   vater: "Hahn",   kind: "Küken",       kindE: "🐤" },
  { e: "🐐", tier: "Ziege",   von: "von der", mutter: "Geiß",    vater: "Bock",   kind: "Kitz",        kindE: "🐐" },
  { e: "🐕", tier: "Hund",    von: "vom",     mutter: "Hündin",  vater: "Rüde",   kind: "Welpe",       kindE: "🐶" },
  { e: "🐈", tier: "Katze",   von: "von der", mutter: "Katze",   vater: "Kater",  kind: "Kätzchen",    kindE: "🐱" }
];

// ---------- Tierstimmen ----------
// hint = kleiner Tipp, wer das Tier ist
const VOICES = [
  { e: "🐄", tier: "Kuh",    art: "Die", laut: "Muuuh!",      verb: "muht",    hint: "Das Tier gibt uns Milch." },
  { e: "🐖", tier: "Schwein", art: "Das", laut: "Grunz, grunz!", verb: "grunzt", hint: "Das Tier wälzt sich gern im Schlamm." },
  { e: "🐕", tier: "Hund",   art: "Der", laut: "Wau, wau!",    verb: "bellt",   hint: "Das Tier passt auf das Haus auf." },
  { e: "🐈", tier: "Katze",  art: "Die", laut: "Miau!",        verb: "miaut",   hint: "Das Tier fängt gern Mäuse." },
  { e: "🐑", tier: "Schaf",  art: "Das", laut: "Mäh, mäh!",    verb: "blökt",   hint: "Das Tier hat dicke Wolle." },
  { e: "🐎", tier: "Pferd",  art: "Das", laut: "Wiiiehihi!",   verb: "wiehert", hint: "Auf dem Tier kann man reiten." },
  { e: "🐓", tier: "Hahn",   art: "Der", laut: "Kikeriki!",    verb: "kräht",   hint: "Das Tier weckt in der Früh alle auf." },
  { e: "🦆", tier: "Ente",   art: "Die", laut: "Quak, quak!",  verb: "quakt",   hint: "Das Tier schwimmt gern am Teich." },
  { e: "🫏", tier: "Esel",   art: "Der", laut: "I-aah!",       verb: "schreit", hint: "Das Tier hat sehr lange Ohren." },
  { e: "🐔", tier: "Huhn",   art: "Das", laut: "Gack, gack!",  verb: "gackert", hint: "Das Tier legt Eier." },
  { e: "🐝", tier: "Biene",  art: "Die", laut: "Summ, summ!",  verb: "summt",   hint: "Das Tier macht Honig." }
];

// ---------- Was gibt uns das Tier? ----------
const GIFTS = [
  { e: "🥛", q: "Welches Tier gibt uns die Milch im Supermarkt?", tip: "Es macht Muuuh!", a: "🐄 Kuh", o: ["🐔 Huhn", "🐝 Biene", "🐕 Hund"], cow: true,
    info: "Die meiste Milch bei uns kommt von Kühen." },
  { e: "🥚", q: "Wer legt Eier?", tip: "Es macht Gack, gack!", a: "🐔 Huhn", o: ["🐄 Kuh", "🐑 Schaf", "🐖 Schwein"],
    info: "Ein Huhn legt fast jeden Tag ein Ei." },
  { e: "🧶", q: "Von welchem Tier kommt Wolle?", tip: "Es macht Mäh, mäh!", a: "🐑 Schaf", o: ["🐄 Kuh", "🐔 Huhn", "🐖 Schwein"],
    info: "Im Frühling wird das Schaf geschoren. Aus der Wolle macht man Pullover und Socken." },
  { e: "🍯", q: "Wer macht Honig?", tip: "Sie macht Summ, summ!", a: "🐝 Biene", o: ["🐄 Kuh", "🐔 Huhn", "🐑 Schaf"],
    info: "Bienen sammeln Nektar aus Blüten und machen daraus Honig." },
  { e: "🧈", q: "Woraus macht man Butter?", a: "aus Milch", o: ["aus Eiern", "aus Wolle", "aus Honig"], cow: true,
    info: "Für Butter wird der Rahm von der Milch so lange gerührt, bis er fest wird." },
  { e: "🧀", q: "Woraus macht man Käse?", a: "aus Milch", o: ["aus Eiern", "aus Gras", "aus Honig"], cow: true,
    info: "Käse wird aus Milch gemacht. Es gibt Hunderte Käse-Sorten!" },
  { e: "🥣", q: "Woraus macht man Joghurt?", a: "aus Milch", o: ["aus Wolle", "aus Eiern", "aus Wasser"], cow: true,
    info: "Joghurt ist Milch, die mit guten Bakterien dick und ein bisschen sauer wird." },
  { e: "🍰", q: "Woraus macht man Schlagobers?", a: "aus Milch", o: ["aus Eiern", "aus Mehl", "aus Honig"], cow: true,
    info: "Schlagobers ist das Fett von der Milch. Wenn man es schlägt, wird es fest und flaumig." },
  { e: "🥄", q: "Woraus macht man Topfen?", a: "aus Milch", o: ["aus Wolle", "aus Gras", "aus Eiern"], cow: true,
    info: "Topfen wird aus Milch gemacht – zum Beispiel für Topfenstrudel und Topfengolatschen." },
  { e: "🏇", q: "Auf welchem Tier kann man reiten?", tip: "Es wiehert.", a: "🐎 Pferd", o: ["🐔 Huhn", "🐝 Biene", "🐈 Katze"],
    info: "Pferde sind stark und schnell. Manche helfen auch bei der Arbeit am Hof." },
  { e: "🐭", q: "Welches Tier fängt Mäuse am Bauernhof?", tip: "Sie macht Miau!", a: "🐈 Katze", o: ["🐄 Kuh", "🐑 Schaf", "🐔 Huhn"],
    info: "Die Hofkatze passt auf, dass die Mäuse nicht das Futter fressen." },
  { e: "🌾", q: "Was frisst die Kuh im Winter, wenn kein Gras wächst?", tip: "Es ist getrocknetes Gras.", a: "Heu", o: ["Eis", "Kekse", "Sand"], cow: true,
    info: "Heu ist getrocknetes Gras. Der Bauer mäht es im Sommer und hebt es für den Winter auf." }
];

// ---------- Hilfen ----------
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------- Muh! (Ton im Browser erzeugt, keine Datei) ----------
let audio = null;
function moo() {
  if (!Fun.settings().ton) return;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  if (!audio) audio = new C();
  if (audio.state === "suspended") audio.resume();
  const t = audio.currentTime;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 650;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.25, t + 0.12);
  gain.gain.setValueAtTime(0.22, t + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
  filter.connect(gain).connect(audio.destination);
  [1, 1.012].forEach((detune) => {
    const o = audio.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(150 * detune, t);
    o.frequency.linearRampToValueAtTime(165 * detune, t + 0.25);
    o.frequency.linearRampToValueAtTime(110 * detune, t + 1.15);
    o.connect(filter);
    o.start(t);
    o.stop(t + 1.25);
  });
}

// ---------- Aufgaben bauen ----------
// Jede Aufgabe: { e, task, options, answer, tip, info, cow }
function makeCowQuiz() {
  // Jede Frage höchstens einmal pro Runde
  return shuffle(COW_QUIZ).slice(0, TASKS_PER_ROUND).map((x) => ({
    e: x.e, task: x.q, options: shuffle([x.a, ...x.o]), answer: x.a, tip: x.tip, info: x.info, cow: true,
    topic: "Kuh-Wissen"
  }));
}

// Tipp: die ersten 2 Buchstaben und die Länge (Kalb, Kitz, Küken … fangen alle mit K an)
const wordTip = (w) => `Das Wort fängt mit „${w.slice(0, 2)}“ an und hat ${w.length} Buchstaben.`;

function familyTask(f) {
  const others = shuffle(FAMILIES.filter((x) => x !== f));
  // Mama nur fragen, wo sie anders heißt als das Tier (nicht bei Kuh und Katze)
  const kind = pick(f.mutter === f.tier ? ["kind", "kind", "vater"] : ["kind", "kind", "vater", "mutter"]);
  if (kind === "kind") {
    return { e: f.e, task: `Wie heißt das Kind ${f.von} <b>${f.tier}</b>?`, answer: f.kind,
      options: shuffle([f.kind, ...others.slice(0, 3).map((x) => x.kind)]),
      tip: wordTip(f.kind), info: `${f.mutter}, ${f.vater} und ${f.kind} – eine ${f.tier}-Familie. ${f.kindE}`,
      cow: f.tier === "Kuh", topic: "Tierkinder" };
  }
  if (kind === "vater") {
    return { e: f.e, task: `Wie heißt der Papa vom <b>${f.kind}</b>?`, answer: f.vater,
      options: shuffle([f.vater, ...others.slice(0, 3).map((x) => x.vater)]),
      tip: wordTip(f.vater), info: `Die Mama heißt ${f.mutter}, der Papa heißt ${f.vater}.`,
      cow: f.tier === "Kuh", topic: "Tier-Papas" };
  }
  return { e: f.e, task: `Wie heißt die Mama vom <b>${f.kind}</b>?`, answer: f.mutter,
    options: shuffle([f.mutter, ...others.filter((x) => x.mutter !== x.tier).slice(0, 3).map((x) => x.mutter)]),
    tip: wordTip(f.mutter), info: `Die Mama heißt ${f.mutter}, der Papa heißt ${f.vater}.`,
    cow: false, topic: "Tier-Mamas" };
}

function makeFamilies() {
  // Die Kuh-Familie kommt öfter dran
  const pool = [FAMILIES[0], FAMILIES[0], ...FAMILIES];
  const round = [];
  let last = null;
  while (round.length < TASKS_PER_ROUND) {
    const t = familyTask(pick(pool));
    if (t.task !== last) round.push(t);
    last = t.task;
  }
  return round;
}

function voiceTask(v) {
  const others = shuffle(VOICES.filter((x) => x !== v)).slice(0, 3);
  if (Math.random() < 0.5) {
    return { e: "🔊", task: `Wer macht <b>„${v.laut}“</b>?`, answer: `${v.e} ${v.tier}`,
      options: shuffle([v, ...others]).map((x) => `${x.e} ${x.tier}`),
      tip: v.hint, info: `${v.art} ${v.tier} ${v.verb}: „${v.laut}“`, cow: v.tier === "Kuh", topic: "Wer macht welchen Laut?" };
  }
  return { e: v.e, task: `Was macht ${v.art.toLowerCase()} <b>${v.tier}</b>? ${v.art} ${v.tier} …`, answer: v.verb,
    options: shuffle([v, ...others]).map((x) => x.verb),
    tip: `Hör gut hin: „${v.laut}“`, info: `${v.art} ${v.tier} ${v.verb}: „${v.laut}“`, cow: v.tier === "Kuh", topic: "Tierstimmen-Wörter (muht, bellt …)" };
}

function makeVoices() {
  const cow = VOICES[0];
  const list = [cow, ...shuffle(VOICES.slice(1)).slice(0, TASKS_PER_ROUND - 1)];
  return shuffle(list).map(voiceTask);
}

function makeGifts() {
  return shuffle(GIFTS).slice(0, TASKS_PER_ROUND).map((x) => ({
    e: x.e, task: x.q, options: shuffle([x.a, ...x.o]), answer: x.a,
    tip: x.tip || "Denk an Resi, die Kuh!",
    info: x.info, cow: !!x.cow, topic: "Was gibt uns das Tier?"
  }));
}

const MAKERS = { quiz: makeCowQuiz, family: makeFamilies, voices: makeVoices, gifts: makeGifts };

// ---------- Elemente ----------
const tabs = document.querySelectorAll(".tab");
const learnView = document.getElementById("learnView");
const quizView = document.getElementById("quizView");
const resi = document.getElementById("resi");
const resiSays = document.getElementById("resiSays");
const visual = document.getElementById("visual");
const task = document.getElementById("task");
const choices = document.getElementById("choices");
const message = document.getElementById("message");
const info = document.getElementById("info");
const next = document.getElementById("next");
const progress = document.getElementById("progress");

let mode = "learn";
let round = [];
let index = 0;
let stars = 0;
let firstTry = true;
let solved = false;
let finished = false;
const flow = Fun.task({ next });

// ---------- Resi antippen ----------
let factIndex = -1;
resi.addEventListener("click", () => {
  factIndex = (factIndex + 1) % COW_FACTS.length;
  resiSays.textContent = COW_FACTS[factIndex];
  resi.classList.remove("wiggle");
  void resi.offsetWidth;
  resi.classList.add("wiggle");
  moo();
});

// ---------- Ablauf ----------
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
  visual.textContent = q.e;
  task.innerHTML = q.task;
  info.textContent = "";
  message.textContent = "";
  message.className = "message";
  choices.innerHTML = "";
  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.textContent = opt;
    btn.addEventListener("click", () => check(opt, btn));
    choices.appendChild(btn);
  });
  next.textContent = index === TASKS_PER_ROUND - 1 ? "Ergebnis ansehen 🏆" : "Weiter ➜";
  updateProgress();
  flow.start(q.topic);
}

function check(opt, btn) {
  if (solved || finished) return;
  const q = round[index];
  if (opt === q.answer) {
    solved = true;
    if (firstTry) stars++;
    btn.classList.add("correct");
    message.textContent = q.cow ? "🎉 Richtig! Resi sagt: Muuuh! 🐄" : "🎉 Richtig!";
    message.className = "message right";
    info.textContent = q.info;
    flow.solve();
    if (q.cow) setTimeout(moo, 350);
    updateProgress();
    return;
  }
  firstTry = false;
  btn.classList.add("wrong");
  btn.disabled = true;
  message.textContent = "Nicht ganz – probier es nochmal!";
  message.className = "message wrong";
  if (flow.miss() >= 2) Fun.hint(message, q.tip);
}

function finish() {
  finished = true;
  index = TASKS_PER_ROUND;
  updateProgress();
  visual.textContent = "🏆";
  task.textContent = `Du hast ${stars} von ${TASKS_PER_ROUND} gleich beim ersten Mal richtig!`;
  choices.innerHTML = "";
  info.textContent = "";
  message.textContent = stars >= 8 ? "🐄 Resi ist stolz auf dich: Muuuh!" : "💪 Gut geübt! Resi freut sich auf die nächste Runde.";
  message.className = "message right";
  Fun.party();
  setTimeout(moo, 400);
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
  round = MAKERS[mode]();
  index = 0;
  stars = 0;
  finished = false;
  showTask();
}

tabs.forEach((tab) => tab.addEventListener("click", () => {
  tabs.forEach((t) => t.classList.toggle("active", t === tab));
  mode = tab.dataset.mode;
  learnView.classList.toggle("hidden", mode !== "learn");
  quizView.classList.toggle("hidden", mode === "learn");
  if (mode !== "learn") startRound();
}));
