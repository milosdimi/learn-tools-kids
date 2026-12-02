// =========================================================
// Wörter für die Deutsch-Spiele (Silben, der/die/das) und den Tagesmix.
// w   = Wort mit Silben-Trennung (Ba-na-ne)
// art = der / die / das
// pl  = Mehrzahl
// =========================================================

const WORDS = [
  // ---- 1 Silbe ----
  { e: "🐶", w: "Hund",   art: "der", pl: "Hunde" },
  { e: "🐭", w: "Maus",   art: "die", pl: "Mäuse" },
  { e: "🌳", w: "Baum",   art: "der", pl: "Bäume" },
  { e: "🏠", w: "Haus",   art: "das", pl: "Häuser" },
  { e: "🐟", w: "Fisch",  art: "der", pl: "Fische" },
  { e: "⭐", w: "Stern",  art: "der", pl: "Sterne" },
  { e: "🌙", w: "Mond",   art: "der", pl: "Monde" },
  { e: "🐮", w: "Kuh",    art: "die", pl: "Kühe" },
  { e: "🐑", w: "Schaf",  art: "das", pl: "Schafe" },
  { e: "🍞", w: "Brot",   art: "das", pl: "Brote" },
  { e: "🥚", w: "Ei",     art: "das", pl: "Eier" },
  { e: "🚆", w: "Zug",    art: "der", pl: "Züge" },
  { e: "📖", w: "Buch",   art: "das", pl: "Bücher" },
  { e: "❤️", w: "Herz",   art: "das", pl: "Herzen" },
  { e: "🐴", w: "Pferd",  art: "das", pl: "Pferde" },
  { e: "⌚", w: "Uhr",    art: "die", pl: "Uhren" },
  { e: "🚢", w: "Schiff", art: "das", pl: "Schiffe" },
  { e: "👟", w: "Schuh",  art: "der", pl: "Schuhe" },
  { e: "✋", w: "Hand",   art: "die", pl: "Hände" },
  { e: "👂", w: "Ohr",    art: "das", pl: "Ohren" },
  { e: "🚌", w: "Bus",    art: "der", pl: "Busse" },
  { e: "🛏️", w: "Bett",   art: "das", pl: "Betten" },
  { e: "🚪", w: "Tür",    art: "die", pl: "Türen" },
  { e: "🦊", w: "Fuchs",  art: "der", pl: "Füchse" },
  { e: "🐸", w: "Frosch", art: "der", pl: "Frösche" },
  { e: "🐻", w: "Bär",    art: "der", pl: "Bären" },
  // ---- 2 Silben ----
  { e: "🐱", w: "Kat-ze",     art: "die", pl: "Katzen" },
  { e: "👖", w: "Ho-se",      art: "die", pl: "Hosen" },
  { e: "🍐", w: "Bir-ne",     art: "die", pl: "Birnen" },
  { e: "🍎", w: "Ap-fel",     art: "der", pl: "Äpfel" },
  { e: "🐝", w: "Bie-ne",     art: "die", pl: "Bienen" },
  { e: "🐯", w: "Ti-ger",     art: "der", pl: "Tiger" },
  { e: "🌸", w: "Blu-me",     art: "die", pl: "Blumen" },
  { e: "☀️", w: "Son-ne",     art: "die", pl: "Sonnen" },
  { e: "🚗", w: "Au-to",      art: "das", pl: "Autos" },
  { e: "🐰", w: "Ha-se",      art: "der", pl: "Hasen" },
  { e: "🦁", w: "Lö-we",      art: "der", pl: "Löwen" },
  { e: "🏫", w: "Schu-le",    art: "die", pl: "Schulen" },
  { e: "🦆", w: "En-te",      art: "die", pl: "Enten" },
  { e: "🐌", w: "Schne-cke",  art: "die", pl: "Schnecken" },
  { e: "🐐", w: "Zie-ge",     art: "die", pl: "Ziegen" },
  { e: "👃", w: "Na-se",      art: "die", pl: "Nasen" },
  { e: "👑", w: "Kro-ne",     art: "die", pl: "Kronen" },
  { e: "🕷️", w: "Spin-ne",    art: "die", pl: "Spinnen" },
  { e: "🕯️", w: "Ker-ze",     art: "die", pl: "Kerzen" },
  { e: "🍰", w: "Ku-chen",    art: "der", pl: "Kuchen" },
  { e: "🪟", w: "Fens-ter",   art: "das", pl: "Fenster" },
  { e: "👓", w: "Bril-le",    art: "die", pl: "Brillen" },
  { e: "🎁", w: "Ge-schenk",  art: "das", pl: "Geschenke" },
  { e: "🥄", w: "Löf-fel",    art: "der", pl: "Löffel" },
  { e: "🐹", w: "Hams-ter",   art: "der", pl: "Hamster" },
  { e: "✈️", w: "Flug-zeug",  art: "das", pl: "Flugzeuge" },
  { e: "🚲", w: "Fahr-rad",   art: "das", pl: "Fahrräder" },
  { e: "🪑", w: "Ses-sel",    art: "der", pl: "Sessel" },
  { e: "🦔", w: "I-gel",      art: "der", pl: "Igel" },
  { e: "🦉", w: "Eu-le",      art: "die", pl: "Eulen" },
  { e: "🥒", w: "Gur-ke",     art: "die", pl: "Gurken" },
  { e: "🚜", w: "Trak-tor",   art: "der", pl: "Traktoren" },
  { e: "🎄", w: "Christ-baum", art: "der", pl: "Christbäume" },
  { e: "🦄", w: "Ein-horn",   art: "das", pl: "Einhörner" },
  { e: "🥁", w: "Trom-mel",   art: "die", pl: "Trommeln" },
  // ---- 3 Silben ----
  { e: "🍌", w: "Ba-na-ne",        art: "die", pl: "Bananen" },
  { e: "🍅", w: "To-ma-te",        art: "die", pl: "Tomaten" },
  { e: "🥕", w: "Ka-rot-te",       art: "die", pl: "Karotten" },
  { e: "🦒", w: "Gi-raf-fe",       art: "die", pl: "Giraffen" },
  { e: "🍋", w: "Zi-tro-ne",       art: "die", pl: "Zitronen" },
  { e: "🐘", w: "E-le-fant",       art: "der", pl: "Elefanten" },
  { e: "🦋", w: "Schmet-ter-ling", art: "der", pl: "Schmetterlinge" },
  { e: "🚀", w: "Ra-ke-te",        art: "die", pl: "Raketen" },
  { e: "🐊", w: "Kro-ko-dil",      art: "das", pl: "Krokodile" },
  { e: "🍉", w: "Me-lo-ne",        art: "die", pl: "Melonen" },
  { e: "🐧", w: "Pin-gu-in",       art: "der", pl: "Pinguine" },
  { e: "🦜", w: "Pa-pa-gei",       art: "der", pl: "Papageien" },
  { e: "🍓", w: "Erd-bee-re",      art: "die", pl: "Erdbeeren" },
  { e: "🚁", w: "Hub-schrau-ber",  art: "der", pl: "Hubschrauber" },
  { e: "☂️", w: "Re-gen-schirm",   art: "der", pl: "Regenschirme" },
  { e: "☎️", w: "Te-le-fon",       art: "das", pl: "Telefone" },
  { e: "🗑️", w: "Mist-kü-bel",     art: "der", pl: "Mistkübel" },
  { e: "🥔", w: "Erd-ap-fel",      art: "der", pl: "Erdäpfel" },
  { e: "🐢", w: "Schild-krö-te",   art: "die", pl: "Schildkröten" },
  { e: "🎸", w: "Gi-tar-re",       art: "die", pl: "Gitarren" },
  { e: "📷", w: "Ka-me-ra",        art: "die", pl: "Kameras" },
  { e: "🎈", w: "Luft-bal-lon",    art: "der", pl: "Luftballons" },
  { e: "🧸", w: "Ted-dy-bär",      art: "der", pl: "Teddybären" },
  { e: "🐿️", w: "Eich-hörn-chen",  art: "das", pl: "Eichhörnchen" },
  // ---- 4 Silben ----
  { e: "🛁", w: "Ba-de-wan-ne",    art: "die", pl: "Badewannen" },
  { e: "🍫", w: "Scho-ko-la-de",   art: "die", pl: "Schokoladen" },
  { e: "🌈", w: "Re-gen-bo-gen",   art: "der", pl: "Regenbögen" },
  { e: "🌻", w: "Son-nen-blu-me",  art: "die", pl: "Sonnenblumen" },
  { e: "🥾", w: "Gum-mi-stie-fel", art: "der", pl: "Gummistiefel" },
  { e: "🩳", w: "Ba-de-ho-se",     art: "die", pl: "Badehosen" }
];

