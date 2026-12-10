// Hell/Dunkel: Setzt die gespeicherte Wahl, bevor die Seite gezeichnet wird (kein Flackern).
// Ohne gespeicherte Wahl entscheidet die Einstellung des Geräts (CSS prefers-color-scheme).
// Außerdem: Entscheidung, ob das Lade-Logo gezeigt wird (muss ebenfalls vor dem ersten Zeichnen passieren).
(function () {
  var html = document.documentElement;
  html.setAttribute('data-stand', STAND); // Stand von Design und Skripten (head.html)
  html.classList.remove('no-js');
  html.classList.add('js');
  try {
    var wahl = localStorage.getItem('fff-theme');
    if (wahl === 'light' || wahl === 'dark') html.setAttribute('data-theme', wahl);
  } catch (e) { /* Speicher gesperrt: dann eben ohne */ }

  // Lade-Logo (layouts/_partials/lade-logo.html, Ablauf in site.js): nur wenn der Browser laden muss
  // (erster Besuch oder neuer Stand), nie bei „Bewegung reduzieren“. Kommt ohne Speichern im Browser aus.
  // ?lade-logo in der Adresse zeigt es immer, ?lade-logo=5 simuliert 5 s Ladezeit (Knöpfe in der Design-Werkstatt).
  try {
    if (html.hasAttribute('data-lade-logo')) {
      var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
      var neu = !nav || nav.type === 'navigate';
      var vonUns = document.referrer.indexOf(location.origin + '/') === 0;
      var test = /[?&]lade-logo(&|=|$)/.test(location.search);
      // Schon mal hier gewesen? Dann kommt dieses Skript aus dem Browser-Cache (0 Bytes übers Netz).
      // Nichts wird gespeichert, wir lesen nur, ob der Browser die Datei gerade laden musste.
      var ich = document.currentScript && performance.getEntriesByName ? performance.getEntriesByName(document.currentScript.src)[0] : null;
      var imCache = ich && ich.encodedBodySize > 0 ? ich.transferSize === 0 : null; // null = Browser verrät es nicht
      var zeigen = imCache === null ? (neu && !vonUns) : !imCache;
      if (!ruhig && (test || zeigen)) {
        html.classList.add('lade-logo');
        // Stufe 1: Nur die Animation laden. Der Seiteninhalt bleibt so lange ausgeblendet (Klasse warte),
        // dadurch fordert der Browser Bilder und Schriften noch nicht an (alle Bilder sind loading="lazy").
        // Stufe 2, sobald die Animation da ist (spätestens nach 6 s): Inhalt einblenden, Rest lädt.
        var vor = document.querySelector('link[rel="preload"][as="image"]');
        if (vor) {
          html.classList.add('warte');
          var weiter = function () {
            if (!html.classList.contains('warte')) return;
            html.classList.remove('warte');
            document.dispatchEvent(new Event('lade-stufe2'));
          };
          var da = performance.getEntriesByName ? performance.getEntriesByName(vor.href)[0] : null;
          if (da && da.responseEnd > 0) weiter();
          vor.addEventListener('load', weiter);
          vor.addEventListener('error', weiter);
          setTimeout(weiter, 6000);
        }
      }
    }
  } catch (e) { /* dann eben ohne Lade-Logo */ }
})();
