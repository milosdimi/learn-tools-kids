// =========================================================
// Verkehrszeichen (Österreich) – alle Schilder als SVG gezeichnet
// Jedes Schild ist 100 x 100 groß.
// =========================================================

const RED = "#d32f2f";
const BLUE = "#1565c0";
const WHITE = "#fff";
const BLACK = "#000";

// ---------- Bausteine für die Bilder ----------

// Strichmännchen. x/y = Hüfte, s = Größe, walk = mit großem Schritt
function person(x, y, s, color, walk) {
  const legs = walk
    ? `<line x1="0" y1="2" x2="-9" y2="17"/><line x1="0" y1="2" x2="8" y2="17"/>`
    : `<line x1="0" y1="2" x2="-5" y2="17"/><line x1="0" y1="2" x2="5" y2="17"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none">
    <circle cx="0" cy="-24" r="5.5" fill="${color}" stroke="none"/>
    <line x1="0" y1="-16" x2="0" y2="2"/>${legs}
    <line x1="0" y1="-12" x2="-8" y2="-2"/><line x1="0" y1="-12" x2="8" y2="-3"/>
  </g>`;
}

// Fahrrad. x/y = Mitte
function bike(x, y, s, color) {
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <circle cx="-17" cy="6" r="10"/><circle cx="17" cy="6" r="10"/>
    <polyline points="-17,6 -6,-10 0,6 -17,6"/>
    <polyline points="-6,-10 12,-10 0,6"/>
    <line x1="12" y1="-10" x2="17" y2="6"/>
    <line x1="-11" y1="-14" x2="-2" y2="-14"/><line x1="-6" y1="-10" x2="-7" y2="-14"/>
    <line x1="12" y1="-10" x2="10" y2="-17"/><line x1="7" y1="-17" x2="14" y2="-17"/>
  </g>`;
}

function octagon(r) {
  const points = [];
  for (let k = 0; k < 8; k++) {
    const a = (22.5 + 45 * k) * Math.PI / 180;
    points.push((50 + r * Math.cos(a)).toFixed(1) + "," + (50 + r * Math.sin(a)).toFixed(1));
  }
  return points.join(" ");
}

// Grundformen
const GEBOT = `<circle cx="50" cy="50" r="47" fill="${BLUE}"/>
  <circle cx="50" cy="50" r="43" fill="none" stroke="${WHITE}" stroke-width="2.5"/>`;
const VERBOT = `<circle cx="50" cy="50" r="47" fill="${WHITE}" stroke="#999" stroke-width="1"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="${RED}" stroke-width="12"/>`;
const GEFAHR = `<polygon points="50,7 95,88 5,88" fill="${WHITE}" stroke="${RED}" stroke-width="8" stroke-linejoin="round"/>`;

// ---------- Die 3 Arten von Schildern (wie im Heft) ----------
const CATS = {
  gefahr: {
    name: "Gefahrenzeichen",
    rule: "Dreieck, rot",
    rhyme: "Dreieck, rot – gib gut acht, hier ist Vorsicht angebracht!"
  },
  verbot: {
    name: "Verbotszeichen",
    rule: "rund und rot",
    rhyme: "Rund und rot, das ist ein Verbot!"
  },
  gebot: {
    name: "Gebotszeichen",
    rule: "rund und blau",
    rhyme: "Rund und blau, ich weiß genau, das muss ich tun, denn ich bin schlau!"
  }
};

// ---------- Alle Schilder ----------
// book: true = kommt im Heft vor
const SIGNS = [
  {
    id: "halt", name: "Halt", book: true, cat: null,
    info: "Hier muss jedes Fahrzeug ganz stehen bleiben und schauen, ob die Straße frei ist.",
    svg: `<polygon points="${octagon(48)}" fill="${RED}"/>
      <polygon points="${octagon(43)}" fill="none" stroke="${WHITE}" stroke-width="3"/>
      <text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif"
        font-weight="bold" font-size="27" fill="${WHITE}">STOP</text>`
  },
  {
    id: "schutzweg", name: "Schutzweg", book: true, cat: null,
    info: "Hier dürfen Fußgänger über die Straße gehen. Trotzdem immer schauen: links – rechts – links!",
    svg: `<rect x="4" y="4" width="92" height="92" rx="6" fill="${BLUE}"/>
      <rect x="8" y="8" width="84" height="84" rx="4" fill="none" stroke="${WHITE}" stroke-width="2.5"/>
      <polygon points="50,14 88,84 12,84" fill="${WHITE}"/>
      ${[28, 38, 48, 58, 68].map((x) => `<rect x="${x}" y="75" width="6" height="5" fill="${BLACK}"/>`).join("")}
      ${person(50, 58, 0.68, BLACK, true)}`
  },
  {
    id: "baustelle", name: "Baustelle", book: true, cat: "gefahr",
    info: "Achtung! Hier wird auf der Straße gearbeitet. Vorsicht!",
    svg: `${GEFAHR}
      ${person(38, 66, 0.55, BLACK, true)}
      <line x1="42" y1="62" x2="58" y2="78" stroke="${BLACK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M54 82 Q66 62 80 82 Z" fill="${BLACK}"/>`
  },
  {
    id: "gehweg", name: "Gehweg", book: true, cat: "gebot",
    info: "Dieser Weg ist nur für Fußgänger. Hier dürfen keine Fahrräder fahren.",
    svg: `${GEBOT}
      ${person(40, 60, 0.95, WHITE, true)}
      ${person(64, 67, 0.62, WHITE, false)}
      <line x1="48" y1="57" x2="58" y2="66" stroke="${WHITE}" stroke-width="3.5" stroke-linecap="round"/>`
  },
  {
    id: "radweg", name: "Radweg", book: true, cat: "gebot",
    info: "Dieser Weg ist nur für Fahrräder. Radfahrer müssen hier fahren.",
    svg: `${GEBOT}${bike(50, 50, 1.25, WHITE)}`
  },
  {
    id: "gehrad", name: "getrennter Rad- und Gehweg", book: true, cat: "gebot",
    info: "Eine Seite ist für Radfahrer, die andere für Fußgänger. Jeder bleibt auf seiner Seite!",
    svg: `${GEBOT}
      <line x1="50" y1="8" x2="50" y2="92" stroke="${WHITE}" stroke-width="4"/>
      ${bike(29, 52, 0.62, WHITE)}
      ${person(65, 62, 0.62, WHITE, true)}
      ${person(80, 67, 0.42, WHITE, false)}`
  },
  {
    id: "wohnstrasse", name: "Wohnstraße", book: true, cat: null,
    info: "Hier dürfen Kinder spielen. Autos dürfen nur ganz langsam fahren – so schnell wie man geht.",
    svg: `<rect x="3" y="12" width="94" height="76" rx="6" fill="${BLUE}"/>
      <rect x="7" y="16" width="86" height="68" rx="4" fill="none" stroke="${WHITE}" stroke-width="2"/>
      <polygon points="64,36 75,25 86,36" fill="${WHITE}"/>
      <rect x="67" y="36" width="16" height="14" fill="${WHITE}"/>
      <rect x="16" y="31" width="26" height="9" rx="3" fill="${WHITE}"/>
      <rect x="21" y="25" width="15" height="8" rx="2" fill="${WHITE}"/>
      <circle cx="22" cy="41" r="3" fill="${BLUE}" stroke="${WHITE}" stroke-width="2"/>
      <circle cx="36" cy="41" r="3" fill="${BLUE}" stroke="${WHITE}" stroke-width="2"/>
      ${person(32, 66, 0.55, WHITE, true)}
      ${person(58, 70, 0.4, WHITE, true)}
      <circle cx="70" cy="75" r="3.5" fill="${WHITE}"/>`
  },
  {
    id: "haltestelle", name: "Haltestelle", book: true, cat: null,
    info: "Hier hält der Bus oder die Straßenbahn. Hier steigt man ein und aus.",
    svg: `<circle cx="50" cy="50" r="47" fill="#fdd835"/>
      <circle cx="50" cy="50" r="42" fill="none" stroke="#2e7d32" stroke-width="6"/>
      <text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif"
        font-weight="bold" font-size="52" fill="#2e7d32">H</text>`
  },
  // ---- weitere Schilder zum Sortieren ----
  {
    id: "achtung", name: "Achtung, Gefahr", book: false, cat: "gefahr",
    info: "Achtung, Gefahr! Hier musst du besonders gut aufpassen.",
    svg: `${GEFAHR}
      <rect x="46" y="36" width="8" height="30" rx="3" fill="${BLACK}"/>
      <circle cx="50" cy="76" r="5" fill="${BLACK}"/>`
  },
  {
    id: "kinder", name: "Achtung, Kinder", book: false, cat: "gefahr",
    info: "Hier sind oft Kinder unterwegs – zum Beispiel bei einer Schule. Autos müssen gut aufpassen.",
    svg: `${GEFAHR}
      ${person(42, 68, 0.5, BLACK, true)}
      ${person(59, 71, 0.4, BLACK, true)}`
  },
  {
    id: "fahrverbot", name: "Fahrverbot", book: false, cat: "verbot",
    info: "Hier dürfen keine Fahrzeuge fahren – keine Autos und keine Fahrräder.",
    svg: VERBOT
  },
  {
    id: "einfahrt", name: "Einfahrt verboten", book: false, cat: "verbot",
    info: "Hier darf man nicht hineinfahren.",
    svg: `<circle cx="50" cy="50" r="47" fill="${RED}"/>
      <rect x="18" y="41" width="64" height="18" fill="${WHITE}"/>`
  },
  {
    id: "radverbot", name: "Fahrverbot für Fahrräder", book: false, cat: "verbot",
    info: "Hier darf man nicht mit dem Fahrrad fahren. Schieben ist erlaubt.",
    svg: `${VERBOT}${bike(50, 51, 0.95, BLACK)}`
  },
  {
    id: "geradeaus", name: "Geradeaus fahren", book: false, cat: "gebot",
    info: "Hier muss man geradeaus fahren.",
    svg: `${GEBOT}
      <polygon points="50,16 74,44 59,44 59,84 41,84 41,44 26,44" fill="${WHITE}"/>`
  }
];

// Ein Schild als fertiges SVG
function signSvg(sign) {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${sign.name}">${sign.svg}</svg>`;
}