// ---------- Hilfen ----------
const Woerter = {
  word: (item) => item.w.replace(/-/g, ""),
  syllables: (item) => item.w.split("-"),
  count: (item) => item.w.split("-").length,
  // "ein" oder "eine"
  one: (item) => (item.art === "die" ? "eine" : "ein"),

  // Wort mit Silbenbögen (abwechselnd rot und blau)
  arcsHtml(item) {
    return item.w.split("-").map((s, i) => `<span class="syl s${i % 2}">${s}</span>`).join("");
  },

  // Selbstlaute farbig – ei, au, eu, ie … zählen als einer
  vowelsHtml(item) {
    return Woerter.word(item).replace(/(au|äu|eu|ei|ai|ie|aa|ee|oo|[aeiouäöüy])/gi, '<span class="vowel">$1</span>');
  },

  vowelCount(item) {
    return (Woerter.word(item).match(/(au|äu|eu|ei|ai|ie|aa|ee|oo|[aeiouäöüy])/gi) || []).length;
  }
};

// ---------- Reime ----------
// Jede Gruppe reimt sich, "end" ist das gleiche Ende.
const RHYMES = [
  { end: "aus",   words: [["🏠", "Haus"], ["🐭", "Maus"]] },
  { end: "und",   words: [["🐶", "Hund"], ["👄", "Mund"]] },
  { end: "aum",   words: [["🌳", "Baum"], ["🫧", "Schaum"]] },
  { end: "ose",   words: [["👖", "Hose"], ["🌹", "Rose"], ["🥫", "Dose"]] },
  { end: "atze",  words: [["🐱", "Katze"], ["🐾", "Tatze"], ["👨‍🦲", "Glatze"]] },
  { end: "uh",    words: [["🐮", "Kuh"], ["👟", "Schuh"]] },
  { end: "ase",   words: [["🐰", "Hase"], ["👃", "Nase"], ["🏺", "Vase"]] },
  { end: "iene",  words: [["🐝", "Biene"], ["🛤️", "Schiene"]] },
  { end: "onne",  words: [["☀️", "Sonne"], ["🛢️", "Tonne"]] },
  { end: "ein",   words: [["🦵", "Bein"], ["🪨", "Stein"], ["🐷", "Schwein"]] },
  { end: "asche", words: [["👜", "Tasche"], ["🍾", "Flasche"]] },
  { end: "anne",  words: [["🍳", "Pfanne"], ["🌲", "Tanne"], ["🛁", "Wanne"]] },
  { end: "ad",    words: [["🚲", "Rad"], ["🛀", "Bad"]] },
  { end: "iege",  words: [["🐐", "Ziege"], ["🪰", "Fliege"]] },
  { end: "and",   words: [["✋", "Hand"], ["🏖️", "Sand"], ["🧱", "Wand"]] },
  { end: "eis",   words: [["🍦", "Eis"], ["⭕", "Kreis"], ["🍚", "Reis"]] },
  { end: "ahn",   words: [["🦷", "Zahn"], ["🐓", "Hahn"]] },
  { end: "ot",    words: [["🍞", "Brot"], ["🔴", "rot"]] },
  { end: "ocke",  words: [["🧦", "Socke"], ["🔔", "Glocke"]] },
  { end: "uss",   words: [["💋", "Kuss"], ["🥜", "Nuss"]] },
  { end: "icht",  words: [["💡", "Licht"], ["🙂", "Gesicht"]] },
  { end: "urm",   words: [["🪱", "Wurm"], ["🗼", "Turm"]] },
  { end: "ee",    words: [["❄️", "Schnee"], ["🍵", "Tee"], ["🍀", "Klee"], ["🧚", "Fee"]] },
  { end: "uppe",  words: [["🍲", "Suppe"], ["🪆", "Puppe"]] }
];

