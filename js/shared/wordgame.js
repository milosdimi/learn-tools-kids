// =========================================================
// Lückentext-Spiel (wird von mehreren Seiten benutzt)
//
// Im HTML: Lücken sind <button class="gap" data-answer="Wort"></button>
// So geht's: Lücke antippen (gelb) -> Wort im Wortkasten antippen.
// Eine volle Lücke nochmal antippen = Wort wieder herausnehmen.
//
// root: Bereich mit den Lücken, bank: wohin der Wortkasten kommt
// =========================================================
function createWordGame(root, bank) {
  const gaps = [...root.querySelectorAll(".gap")];
  const words = gaps.map((g) => g.dataset.answer);
  let selected = null;

  function select(gap) {
    gaps.forEach((g) => g.classList.remove("selected"));
    selected = gap;
    if (gap) gap.classList.add("selected");
  }

  function nextEmpty() {
    return gaps.find((g) => !g.dataset.value) || null;
  }

  function fill(gap, word) {
    gap.dataset.value = word;
    gap.textContent = word;
    gap.classList.remove("right", "wrong");
  }

  function clear(gap) {
    delete gap.dataset.value;
    gap.textContent = "";
    gap.classList.remove("right", "wrong");
  }

  // Wörter, die schon in einer Lücke stehen, werden blass
  function updateBank() {
    bank.querySelectorAll(".word").forEach((btn) => {
      const used = gaps.some((g) => g.dataset.value === btn.dataset.word);
      btn.classList.toggle("used", used);
    });
  }

  function buildBank() {
    bank.innerHTML = "";
    [...words].sort(() => Math.random() - 0.5).forEach((word) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "word";
      btn.dataset.word = word;
      btn.textContent = word;
      btn.addEventListener("click", () => {
        if (!selected) select(nextEmpty());
        if (!selected) return;
        // jedes Wort nur einmal: aus einer anderen Lücke herausnehmen
        gaps.forEach((g) => { if (g !== selected && g.dataset.value === word) clear(g); });
        fill(selected, word);
        select(nextEmpty());
        updateBank();
      });
      bank.appendChild(btn);
    });
  }

  gaps.forEach((gap) => {
    gap.type = "button";
    gap.addEventListener("click", () => {
      if (gap === selected && gap.dataset.value) {
        clear(gap);          // zweimal tippen = Wort raus
        updateBank();
      }
      select(gap);
    });
  });

  // Prüfen: grün = richtig, rot = falsch
  function check() {
    let right = 0;
    let empty = 0;
    gaps.forEach((g) => {
      if (!g.dataset.value) { empty++; return; }
      const ok = g.dataset.value === g.dataset.answer;
      g.classList.toggle("right", ok);
      g.classList.toggle("wrong", !ok);
      if (ok) right++;
    });
    return { right, empty, total: gaps.length };
  }

  // Tipp: eine leere oder falsche Lücke mit dem richtigen Wort füllen
  function revealOne() {
    const gap = gaps.find((g) => g.dataset.value !== g.dataset.answer);
    if (!gap) return;
    const word = gap.dataset.answer;
    gaps.forEach((g) => { if (g !== gap && g.dataset.value === word) clear(g); });
    fill(gap, word);
    gap.classList.add("right");
    updateBank();
    select(nextEmpty());
  }

  function reset() {
    game.misses = 0;
    gaps.forEach(clear);
    buildBank();
    select(gaps[0]);
  }

  const game = { check, reset, revealOne, misses: 0 };
  reset();
  return game;
}

// Fertige Rückmeldung für eine "message"-Zeile
// game (optional): ab dem 2. Fehler wird ein Wort als Hilfe eingesetzt
function wordGameMessage(result, messageEl, game) {
  if (result.empty > 0) {
    messageEl.textContent = result.empty === 1
      ? "Es fehlt noch 1 Wort."
      : `Es fehlen noch ${result.empty} Wörter.`;
    messageEl.className = "message";
  } else if (result.right === result.total) {
    const already = messageEl.classList.contains("right");
    messageEl.textContent = "🎉 Alles richtig! Super!";
    messageEl.className = "message right";
    if (!already) Fun.right();
  } else {
    messageEl.textContent = `${result.right} von ${result.total} richtig. Ändere die roten Wörter!`;
    messageEl.className = "message wrong";
    Fun.wrong();
    if (game && ++game.misses >= 2) {
      game.revealOne();
      Fun.hint(messageEl, "Ein Wort habe ich dir richtig eingesetzt (grün).");
    }
  }
}
