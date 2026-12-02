// =========================================================
// Erdteile: Wo liegt was? Wo ist es warm, wo ist es kalt?
// Weltkarte als SVG, aus Längen-/Breitengraden selbst gezeichnet
// (stark vereinfacht – für Kinder gedacht, nicht maßstabsgetreu genau).
// =========================================================

const SVG_NS = "http://www.w3.org/2000/svg";
const W = 1000;
const H = 500;
const x = (lon) => ((lon + 180) / 360) * W;
const y = (lat) => ((90 - lat) / 180) * H;
const latOf = (py) => 90 - (py / H) * 180;

// Umrisse: Listen von [Länge, Breite]
const CONTINENTS = {
  nordamerika: {
    name: "Nordamerika", color: "#ef9a9a", label: [-100, 47],
    animals: "🦬 🦅 🐻",
    info: "Ganz im Norden ist es eiskalt, im Süden warm. Die große Insel Grönland gehört auch dazu.",
    where: "Nordamerika liegt oben links auf der Karte.",
    shapes: [
      [[-168, 66], [-156, 71], [-140, 70], [-125, 70], [-110, 73], [-85, 70], [-80, 63], [-65, 60], [-55, 52],
       [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-83, 29], [-90, 30], [-97, 27], [-97, 21],
       [-94, 18], [-88, 21], [-87, 16], [-83, 10], [-78, 8], [-80, 7], [-85, 10], [-92, 14], [-105, 20],
       [-110, 24], [-112, 31], [-117, 33], [-122, 37], [-124, 42], [-124, 48], [-130, 54], [-140, 60],
       [-150, 60], [-155, 58], [-165, 60]],
      // Grönland
      [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-20, 72], [-40, 65], [-45, 60], [-52, 64], [-55, 70], [-65, 76]]
    ]
  },
  suedamerika: {
    name: "Südamerika", color: "#ffcc80", label: [-60, -15],
    animals: "🦙 🦜 🐒",
    info: "Hier wächst der riesige Regenwald am Amazonas. Dort ist es das ganze Jahr warm und feucht.",
    where: "Südamerika liegt unten links, unter Nordamerika.",
    shapes: [
      [[-77, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -5], [-35, -9], [-39, -15], [-40, -22],
       [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -45], [-68, -50], [-69, -55], [-74, -52],
       [-74, -45], [-73, -37], [-71, -30], [-70, -18], [-76, -14], [-81, -6], [-80, -1], [-78, 2]]
    ]
  },
  europa: {
    name: "Europa", color: "#90caf9", label: [12, 57],
    animals: "🦌 🦔 🐿️",
    info: "Hier liegt Österreich – hier wohnen wir! Im Norden ist es kalt, im Süden warm.",
    where: "Europa liegt oben in der Mitte, über Afrika. Dort ist der rote Punkt – Österreich!",
    shapes: [
      [[60, 68], [58, 52], [50, 47], [42, 43], [29, 41], [26, 41], [23, 40], [23, 36], [19, 40], [16, 38],
       [15, 40], [12, 44], [16, 41], [18, 40], [13, 45], [10, 44], [8, 44], [3, 43], [-1, 37], [-6, 36],
       [-9, 37], [-10, 36], [-9, 43], [-2, 43.5], [-5, 48], [2, 51], [5, 53], [8, 57], [5, 58], [5, 62],
       [14, 68], [25, 71], [31, 70], [40, 67], [44, 68]],
      // Großbritannien und Irland
      [[-5, 50], [1, 51], [2, 53], [-1, 57], [-3, 59], [-6, 58], [-5, 55], [-3, 54], [-5, 52]],
      [[-10, 52], [-6, 52], [-6, 55], [-10, 54]]
    ]
  },
  afrika: {
    name: "Afrika", color: "#ffe082", label: [20, 5],
    animals: "🦁 🦒 🦓 🐘",
    info: "Mitten durch Afrika geht der Äquator – dort ist es sehr heiß. In der Wüste Sahara kann es bis +50 °C haben!",
    where: "Afrika liegt unter Europa. Der Äquator geht mitten durch.",
    shapes: [
      [[32, 30], [25, 32], [20, 31], [11, 33], [10, 37], [-1, 35], [-6, 36], [-10, 30], [-17, 21], [-17, 15],
       [-12, 7], [-8, 5], [-3, 5], [5, 6], [9, 4], [10, -1], [12, -6], [13, -12], [12, -17], [15, -28],
       [18, -34], [25, -34], [32, -28], [35, -24], [40, -15], [40, -10], [40, -3], [51, 11], [44, 11],
       [43, 13], [38, 18], [35, 25]],
      // Madagaskar
      [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]]
    ]
  },
  asien: {
    name: "Asien", color: "#a5d6a7", label: [90, 50],
    animals: "🐼 🐅 🐘 🐪",
    info: "Der größte Erdteil – hier leben die meisten Menschen. Im Norden ist es eiskalt, im Süden heiß.",
    where: "Asien ist der größte Erdteil. Er liegt rechts neben Europa.",
    shapes: [
      [[29, 41], [42, 43], [50, 47], [58, 52], [60, 68], [70, 73], [80, 73], [100, 78], [115, 74], [130, 72],
       [150, 72], [170, 70], [180, 66], [178, 62], [170, 62], [162, 58], [156, 51], [155, 59], [142, 59],
       [140, 53], [135, 48], [130, 43], [127, 40], [126, 35], [122, 40], [121, 31], [118, 25], [110, 21],
       [108, 16], [109, 12], [105, 9], [100, 13], [103, 1], [98, 8], [98, 16], [94, 17], [91, 22], [87, 21],
       [80, 15], [78, 8], [73, 16], [72, 21], [67, 24], [58, 25], [59, 22], [55, 17], [45, 13], [43, 15],
       [39, 22], [35, 28], [32, 30], [35, 36], [30, 36], [27, 37], [26, 40]],
      // Japan, Sumatra, Borneo
      [[130, 31], [135, 34], [140, 36], [142, 40], [141, 45], [144, 44], [140, 41], [139, 38], [136, 35], [130, 33]],
      [[95, 5], [106, -6], [102, -4]],
      [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]]
    ]
  },
  australien: {
    name: "Australien", color: "#ce93d8", label: [134, -25],
    animals: "🦘 🐨",
    info: "Ein Erdteil und ein Land zugleich. Dort ist es meistens warm, in der Mitte gibt es viel Wüste.",
    where: "Australien liegt unten rechts – ganz allein im Meer.",
    shapes: [
      [[114, -22], [122, -18], [130, -12], [137, -12], [137, -16], [142, -11], [146, -19], [153, -26],
       [151, -33], [150, -37], [145, -39], [140, -38], [135, -34], [129, -32], [124, -34], [115, -34], [114, -28]],
      // Neuseeland und Neuguinea
      [[172, -35], [178, -38], [174, -41], [171, -44], [167, -46], [170, -43], [173, -41]],
      [[131, -1], [141, -3], [150, -10], [141, -9]]
    ]
  },
  antarktis: {
    name: "Antarktis", color: "#eceff1", label: [0, -80],
    animals: "🐧",
    info: "Rund um den Südpol. Der kälteste Ort der Erde – alles ist mit dickem Eis bedeckt. Es kann kälter als −50 °C werden!",
    where: "Die Antarktis liegt ganz unten, am Südpol.",
    shapes: [
      [[-180, -90], [-180, -78], [-160, -77], [-150, -76], [-130, -74], [-100, -73], [-75, -73], [-62, -64],
       [-58, -64], [-60, -70], [-45, -78], [-30, -77], [-10, -71], [10, -70], [40, -69], [70, -68], [90, -66],
       [120, -66], [150, -68], [165, -72], [170, -77], [180, -78], [180, -90]]
    ]
  }
};
const KEYS = Object.keys(CONTINENTS);

