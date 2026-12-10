// Knopf „Veröffentlichen“ im CMS: Vorschau (dev) auf die echte Seite (main) bringen.
// Nutzt das Login des CMS (GitHub-Konto der Person, gespeichert von Sveltia unter „sveltia-cms.user“).
// Zeigt, wie viele Änderungen warten. Ein Klick schickt einen Auftrag an GitHub (repository_dispatch
// „veroeffentlichen“); die Action .github/workflows/veroeffentlichen.yml prüft, ob die Person Admin ist,
// baut die Seite probehalber wie die echte und führt dev in main zusammen. Cloudflare baut danach neu.
// Unabhängig von Sveltia gebaut (eigenes Element, kein Eingriff ins CMS), siehe docs/entscheidungen.md (ADR-19).
(function () {
  'use strict';
  var REPO = 'FruchtFolgeFestival/website';
  var API = 'https://api.github.com/repos/' + REPO;
  var VORSCHAU = 'https://dev-fruchtfolge.technik-7e1.workers.dev';
  var LIVE = 'https://fruchtfolge.live';
  var WORKFLOW = 'veroeffentlichen.yml';

  var stand = { konto: null, admin: false, wartend: null, aenderungen: [], fehler: '', auftrag: null };
  var box, knopf, dialog;

  function konto() {
    try {
      var u = JSON.parse(localStorage.getItem('sveltia-cms.user') || 'null');
      return u && u.backendName === 'github' && u.token ? u : null;
    } catch (e) { return null; }
  }

  function api(pfad, optionen) {
    optionen = optionen || {};
    return fetch(API + pfad, {
      method: optionen.method || 'GET',
      headers: { Authorization: 'token ' + stand.konto.token, Accept: 'application/vnd.github+json' },
      body: optionen.body ? JSON.stringify(optionen.body) : undefined,
      cache: 'no-store'
    }).then(function (antwort) {
      if (!antwort.ok) throw new Error('GitHub antwortet mit Fehler ' + antwort.status);
      return antwort.status === 204 ? null : antwort.json();
    });
  }

  function el(tag, klasse, text) {
    var e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  var PFEIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  var HAKEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function knopfZeichnen() {
    var n = stand.wartend;
    knopf.setAttribute('data-wartend', n > 0 ? 'true' : 'false');
    if (n === null) { knopf.innerHTML = PFEIL + '<span>Veröffentlichen</span>'; return; }
    if (n === 0) { knopf.innerHTML = HAKEN + '<span>Alles veröffentlicht</span>'; return; }
    knopf.innerHTML = PFEIL + '<span>Veröffentlichen</span><span class="fff-veroeff-zahl">' + n + '</span>';
    knopf.setAttribute('aria-label', 'Veröffentlichen, ' + n + (n === 1 ? ' Änderung wartet' : ' Änderungen warten'));
  }

  function laden() {
    stand.konto = konto();
    if (!stand.konto) { if (box) box.hidden = true; return Promise.resolve(); }
    aufbauen();
    box.hidden = false;
    return Promise.all([
      api(''),
      api('/compare/main...dev')
    ]).then(function (r) {
      var rechte = r[0].permissions || {};
      stand.admin = !!(rechte.admin || rechte.maintain);
      stand.aenderungen = (r[1].commits || []).filter(function (c) { return (c.parents || []).length < 2; }).reverse();
      stand.wartend = stand.aenderungen.length;
      stand.fehler = '';
    }).catch(function (e) { stand.fehler = e.message; }).then(function () {
      knopfZeichnen();
      if (dialog && dialog.open && !stand.auftrag) dialogZeichnen();
    });
  }

  function datum(iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  }

  function dialogZeichnen() {
    dialog.textContent = '';
    var inhalt = el('div', 'fff-veroeff-inhalt');
    var aktionen = el('div', 'fff-veroeff-aktionen');
    var zu = el('button', '', 'Schließen');
    zu.type = 'button';
    zu.addEventListener('click', function () { dialog.close(); });

    if (stand.auftrag) {
      var a = stand.auftrag;
      dialog.appendChild(el('h2', '', a.zustand === 'fertig' ? 'Veröffentlicht' : a.zustand === 'fehler' ? 'Nicht veröffentlicht' : 'Veröffentlichung läuft'));
      var p = el('p', a.zustand === 'fertig' ? 'fff-veroeff-ok' : a.zustand === 'fehler' ? 'fff-veroeff-fehler' : 'fff-veroeff-hinweis');
      p.textContent = a.zustand === 'fertig' ? 'Fertig. GitHub hat die Änderungen übernommen. Cloudflare baut jetzt die echte Seite neu, in 1–3 Minuten ist sie aktuell.'
        : a.zustand === 'fehler' ? 'Das hat nicht geklappt: ' + (a.text || 'Fehler beim Veröffentlichen.') + ' Die echte Seite ist unverändert.'
        : 'Auftrag ist bei GitHub. Die Seite wird geprüft und dann veröffentlicht (meist 2–4 Minuten). Du kannst dieses Fenster schließen.';
      inhalt.appendChild(p);
      if (a.url) { var l = el('a', '', 'Ablauf bei GitHub ansehen'); l.href = a.url; l.target = '_blank'; l.rel = 'noopener'; inhalt.appendChild(l); }
      if (a.zustand === 'fertig') {
        var live = el('p'); var ll = el('a', '', 'Echte Seite öffnen'); ll.href = LIVE; ll.target = '_blank'; ll.rel = 'noopener'; live.appendChild(ll); inhalt.appendChild(live);
        // Die Action hat dev nachgezogen: Das CMS kennt den alten Stand und würde beim nächsten Speichern einen Konflikt melden.
        inhalt.appendChild(el('p', 'fff-veroeff-hinweis', 'Bevor du weiter bearbeitest: CMS einmal neu laden.'));
      }
      dialog.appendChild(inhalt);
      aktionen.appendChild(zu);
      if (a.zustand === 'fertig') {
        var neu = el('button', 'fff-haupt', 'CMS neu laden');
        neu.type = 'button';
        neu.addEventListener('click', function () { location.reload(); });
        aktionen.appendChild(neu);
      }
      dialog.appendChild(aktionen);
      return;
    }

    if (stand.fehler) {
      dialog.appendChild(el('h2', '', 'Veröffentlichen'));
      inhalt.appendChild(el('p', 'fff-veroeff-fehler', 'Konnte den Stand nicht abrufen (' + stand.fehler + '). Bitte später noch einmal versuchen.'));
    } else if (stand.wartend === 0) {
      dialog.appendChild(el('h2', '', 'Alles veröffentlicht'));
      inhalt.appendChild(el('p', '', 'Die echte Seite zeigt denselben Stand wie die Vorschau. Es wartet nichts.'));
    } else {
      var n = stand.wartend;
      dialog.appendChild(el('h2', '', n === 1 ? '1 Änderung wartet auf Veröffentlichung' : n + ' Änderungen warten auf Veröffentlichung'));
      var liste = el('ul', 'fff-veroeff-liste');
      stand.aenderungen.slice(0, 30).forEach(function (c) {
        var li = el('li', '', (c.commit.message || '').split('\n')[0]);
        var wer = (c.author && c.author.login) || c.commit.author.name;
        li.appendChild(el('small', '', wer + ' · ' + datum(c.commit.author.date)));
        liste.appendChild(li);
      });
      inhalt.appendChild(liste);
      if (n > 30) inhalt.appendChild(el('p', '', '… und ' + (n - 30) + ' weitere.'));
      var vor = el('p');
      var vl = el('a', '', 'Erst die Vorschau ansehen');
      vl.href = VORSCHAU; vl.target = '_blank'; vl.rel = 'noopener';
      vor.appendChild(vl);
      inhalt.appendChild(vor);
      if (!stand.admin) {
        inhalt.appendChild(el('p', 'fff-veroeff-hinweis', 'Veröffentlichen dürfen nur Admins. Sag einem Admin Bescheid, dass deine Änderungen bereit sind.'));
      }
    }
    dialog.appendChild(inhalt);
    zu.textContent = stand.wartend > 0 && stand.admin ? 'Abbrechen' : 'Schließen';
    aktionen.appendChild(zu);
    if (stand.wartend > 0 && stand.admin && !stand.fehler) {
      var los = el('button', 'fff-haupt', 'Jetzt veröffentlichen');
      los.type = 'button';
      los.addEventListener('click', function () { los.disabled = true; los.textContent = 'Wird gesendet …'; veroeffentlichen(); });
      aktionen.appendChild(los);
    }
    dialog.appendChild(aktionen);
  }

  function veroeffentlichen() {
    var seit = Date.now() - 10000;
    stand.auftrag = { zustand: 'laeuft' };
    api('/dispatches', { method: 'POST', body: { event_type: 'veroeffentlichen' } }).then(function () {
      dialogZeichnen();
      beobachten(seit, 0);
    }).catch(function (e) {
      stand.auftrag = { zustand: 'fehler', text: e.message + '.' };
      dialogZeichnen();
    });
  }

  // Den gestarteten Ablauf bei GitHub verfolgen (alle 5 s, höchstens 10 min)
  function beobachten(seit, runde) {
    if (runde > 120) return;
    setTimeout(function () {
      api('/actions/workflows/' + WORKFLOW + '/runs?event=repository_dispatch&per_page=5').then(function (r) {
        var lauf = (r.workflow_runs || []).filter(function (w) { return new Date(w.created_at).getTime() >= seit; }).pop();
        if (!lauf) return beobachten(seit, runde + 1);
        stand.auftrag.url = lauf.html_url;
        if (lauf.status !== 'completed') { stand.auftrag.zustand = 'laeuft'; dialogZeichnen(); return beobachten(seit, runde + 1); }
        stand.auftrag.zustand = lauf.conclusion === 'success' ? 'fertig' : 'fehler';
        if (lauf.conclusion !== 'success') stand.auftrag.text = 'Zum Beispiel keine Admin-Rechte oder ein Fehler beim Probebau, Details im Ablauf.';
        if (dialog.open) dialogZeichnen();
        laden();
      }).catch(function () { beobachten(seit, runde + 1); });
    }, 5000);
  }

  function aufbauen() {
    if (box) return;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = './veroeffentlichen.css';
    document.head.appendChild(css);
    box = el('div', 'fff-veroeff');
    knopf = el('button', 'fff-veroeff-knopf');
    knopf.type = 'button';
    dialog = el('dialog', 'fff-veroeff-dialog');
    dialog.setAttribute('aria-label', 'Veröffentlichen');
    dialog.addEventListener('close', function () {
      if (stand.auftrag && stand.auftrag.zustand !== 'laeuft') stand.auftrag = null;
      knopf.focus();
    });
    knopf.addEventListener('click', function () {
      if (!stand.auftrag) laden();
      dialogZeichnen();
      dialog.showModal();
    });
    box.appendChild(knopf);
    document.body.appendChild(box);
    document.body.appendChild(dialog);
    knopfZeichnen();
  }

  // Anmelden/Abmelden im CMS erkennen, Stand regelmäßig auffrischen
  var zuletzt = null;
  setInterval(function () {
    var k = konto();
    var schluessel = k ? k.login : null;
    if (schluessel !== zuletzt) { zuletzt = schluessel; laden(); }
  }, 2000);
  setInterval(function () { if (stand.konto && !document.hidden) laden(); }, 60000);
  window.addEventListener('focus', function () { if (stand.konto) laden(); });
})();
