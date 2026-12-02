// ---------- Elemente ----------
const taskText = document.getElementById("taskText");
const dots = document.getElementById("dots");
const sumLine = document.getElementById("sumLine");
const rowPicker = document.getElementById("rowPicker");
const answerInput = document.getElementById("answerInput");
const quizMessage = document.getElementById("quizMessage");

// In der Schule kommen meist zuerst die 2er, 5er und 10er Reihe
let selectedRows = [2, 5, 10];
let a = 3;              // wie oft (Anzahl Reihen)
let b = 4;              // wie viele (Punkte pro Reihe)
let solved = false;
let right = 0;
let total = 0;
const flow = Fun.task({
  check: document.getElementById("checkBtn"),
  next: document.getElementById("nextBtn")
});

// ---------- Punktefeld ----------
// a Reihen mit je b Punkten. Ab dem 6. Punkt blau (5er-Bündel wie im Heft).
function drawDots(show) {
  dots.innerHTML = "";
  dots.style.gridTemplateColumns = `repeat(${b}, auto)`;
  if (!show) return;

  for (let row = 0; row < a; row++) {
    for (let col = 0; col < b; col++) {
      const dot = document.createElement("span");
      dot.className = "dot " + (col < 5 ? "red" : "blue");
      dots.appendChild(dot);
    }
  }
}

// "4 + 4 + 4 = 12"
function additionLine() {
  return Array(a).fill(b).join(" + ") + " = " + a * b;
}

// ---------- Modus 1: Ausprobieren ----------
function showTry() {
  document.getElementById("aValue").textContent = a;
  document.getElementById("bValue").textContent = b;
  taskText.textContent = `${a} · ${b} = ${a * b}`;
  sumLine.textContent = additionLine();
  drawDots(true);
}

function clamp(n) {
  return Math.min(10, Math.max(1, n));
}

document.getElementById("aPlus").addEventListener("click", () => { a = clamp(a + 1); showTry(); });
document.getElementById("aMinus").addEventListener("click", () => { a = clamp(a - 1); showTry(); });
document.getElementById("bPlus").addEventListener("click", () => { b = clamp(b + 1); showTry(); });
document.getElementById("bMinus").addEventListener("click", () => { b = clamp(b - 1); showTry(); });

// ---------- Modus 2: Rechnen üben ----------
function buildRowPicker() {
  for (let n = 1; n <= 10; n++) {
    const btn = document.createElement("button");
    btn.className = "row-btn";
    btn.textContent = n + "er";
    btn.classList.toggle("active", selectedRows.includes(n));
    btn.addEventListener("click", () => {
      if (selectedRows.includes(n)) {
        if (selectedRows.length === 1) return;   // mindestens eine Reihe
        selectedRows = selectedRows.filter((r) => r !== n);
      } else {
        selectedRows.push(n);
      }
      btn.classList.toggle("active", selectedRows.includes(n));
      newQuestion();
    });
    rowPicker.appendChild(btn);
  }
}

function newQuestion() {
  let newA, newB;
  do {
    newB = selectedRows[Math.floor(Math.random() * selectedRows.length)]; // die Reihe
    newA = 1 + Math.floor(Math.random() * 10);                            // 1 bis 10
  } while (newA === a && newB === b);

  a = newA;
  b = newB;
  solved = false;
  taskText.textContent = `${a} · ${b} = ?`;
  sumLine.textContent = "";
  drawDots(false);
  answerInput.value = "";
  quizMessage.textContent = "";
  quizMessage.className = "message";
  flow.start(`${b}er-Reihe`);
}

function showHelp() {
  drawDots(true);
  sumLine.textContent = Array(a).fill(b).join(" + ");
}

function checkAnswer() {
  if (solved) return;
  const answer = parseInt(answerInput.value, 10);

  if (isNaN(answer)) {
    quizMessage.textContent = "Tipp zuerst eine Zahl 🙂";
    quizMessage.className = "message";
    return;
  }

  total++;
  if (answer === a * b) {
    right++;
    solved = true;
    quizMessage.textContent = "🎉 Super! Richtig!";
    quizMessage.className = "message right";
    flow.solve();
    taskText.textContent = `${a} · ${b} = ${a * b}`;
    drawDots(true);
    sumLine.textContent = additionLine();
  } else {
    const tip = answer < a * b ? "Es ist mehr." : "Es ist weniger.";
    quizMessage.textContent = "Nicht ganz. " + tip;
    quizMessage.className = "message wrong";
    const misses = flow.miss();
    if (misses >= 2) {
      // Punkte zeigen und in Schritten mitzählen: "4, 8, ..."
      showHelp();
      const steps = [];
      for (let i = 1; i < a; i++) steps.push(i * b);
      Fun.hint(quizMessage, a === 1
        ? `1 · ${b} ist einfach die ${b}.`
        : `Zähl immer ${b} dazu: ${steps.join(", ")}, … wie geht es weiter?`);
    }
  }

  document.getElementById("right").textContent = right;
  document.getElementById("total").textContent = total;
}

document.getElementById("checkBtn").addEventListener("click", checkAnswer);
document.getElementById("nextBtn").addEventListener("click", newQuestion);
document.getElementById("helpBtn").addEventListener("click", showHelp);
answerInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (solved) newQuestion();
  else checkAnswer();
});

createNumpad(document.getElementById("padQuiz"), answerInput, { maxLength: 3 });

// ---------- Tabs ----------
const tabTry = document.getElementById("tabTry");
const tabQuiz = document.getElementById("tabQuiz");
const modeTry = document.getElementById("modeTry");
const modeQuiz = document.getElementById("modeQuiz");

tabTry.addEventListener("click", () => {
  tabTry.classList.add("active");
  tabQuiz.classList.remove("active");
  modeTry.classList.remove("hidden");
  modeQuiz.classList.add("hidden");
  showTry();
});

tabQuiz.addEventListener("click", () => {
  tabQuiz.classList.add("active");
  tabTry.classList.remove("active");
  modeQuiz.classList.remove("hidden");
  modeTry.classList.add("hidden");
  newQuestion();
});

// ---------- Start ----------
buildRowPicker();
showTry();
