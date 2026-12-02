// Zahlenfeld zum Tippen – damit auf Handy/iPad keine Tastatur aufgeht
// und das Bild (Thermometer, Uhr ...) nicht verdeckt wird.
//
// container: wohin das Zahlenfeld kommt
// input:     welches Eingabefeld befüllt wird
// options:   { minus: true/false, maxLength: 3, onChange: function }
function createNumpad(container, input, options = {}) {
  const maxLength = options.maxLength || 3;
  const keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", options.minus ? "±" : "", "0", "⌫"];

  const pad = document.createElement("div");
  pad.className = "numpad";

  keys.forEach((key) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "num";
    btn.textContent = key;
    if (key === "") btn.classList.add("invisible");
    if (key === "±" || key === "⌫") btn.classList.add("num-special");
    btn.addEventListener("click", () => press(key));
    pad.appendChild(btn);
  });

  container.appendChild(pad);

  function press(key) {
    let value = input.value.trim();

    if (key === "⌫") {
      value = value.slice(0, -1);
    } else if (key === "±") {
      value = value.startsWith("-") ? value.slice(1) : "-" + value;
    } else {
      const minus = value.startsWith("-") ? "-" : "";
      const digits = value.replace("-", "");
      if (digits.length >= maxLength || digits === "0") {
        value = minus + key;          // Zahl ist voll: neu anfangen
      } else {
        value = minus + digits + key;
      }
    }

    input.value = value;
    if (options.onChange) options.onChange(value);
  }
}