// Wort mit farbigem Reim-Ende: Ma<b>us</b>
function rhymeHtml(word, end) {
  const cut = word.length - end.length;
  return `${word.slice(0, cut)}<span class="rhyme-end">${word.slice(cut)}</span>`;
}

// ---------- Wortarten ----------
// Namenwörter kommen aus WORDS (oben). Hier die Tunwörter und Wiewörter.
const VERBS = [
  { e: "🏃", w: "laufen",    ich: "ich laufe" },
  { e: "🏊", w: "schwimmen", ich: "ich schwimme" },
  { e: "📚", w: "lesen",     ich: "ich lese" },
  { e: "✍️", w: "schreiben", ich: "ich schreibe" },
  { e: "😴", w: "schlafen",  ich: "ich schlafe" },
  { e: "🍽️", w: "essen",     ich: "ich esse" },
  { e: "🥤", w: "trinken",   ich: "ich trinke" },
  { e: "🎤", w: "singen",    ich: "ich singe" },
  { e: "💃", w: "tanzen",    ich: "ich tanze" },
  { e: "🎨", w: "malen",     ich: "ich male" },
  { e: "😂", w: "lachen",    ich: "ich lache" },
  { e: "😭", w: "weinen",    ich: "ich weine" },
  { e: "🎲", w: "spielen",   ich: "ich spiele" },
  { e: "🧑‍🍳", w: "kochen",  ich: "ich koche" },
  { e: "🚴", w: "fahren",    ich: "ich fahre" },
  { e: "🧮", w: "rechnen",   ich: "ich rechne" },
  { e: "🧹", w: "putzen",    ich: "ich putze" },
  { e: "🧗", w: "klettern",  ich: "ich klettere" },
  { e: "🤸", w: "turnen",    ich: "ich turne" },
  { e: "🛒", w: "kaufen",    ich: "ich kaufe" },
  { e: "🎧", w: "hören",     ich: "ich höre" },
  { e: "🦘", w: "springen",  ich: "ich springe" },
  { e: "👋", w: "winken",    ich: "ich winke" },
  { e: "🧱", w: "bauen",     ich: "ich baue" }
];