function findSign(id) {
  return SIGNS.find((s) => s.id === id);
}

function shuffle(list) {
  return list.sort(() => Math.random() - 0.5);
}

function randomOf(list, notThis) {
  let pick;
  do {
    pick = list[Math.floor(Math.random() * list.length)];
  } while (list.length > 1 && pick === notThis);
  return pick;
}

// Großer Name mit großem Anfangsbuchstaben (z. B. "Getrennter ...")
function title(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

// ---------- Elemente ----------
const signBig = document.getElementById("signBig");
const signName = document.getElementById("signName");
const signInfo = document.getElementById("signInfo");

let mode = "learn";

// Großes Schild oben zeigen. showText = Name und Erklärung zeigen?
function showBig(sign, showText) {
  signBig.innerHTML = signSvg(sign);
  if (showText) {
    signName.textContent = title(sign.name);
    let info = sign.info;
    if (sign.cat) info += ` (${CATS[sign.cat].name}: ${CATS[sign.cat].rule})`;
    signInfo.textContent = info;
  } else {
    signName.textContent = "?";
    signInfo.textContent = "";
  }
}

// ---------- Modus 1: Lernen ----------
function buildLearn() {
  const grid = document.getElementById("signGrid");
  SIGNS.forEach((sign) => {
    const btn = document.createElement("button");
    btn.className = "sign-btn";
    btn.innerHTML = signSvg(sign);
    btn.title = sign.name;
    btn.addEventListener("click", () => {
      grid.querySelectorAll(".sign-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showBig(sign, true);
    });
    grid.appendChild(btn);
  });

  // Die 3 Arten mit den Reimen aus dem Heft
  const cards = document.getElementById("catCards");
  const examples = { gefahr: "achtung", verbot: "fahrverbot", gebot: "geradeaus" };
  for (const key in CATS) {
    const cat = CATS[key];
    const card = document.createElement("div");
    card.className = "cat-card";
    card.innerHTML = `${signSvg(findSign(examples[key]))}
      <div><b>${cat.name}</b><br><i>${cat.rhyme}</i></div>`;
    cards.appendChild(card);
  }
}

// ---------- Modus 2: Wie heißt das Schild? ----------
const nameChoices = document.getElementById("nameChoices");
const nameMessage = document.getElementById("nameMessage");
const nameSet = document.getElementById("nameSet");
let nameSign = null;
let nameSolved = false;
let nameRight = 0;
let nameTotal = 0;
const nameFlow = Fun.task({ next: document.getElementById("nameNext") });

function nameList() {
  return nameSet.value === "book" ? SIGNS.filter((s) => s.book) : SIGNS;
}

function newNameQuestion() {
  const list = nameList();
  nameSign = randomOf(list, nameSign);
  nameSolved = false;
  showBig(nameSign, false);

  // richtige Antwort + 3 falsche
  const others = shuffle(list.filter((s) => s !== nameSign)).slice(0, 3);
  nameChoices.innerHTML = "";
  shuffle([nameSign, ...others]).forEach((sign) => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.textContent = title(sign.name);
    btn.addEventListener("click", () => checkName(sign, btn));
    nameChoices.appendChild(btn);
  });

  nameMessage.textContent = "";
  nameMessage.className = "message";
  nameFlow.start("Schilder benennen");
}

function checkName(sign, btn) {
  if (nameSolved) return;
  nameTotal++;
  if (sign === nameSign) {
    nameRight++;
    nameSolved = true;
    btn.classList.add("correct");
    nameMessage.textContent = "🎉 Super! Richtig!";
    nameMessage.className = "message right";
    nameFlow.solve();
    showBig(nameSign, true);
  } else {
    btn.classList.add("wrong");
    btn.disabled = true;
    nameMessage.textContent = "Nicht ganz – schau nochmal genau!";
    nameMessage.className = "message wrong";
    if (nameFlow.miss() >= 2) {
      const first = `Der Name fängt mit „${title(nameSign.name).charAt(0)}“ an.`;
      Fun.hint(nameMessage, nameSign.cat
        ? `Es ist ein ${CATS[nameSign.cat].name} (${CATS[nameSign.cat].rule}). ${first}`
        : first);
    }
  }
  document.getElementById("nameScore").textContent = `⭐ ${nameRight} von ${nameTotal} richtig`;
}

document.getElementById("nameNext").addEventListener("click", newNameQuestion);
nameSet.addEventListener("change", newNameQuestion);

// ---------- Modus 3: Sortieren ----------
const sortMessage = document.getElementById("sortMessage");
const sortButtons = document.getElementById("sortButtons");
let sortSign = null;
let sortSolved = false;
let sortRight = 0;
let sortTotal = 0;
const sortFlow = Fun.task({ next: document.getElementById("sortNext") });

function buildSortButtons() {
  const examples = { gefahr: "achtung", verbot: "fahrverbot", gebot: "geradeaus" };
  for (const key in CATS) {
    const btn = document.createElement("button");
    btn.className = "sort-btn";
    btn.dataset.cat = key;
    btn.innerHTML = `${signSvg(findSign(examples[key]))}
      <span><b>${CATS[key].name}</b><br><small>${CATS[key].rule}</small></span>`;
    btn.addEventListener("click", () => checkSort(key, btn));
    sortButtons.appendChild(btn);
  }
}

function newSortQuestion() {
  sortSign = randomOf(SIGNS.filter((s) => s.cat), sortSign);
  sortSolved = false;
  showBig(sortSign, false);
  sortButtons.querySelectorAll(".sort-btn").forEach((b) => b.classList.remove("correct", "wrong"));
  sortMessage.textContent = "";
  sortMessage.className = "message";
  sortFlow.start(`Sortieren: ${CATS[sortSign.cat].name}`);
}

function checkSort(cat, btn) {
  if (sortSolved) return;
  sortTotal++;
  if (cat === sortSign.cat) {
    sortRight++;
    sortSolved = true;
    btn.classList.add("correct");
    sortMessage.textContent = "🎉 Richtig! " + CATS[cat].rhyme;
    sortMessage.className = "message right";
    sortFlow.solve();
    showBig(sortSign, true);
  } else {
    btn.classList.add("wrong");
    sortMessage.textContent = "Nicht ganz. Schau auf die Form und die Farbe!";
    sortMessage.className = "message wrong";
    sortFlow.miss();
    // Nur 3 Antworten – darum gleich beim 1. Fehler die Merkregel zeigen
    Fun.hint(sortMessage, "Dreieck mit rotem Rand = Gefahr · rund und rot = Verbot · rund und blau = Gebot.");
  }
  document.getElementById("sortScore").textContent = `⭐ ${sortRight} von ${sortTotal} richtig`;
}

document.getElementById("sortNext").addEventListener("click", newSortQuestion);

// ---------- Tabs ----------
const tabs = document.querySelectorAll(".tab");
const modes = {
  learn: document.getElementById("modeLearn"),
  name: document.getElementById("modeName"),
  sort: document.getElementById("modeSort")
};

function setMode(newMode) {
  mode = newMode;
  tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.mode === mode));
  for (const key in modes) modes[key].classList.toggle("hidden", key !== mode);

  if (mode === "learn") {
    signBig.innerHTML = signSvg(findSign("halt"));
    signName.textContent = "Tipp auf ein Schild 👉";
    signInfo.textContent = "";
    document.querySelectorAll(".sign-btn").forEach((b) => b.classList.remove("active"));
  }
  if (mode === "name") newNameQuestion();
  if (mode === "sort") newSortQuestion();
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

// ---------- Start ----------
buildLearn();
buildSortButtons();
setMode("learn");
