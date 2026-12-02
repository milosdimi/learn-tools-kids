// Meldet den Service Worker an (App installierbar + offline nutzbar).
// Funktioniert nur online über https (nicht beim Öffnen als Datei).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // Kein Problem: die Seite funktioniert auch ohne.
    });
  });
}
