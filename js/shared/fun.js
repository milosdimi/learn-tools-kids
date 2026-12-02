// Spaß für alle Spiele: Töne, Konfetti, Sterne sammeln und Vorlesen.
//
// Die Spiele rufen nur auf:
//   Fun.right()  – richtige Antwort: Ton + Konfetti + 1 Stern
//   Fun.wrong()  – falsche Antwort: sanfter Ton
//   Fun.party()  – Runde geschafft: große Feier
//
// Alles bleibt auf dem Gerät (localStorage). Es wird nichts verschickt.

const Fun = (() => {
  // Name des Spiels aus der Adresse, z. B. "thermometer"
  const GAME = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  const STAR_KEY = "sterne";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Sticker-Album: für je 10 Sterne ein Sticker ----------
  const STAR_STEP = 10;
  const SEEN_KEY = "stickerGesehen";
  const STICKER_THEMES = [
    { name: "Tiere", icon: "🐾", items: [["🐼", "Panda"], ["🦊", "Fuchs"], ["🐨", "Koala"], ["🦁", "Löwe"], ["🐙", "Krake"],
      ["🦄", "Einhorn"], ["🐬", "Delfin"], ["🦖", "T-Rex"], ["🦉", "Eule"], ["🐢", "Schildkröte"]] },
    { name: "Fahrzeuge", icon: "🚒", items: [["🚒", "Feuerwehr"], ["🚓", "Polizei"], ["🚑", "Rettung"], ["🚜", "Traktor"], ["🚂", "Dampflok"],
      ["🚁", "Hubschrauber"], ["⛵", "Segelboot"], ["🏎️", "Rennauto"], ["🚀", "Rakete"], ["🛸", "Ufo"]] },
    { name: "Sport", icon: "⚽", items: [["⚽", "Fußball"], ["🏀", "Basketball"], ["🎾", "Tennis"], ["⛷️", "Skifahren"], ["🛷", "Rodel"],
      ["⛸️", "Eislaufen"], ["🏊", "Schwimmen"], ["🚴", "Radfahren"], ["🥋", "Judo"], ["🏆", "Pokal"]] },
    { name: "Essen", icon: "🍕", items: [["🍕", "Pizza"], ["🍦", "Eis"], ["🍩", "Donut"], ["🍉", "Melone"], ["🥨", "Brezel"],
      ["🍓", "Erdbeere"], ["🧁", "Muffin"], ["🍔", "Burger"], ["🍿", "Popcorn"], ["🥞", "Palatschinken"]] },
    { name: "Weltall und Natur", icon: "🪐", items: [["🌍", "Erde"], ["🌙", "Mond"], ["🪐", "Saturn"], ["☄️", "Komet"], ["🌋", "Vulkan"],
      ["🌈", "Regenbogen"], ["⚡", "Blitz"], ["🌵", "Kaktus"], ["🍄", "Pilz"], ["🌻", "Sonnenblume"]] },
    { name: "Fantasie", icon: "🐉", items: [["🐉", "Drache"], ["🧙", "Zauberer"], ["🧚", "Fee"], ["🧜", "Meerjungfrau"], ["🤖", "Roboter"],
      ["👻", "Gespenst"], ["🏰", "Burg"], ["👑", "Krone"], ["💎", "Diamant"], ["🦸", "Superheld"]] }
  ];
  const STICKERS = STICKER_THEMES.flatMap((t) => t.items.map(([e, name]) => ({ e, name, theme: t.name })));

  function totalStars() {
    return Object.values(allStars()).reduce((a, b) => a + b, 0);
  }

  function stickerCount() {
    return Math.min(STICKERS.length, Math.floor(totalStars() / STAR_STEP));
  }

  // ---------- Kleine Meldungen oben (nacheinander, nie zwei gleichzeitig) ----------
  const toastQueue = [];
  let toastBusy = false;

  function toast(item) {
    toastQueue.push(item);
    if (!toastBusy) nextToast();
  }

  function nextToast() {
    const item = toastQueue.shift();
    if (!item) { toastBusy = false; return; }
    toastBusy = true;
    const t = document.createElement(item.href ? "a" : "div");
    t.className = "sticker-toast";
    if (item.href) t.href = item.href;
    t.innerHTML = `<span class="sticker-toast-emoji">${item.emoji}</span>
      <span><b>${item.title}</b><br>${item.text}</span>`;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("away"), 4000);
    setTimeout(() => { t.remove(); nextToast(); }, 4600);
  }

  function stickerToast(sticker) {
    toast({ emoji: sticker.e, title: "Neuer Sticker!", text: `${sticker.name} – ab ins Album ➜`, href: "sticker.html" });
  }

  // ---------- Lernstand: pro Thema die letzten 20 Aufgaben ----------
  // "1" = gleich beim 1. Versuch richtig, "0" = erst mit Fehler
  const LEARN_KEY = "lernstand";
  const LEARN_KEEP = 20;

  function learnData() {
    try { return JSON.parse(localStorage.getItem(LEARN_KEY)) || {}; }
    catch { return {}; }
  }

  function record(game, topic, ok) {
    const all = learnData();
    const g = all[game] || (all[game] = {});
    g[topic] = ((g[topic] || "") + (ok ? "1" : "0")).slice(-LEARN_KEEP);
    try { localStorage.setItem(LEARN_KEY, JSON.stringify(all)); } catch { /* egal */ }
  }

  // ---------- Tage-Serie: an welchen Tagen wurde geübt? ----------
  const SERIE_KEY = "serie";

  function dayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return dayKey(d);
  }

  function loadSerie() {
    try {
      const s = JSON.parse(localStorage.getItem(SERIE_KEY)) || {};
      return { days: Array.isArray(s.days) ? s.days : [], best: s.best || 0 };
    } catch { return { days: [], best: 0 }; }
  }

  // Tage hintereinander – bis heute, oder bis gestern (heute noch nicht geübt)
  function serie() {
    const { days, best } = loadSerie();
    const set = new Set(days);
    let start = set.has(daysAgo(0)) ? 0 : 1;
    let count = 0;
    while (set.has(daysAgo(start + count))) count++;
    return { current: count, today: set.has(daysAgo(0)), best: Math.max(best, count), days: set };
  }

  // Beim ersten Stern des Tages aufrufen
  function markDay() {
    const s = loadSerie();
    const today = dayKey();
    if (s.days.includes(today)) return;
    s.days = [...s.days, today].slice(-60);   // nur die letzten 60 Übungstage
    const now = (() => {
      const set = new Set(s.days);
      let n = 0;
      while (set.has(daysAgo(n))) n++;
      return n;
    })();
    s.best = Math.max(s.best, now);
    try { localStorage.setItem(SERIE_KEY, JSON.stringify(s)); } catch { /* egal */ }
    if (now >= 2) toast({ emoji: "🔥", title: `${now} Tage hintereinander!`, text: "Super, du übst jeden Tag!" });
  }

  // ---------- Sterne ----------
  function allStars() {
    try { return JSON.parse(localStorage.getItem(STAR_KEY)) || {}; }
    catch { return {}; }
  }

  function addStar() {
    markDay();
    const before = stickerCount();
    const s = allStars();
    s[GAME] = (s[GAME] || 0) + 1;
    try { localStorage.setItem(STAR_KEY, JSON.stringify(s)); } catch { /* privat-Modus */ }
    const after = stickerCount();
    if (after > before) stickerToast(STICKERS[after - 1]);
  }

  function resetStars() {
    try { localStorage.removeItem(STAR_KEY); localStorage.removeItem(SEEN_KEY); localStorage.removeItem(SERIE_KEY); localStorage.removeItem(LEARN_KEY); } catch { /* egal */ }
  }

  // ---------- Einstellungen (Elternbereich) ----------
  const SETTINGS_KEY = "einstellungen";
  const DEFAULTS = { ton: true, konfetti: true, vorlesen: true };

  function settings() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) }; }
    catch { return { ...DEFAULTS }; }
  }

  function saveSettings(values) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings(), ...values })); }
    catch { /* privat-Modus */ }
  }

  // ---------- Töne (werden im Browser erzeugt, keine Dateien) ----------
  let audio = null;

  function ctx() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    if (!audio) audio = new C();
    if (audio.state === "suspended") audio.resume();
    return audio;
  }

  function tone(freq, start, dur, type = "sine", vol = 0.18) {
    if (!settings().ton) return;
    const a = ctx();
    if (!a) return;
    const o = a.createOscillator();
    const g = a.createGain();
    const t = a.currentTime + start;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // ---------- Konfetti ----------
  const COLORS = ["#e53935", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#fb8c00"];

  function confetti(count) {
    if (reduceMotion || !settings().konfetti) return;
    const box = document.createElement("div");
    box.className = "confetti";
    for (let i = 0; i < count; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = COLORS[i % COLORS.length];
      p.style.animationDelay = Math.random() * 0.4 + "s";
      p.style.animationDuration = 1.2 + Math.random() * 0.9 + "s";
      p.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
      p.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2600);
  }

  // ---------- Rückmeldungen ----------
  function right() {
    tone(660, 0, 0.15);
    tone(880, 0.12, 0.3);
    confetti(24);
    addStar();
  }

  function wrong() {
    tone(330, 0, 0.18, "triangle", 0.12);
    tone(262, 0.16, 0.28, "triangle", 0.12);
  }

  function party() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.35));
    confetti(80);
  }

  // ---------- Gleicher Ablauf in allen Spielen ----------
  // Aufgabe → Antwort → Prüfen → (richtig) → Weiter
  //   const t = Fun.task({ check: prüfenKnopf, next: weiterKnopf });
  //   t.start(thema)  bei jeder neuen Aufgabe, z. B. t.start("7er-Reihe")
  //   t.miss()   bei falscher Antwort – gibt zurück, der wievielte Fehler es war
  //   t.solve()  bei richtiger Antwort
  // Mit Thema merkt sich das Spiel für den Elternbereich, ob der 1. Versuch richtig war.
  function task({ check = null, next }) {
    let misses = 0;
    let topic = null;
    let game = GAME;
    let counted = false;
    const count = (ok) => {
      if (topic && !counted) record(game, topic, ok);
      counted = true;
    };
    return {
      start(newTopic = null, forGame = GAME) {
        misses = 0;
        topic = newTopic;
        game = forGame;
        counted = false;
        if (check) check.classList.remove("hidden");
        next.classList.add("hidden");
      },
      miss() {
        misses++;
        count(false);
        wrong();
        return misses;
      },
      solve() {
        count(true);
        right();
        if (check) check.classList.add("hidden");
        next.classList.remove("hidden");
        next.focus({ preventScroll: true });
      }
    };
  }

  // Tipp unter die Meldung hängen (nach dem 2. Fehler)
  function hint(messageEl, text) {
    const tip = document.createElement("span");
    tip.className = "tip";
    tip.textContent = "💡 Tipp: " + text;
    messageEl.appendChild(tip);
  }

  // ---------- Vorlesen ----------
  // Nur Stimmen, die IM GERÄT eingebaut sind (localService) – damit kein Text
  // an einen Online-Dienst geht. Ohne passende Stimme gibt es keinen Lautsprecher-Knopf.
  let voice = null;

  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const de = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("de") && v.localService);
    voice = de.find((v) => v.lang === "de-AT") || de.find((v) => v.lang === "de-DE") || de[0] || null;
    document.body.classList.toggle("can-speak", !!voice && settings().vorlesen);
  }

  // Text so umbauen, dass er gut klingt
  function forSpeech(text) {
    return text
      .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
      .replace(/_+/g, " ")
      .replace(/°\s*C/g, " Grad")
      .replace(/(\d)\s*cm\b/g, "$1 Zentimeter")
      .replace(/(\d)\s*m\b/g, "$1 Meter")
      .replace(/(\d)\s*ct\b/g, "$1 Cent")
      .replace(/±/g, " Plus-Minus ")
      .replace(/[−-](?=\s*\d)/g, " minus ")
      .replace(/\s·\s/g, " mal ")
      .replace(/\s\+\s/g, " plus ")
      .replace(/=\s*\?/g, " ist wie viel?")
      .replace(/=/g, " ist ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speak(text) {
    if (!voice) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(forSpeech(text));
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  // Vor jede Aufgabe / jeden Hinweis kommt ein 🔊-Knopf
  function addSpeakers() {
    if (document.body.classList.contains("no-speakers")) return;
    document.querySelectorAll(".hint, .task, .message, [data-say]").forEach((el) => {
      if (el.closest(".say-row")) return;
      const row = document.createElement("div");
      row.className = "say-row";
      el.replaceWith(row);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "say-btn";
      btn.setAttribute("aria-label", "Vorlesen");
      btn.textContent = "🔊";
      btn.addEventListener("click", () => speak(el.textContent));
      row.append(btn, el);
    });
  }

  // ---------- Startseite: Sterne auf den Karten ----------
  function showStarsOnMenu() {
    const s = allStars();
    let sum = 0;
    document.querySelectorAll("a.card").forEach((card) => {
      const key = card.getAttribute("href").replace(".html", "");
      const n = s[key] || 0;
      sum += n;
      if (n > 0) {
        const b = document.createElement("span");
        b.className = "card-stars";
        b.textContent = "⭐ " + n;
        card.appendChild(b);
      }
    });
    // Tagesmix schon gespielt?
    const daily = document.getElementById("dailyStatus");
    if (daily) {
      try {
        const d = JSON.parse(localStorage.getItem("tagesmix")) || {};
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        if (d.date === today) {
          daily.textContent = `✔ Heute geschafft – ⭐ ${d.stars} von 10. Morgen gibt es neue Aufgaben!`;
          daily.closest(".card").classList.add("done");
        }
      } catch { /* egal */ }
    }

    // Sticker-Album auf der Startseite
    const album = document.getElementById("albumStatus");
    if (album) {
      const n = stickerCount();
      album.textContent = n >= STICKERS.length
        ? `Alle ${STICKERS.length} Sticker gesammelt – Wahnsinn!`
        : `${n} von ${STICKERS.length} Stickern · noch ⭐ ${STAR_STEP - (totalStars() % STAR_STEP)} bis zum nächsten`;
    }

    // Tage-Serie mit Wochenstreifen
    const streak = document.getElementById("streakBox");
    if (streak) {
      const s = serie();
      if (s.days.size > 0) {
        const text = s.today
          ? `🔥 ${s.current} ${s.current === 1 ? "Tag" : "Tage"} hintereinander geübt!`
          : s.current > 0
            ? `🔥 ${s.current} ${s.current === 1 ? "Tag" : "Tage"} in Folge – übe heute, dann sind es ${s.current + 1}!`
            : "🌱 Heute ist ein guter Tag für eine neue Serie!";
        // Woche von Montag bis Sonntag
        const names = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
        const todayIdx = (new Date().getDay() + 6) % 7;
        const week = names.map((n, i) => {
          const key = daysAgo(todayIdx - i);
          const cls = (s.days.has(key) ? " done" : "") + (i === todayIdx ? " today" : "") + (i > todayIdx ? " later" : "");
          return `<span class="streak-day${cls}"><b>${s.days.has(key) ? "🔥" : "·"}</b>${n}</span>`;
        }).join("");
        streak.innerHTML = `<span class="streak-text">${text}</span><span class="streak-week">${week}</span>`;
        streak.classList.remove("hidden");
      }
    }

    const total = document.getElementById("starTotal");
    if (total && sum > 0) {
      total.textContent = `Du hast schon ⭐ ${sum} ${sum === 1 ? "Stern" : "Sterne"} gesammelt!`;
      total.classList.remove("hidden");
    }
  }

  // ---------- Start ----------
  document.addEventListener("DOMContentLoaded", () => {
    addSpeakers();
    showStarsOnMenu();
    if ("speechSynthesis" in window) {
      pickVoice();
      speechSynthesis.onvoiceschanged = pickVoice;
    }
  });

  return {
    right, wrong, party, task, hint, speak,
    stars: allStars, resetStars, settings, saveSettings,
    STICKERS, STICKER_THEMES, STAR_STEP, SEEN_KEY, totalStars, stickerCount, serie,
    record, learnData,
    hasVoice: () => !!voice
  };
})();