const ADJECTIVES = [
  { e: "🦕", w: "groß",     satz: "Der Dino ist groß." },
  { e: "🐜", w: "klein",    satz: "Die Ameise ist klein." },
  { e: "🐆", w: "schnell",  satz: "Der Gepard ist schnell." },
  { e: "🦥", w: "langsam",  satz: "Die Schnecke ist langsam." },
  { e: "🔥", w: "heiß",     satz: "Das Feuer ist heiß." },
  { e: "🥶", w: "kalt",     satz: "Der Schnee ist kalt." },
  { e: "💦", w: "nass",     satz: "Das Wasser ist nass." },
  { e: "🥱", w: "müde",     satz: "Am Abend bin ich müde." },
  { e: "😄", w: "lustig",   satz: "Der Clown ist lustig." },
  { e: "😞", w: "traurig",  satz: "Der Bub ist traurig." },
  { e: "📢", w: "laut",     satz: "Die Musik ist laut." },
  { e: "🤫", w: "leise",    satz: "Die Maus ist leise." },
  { e: "🍬", w: "süß",      satz: "Das Zuckerl ist süß." },
  { e: "😖", w: "sauer",    satz: "Die Zitrone ist sauer." },
  { e: "⚪", w: "rund",     satz: "Der Ball ist rund." },
  { e: "🌑", w: "dunkel",   satz: "In der Nacht ist es dunkel." },
  { e: "🤒", w: "krank",    satz: "Heute bin ich krank." },
  { e: "💪", w: "stark",    satz: "Der Papa ist stark." },
  { e: "🪨", w: "hart",     satz: "Der Stein ist hart." },
  { e: "🪶", w: "weich",    satz: "Der Teddy ist weich." },
  { e: "👴", w: "alt",      satz: "Der Opa ist alt." },
  { e: "✨", w: "neu",      satz: "Mein Rucksack ist neu." },
  { e: "😋", w: "lecker",   satz: "Die Schokolade ist lecker." },
  { e: "🖍️", w: "bunt",     satz: "Der Regenbogen ist bunt." }
];

const KINDS = {
  nomen: { name: "Namenwort", extra: "",                  icon: "📦" },
  verb:  { name: "Tunwort",   extra: "Zeitwort",          icon: "🏃" },
  adj:   { name: "Wiewort",   extra: "Eigenschaftswort",  icon: "✨" }
};

// Ein zufälliges Wort einer Wortart, mit Beweis-Satz
function kindWord(kind, rand = Math.random) {
  const from = (list) => list[Math.floor(rand() * list.length)];
  if (kind === "nomen") {
    const n = from(WORDS);
    const w = Woerter.word(n);
    return { kind, e: n.e, w, proof: `${n.art} ${w} – Namenwörter schreibt man groß.` };
  }
  if (kind === "verb") {
    const v = from(VERBS);
    return { kind, e: v.e, w: v.w, proof: `Was tust du? I${v.ich.slice(1)}.` };
  }
  const a = from(ADJECTIVES);
  return { kind, e: a.e, w: a.w, proof: `Wie ist es? ${a.satz}` };
}

const KIND_TIP = "Passt „der, die, das …“ davor? Dann ist es ein Namenwort. Passt „ich …“? Dann ist es ein Tunwort. Passt „Es ist …“? Dann ist es ein Wiewort.";