// Wo lebt das Tier? (eindeutige Beispiele)
const ANIMALS = [
  { emoji: "🦘", name: "das Känguru", home: "australien" },
  { emoji: "🐨", name: "der Koala", home: "australien" },
  { emoji: "🐧", name: "der Kaiserpinguin", home: "antarktis" },
  { emoji: "🦒", name: "die Giraffe", home: "afrika" },
  { emoji: "🦓", name: "das Zebra", home: "afrika" },
  { emoji: "🐼", name: "der Pandabär", home: "asien" },
  { emoji: "🦙", name: "das Lama", home: "suedamerika" },
  { emoji: "🦬", name: "der Bison", home: "nordamerika" }
];

// Warm oder kalt? Tiere
const CLIMATE_ANIMALS = [
  { emoji: "🐻‍❄️", name: "Der Eisbär", answer: "kalt" },
  { emoji: "🐧", name: "Der Pinguin", answer: "kalt" },
  { emoji: "🦭", name: "Die Robbe", answer: "kalt" },
  { emoji: "🦌", name: "Das Rentier", answer: "kalt" },
  { emoji: "🐪", name: "Das Kamel", answer: "warm" },
  { emoji: "🐘", name: "Der Elefant", answer: "warm" },
  { emoji: "🦁", name: "Der Löwe", answer: "warm" },
  { emoji: "🐊", name: "Das Krokodil", answer: "warm" },
  { emoji: "🦜", name: "Der Papagei", answer: "warm" },
  { emoji: "🦩", name: "Der Flamingo", answer: "warm" }
];

// Auf die Karte tippen: welche Stelle passt?
const MAP_TASKS = [
  { key: "cold", task: "Tipp auf eine Stelle, wo es <b>sehr kalt</b> ist!", ok: (lat) => Math.abs(lat) >= 60,
    tip: "Ganz oben und ganz unten auf der Karte ist es am kältesten – bei den Polen." },
  { key: "hot", task: "Tipp auf eine Stelle, wo es <b>sehr heiß</b> ist!", ok: (lat) => Math.abs(lat) <= 23,
    tip: "In der Mitte der Karte, rund um den Äquator (die rote Linie), ist es am heißesten." },
  { key: "equator", task: "Tipp auf den <b>Äquator</b>!", ok: (lat) => Math.abs(lat) <= 6,
    tip: "Der Äquator ist die rote gestrichelte Linie genau in der Mitte." },
  { key: "north", task: "Tipp auf den <b>Nordpol</b>!", ok: (lat) => lat >= 72,
    tip: "Der Nordpol ist ganz oben auf der Karte." },
  { key: "south", task: "Tipp auf den <b>Südpol</b>!", ok: (lat) => lat <= -70,
    tip: "Der Südpol ist ganz unten auf der Karte – bei der Antarktis." }
];

// ---------- Elemente ----------
const map = document.getElementById("map");
const info = document.getElementById("info");
const qTask = document.getElementById("qTask");
const qEmoji = document.getElementById("qEmoji");
const qChoices = document.getElementById("qChoices");
const qMessage = document.getElementById("qMessage");
const zoneToggle = document.getElementById("zoneToggle");

let mode = "learn";
let question = null;
let solved = false;
let lastKey = "";
let right = 0;
let total = 0;
const flow = Fun.task({ next: document.getElementById("qNext") });

function svg(name, attrs, parent = map) {
  const el = document.createElementNS(SVG_NS, name);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent.appendChild(el);
  return el;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Was sagt man über eine Stelle auf der Karte?
function climateAt(lat) {
  if (Math.abs(lat) >= 60) return "Dort ist es sehr kalt. ❄️";
  if (Math.abs(lat) <= 23) return "Dort ist es sehr heiß. ☀️";
  return "Dort ist es mal warm, mal kalt – so wie bei uns. 🌦️";
}

// ---------- Karte zeichnen ----------
function buildMap() {
  svg("rect", { x: 0, y: 0, width: W, height: H, rx: 18, class: "ocean" });

  // Warme und kalte Zonen (zum Ein-/Ausblenden)
  const zones = svg("g", { id: "zones", class: "zones" });
  svg("rect", { x: 0, y: 0, width: W, height: y(66.5), class: "zone-cold" }, zones);
  svg("rect", { x: 0, y: y(23.4), width: W, height: y(-23.4) - y(23.4), class: "zone-hot" }, zones);
  svg("rect", { x: 0, y: y(-66.5), width: W, height: H - y(-66.5), class: "zone-cold" }, zones);

  for (const key of KEYS) {
    const c = CONTINENTS[key];
    const g = svg("g", { class: "continent", "data-key": key, fill: c.color });
    for (const shape of c.shapes) {
      const d = shape.map(([lon, lat], i) => `${i ? "L" : "M"}${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join(" ") + " Z";
      svg("path", { d }, g);
    }
    c.el = g;
  }

  // Äquator
  svg("line", { x1: 0, y1: y(0), x2: W, y2: y(0), class: "equator" });
  svg("text", { x: 8, y: y(0) - 6, class: "map-small" }).textContent = "Äquator";

  // Zonen-Beschriftung
  const zl = svg("g", { class: "zone-labels" });
  svg("text", { x: W - 10, y: 30, class: "map-small end" }, zl).textContent = "❄️ Nordpol – sehr kalt";
  svg("text", { x: W - 10, y: y(14), class: "map-small end" }, zl).textContent = "☀️ sehr heiß";
  svg("text", { x: W - 10, y: H - 12, class: "map-small end" }, zl).textContent = "❄️ Südpol – sehr kalt";

  // Namen der Erdteile
  const names = svg("g", { id: "names", class: "map-names" });
  for (const key of KEYS) {
    const [lon, lat] = CONTINENTS[key].label;
    svg("text", { x: x(lon), y: y(lat), class: "map-name" }, names).textContent = CONTINENTS[key].name;
  }

  // Österreich
  const at = svg("g", { id: "austria", class: "austria" });
  svg("circle", { cx: x(14.5), cy: y(47.5), r: 7 }, at);
  svg("text", { x: x(14.5) - 12, y: y(47.5) + 4, class: "map-small end" }, at).textContent = "Österreich";

  // Markierung für "hier getippt"
  svg("g", { id: "taps" });

  map.addEventListener("click", onMapClick);
}

function mapPoint(e) {
  const pt = map.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(map.getScreenCTM().inverse());
}

function showZones(on) {
  map.classList.toggle("show-zones", on);
}

function clearMarks() {
  KEYS.forEach((k) => CONTINENTS[k].el.classList.remove("active", "right", "wrong"));
  document.getElementById("taps").innerHTML = "";
}

function tapMark(p, ok) {
  svg("text", { x: p.x, y: p.y + 9, class: "tap-mark " + (ok ? "ok" : "no") },
    document.getElementById("taps")).textContent = ok ? "✔" : "✖";
}

function onMapClick(e) {
  const p = mapPoint(e);
  const g = e.target.closest(".continent");
  const key = g ? g.dataset.key : null;
  if (mode === "learn") learnTap(key, p);
  else if (question && question.type === "find") checkFind(key);
  else if (question && question.type === "map") checkMap(p);
}

// ---------- Modus 1: Entdecken ----------
function learnTap(key, p) {
  clearMarks();
  if (!key) {
    info.innerHTML = `<b>Hier ist Meer.</b> ${climateAt(latOf(p.y))}`;
    return;
  }
  const c = CONTINENTS[key];
  c.el.classList.add("active");
  info.innerHTML = `<b>${c.name}</b> ${c.animals}<br>${c.info}`;
}

zoneToggle.addEventListener("change", () => showZones(zoneToggle.checked));

// ---------- Fragen ----------
function makeFind() {
  if (Math.random() < 0.5) {
    const key = pick(KEYS);
    return { type: "find", key: "n" + key, answer: key, emoji: "🌍",
      task: `Tipp auf <b>${CONTINENTS[key].name}</b>!` };
  }
  const a = pick(ANIMALS);
  return { type: "find", key: "a" + a.name, answer: a.home, emoji: a.emoji,
    task: `Wo lebt ${a.name}? Tipp auf den Erdteil!` };
}

function makeClimate() {
  if (Math.random() < 0.5) {
    const t = pick(MAP_TASKS);
    return { type: "map", key: t.key, emoji: "👆", task: t.task, ok: t.ok, tip: t.tip };
  }
  const a = pick(CLIMATE_ANIMALS);
  const pronoun = a.name.startsWith("Die") ? "sie" : a.name.startsWith("Das") ? "es" : "er";
  return { type: "choice", key: a.name, emoji: a.emoji, answer: a.answer,
    task: `${a.name} – lebt ${pronoun} dort, wo es <b>warm</b> oder wo es <b>kalt</b> ist?`,
    tip: a.answer === "kalt"
      ? "Hat das Tier ein dickes Fell oder viel Fett gegen die Kälte?"
      : "Braucht das Tier viel Sonne und Wärme? Lebt es in der Wüste oder im Regenwald?" };
}

function newQuestion() {
  do { question = mode === "find" ? makeFind() : makeClimate(); } while (question.key === lastKey);
  lastKey = question.key;
  solved = false;
  clearMarks();
  showZones(false);

  qEmoji.textContent = question.emoji;
  qTask.innerHTML = question.task;
  qMessage.textContent = "";
  qMessage.className = "message";
  qChoices.innerHTML = "";
  qChoices.classList.toggle("hidden", question.type !== "choice");
  if (question.type === "choice") {
    [["kalt", "🥶 kalt"], ["warm", "🥵 warm"]].forEach(([value, text]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.textContent = text;
      btn.addEventListener("click", () => checkChoice(value, btn));
      qChoices.appendChild(btn);
    });
  }
  flow.start(question.type === "map" ? "Warm und kalt auf der Weltkarte"
    : question.type === "choice" ? "Tiere: warm oder kalt?"
    : question.key.startsWith("a") ? "Tiere den Erdteilen zuordnen" : "Erdteile auf der Karte finden");
}

function done(text) {
  right++;
  solved = true;
  qMessage.textContent = "🎉 " + text;
  qMessage.className = "message right";
  flow.solve();
}

// gibt zurück, der wievielte Fehler es war
function miss(text, tip) {
  qMessage.textContent = text;
  qMessage.className = "message wrong";
  const n = flow.miss();
  if (n >= 2) Fun.hint(qMessage, tip);
  return n;
}

function updateScore() {
  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

function checkFind(key) {
  if (solved) return;
  total++;
  if (key === question.answer) {
    CONTINENTS[key].el.classList.add("right");
    done(`Richtig! Das ist ${CONTINENTS[key].name}.`);
  } else if (!key) {
    miss("Da ist Meer 🌊 – tipp auf ein Stück Land!", CONTINENTS[question.answer].where);
  } else {
    CONTINENTS[key].el.classList.add("wrong");
    miss(`Das ist ${CONTINENTS[key].name}. Versuch es nochmal!`, CONTINENTS[question.answer].where);
  }
  updateScore();
}

function checkMap(p) {
  if (solved) return;
  total++;
  const lat = latOf(p.y);
  const ok = question.ok(lat);
  tapMark(p, ok);
  if (ok) {
    done(`Richtig! ${climateAt(lat)}`);
    showZones(true);
  } else {
    if (miss(`Nicht ganz. ${climateAt(lat)}`, question.tip) >= 2) showZones(true);
  }
  updateScore();
}

function checkChoice(value, btn) {
  if (solved) return;
  total++;
  if (value === question.answer) {
    btn.classList.add("correct");
    done(`Richtig! ${question.answer === "kalt" ? "Es mag die Kälte ❄️" : "Es mag es warm ☀️"}`);
  } else {
    btn.classList.add("wrong");
    btn.disabled = true;
    miss("Nicht ganz – überleg nochmal!", question.tip);
  }
  updateScore();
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
  // Beim Finden keine Namen auf der Karte (sonst wäre es zu leicht)
  map.classList.toggle("hide-names", mode === "find");
  clearMarks();
  if (learning) {
    showZones(zoneToggle.checked);
    learnTap("europa");
  } else {
    newQuestion();
  }
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

// ---------- Start ----------
buildMap();
setMode("learn");
