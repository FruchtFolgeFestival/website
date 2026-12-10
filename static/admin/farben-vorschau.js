// Eigene Vorschau für „Design-Farben“ im CMS (rechte Spalte beim Bearbeiten).
// Zeigt Menü-Beispiele in Hell und Dunkel und prüft live dieselben Regeln wie der Build
// (layouts/_partials/farben/liste.html + pruefung.html): Kontrast mindestens 4,5:1 und
// „Menü: aktuelle Seite“ deutlich verschieden von „Menü: hervorgehoben“.
// Regeln hier und in liste.html synchron halten. Siehe docs/entscheidungen.md (ADR-20).
(function () {
  'use strict';
  if (!window.CMS || !window.h || !window.createClass) return;
  var h = window.h;

  var NAMEN = {
    hintergrund: 'Hintergrund', hintergrund_2: 'Hintergrund 2', karten: 'Karten und Kästen',
    text: 'Text und Linien', text_leise: 'Leiser Text', akzent: 'Akzent', text_auf_akzent: 'Text auf Akzent',
    zweitfarbe: 'Zweitfarbe', drittfarbe: 'Drittfarbe', kopf_fuss: 'Kopf und Fuß',
    text_auf_kopf_fuss: 'Text auf Kopf und Fuß', text_leise_auf_kopf_fuss: 'Leiser Text auf Kopf und Fuß',
    leuchtfarbe: 'Leuchtfarbe', text_auf_leuchtfarbe: 'Text auf Leuchtfarbe',
    menue_aktiv: 'Menü: aktuelle Seite', menue_hervor: 'Menü: hervorgehoben',
    text_auf_menue_hervor: 'Text auf Menü: hervorgehoben'
  };
  var PAARE = [
    ['text', 'hintergrund'], ['text', 'hintergrund_2'], ['text', 'karten'],
    ['text_leise', 'hintergrund'], ['text_leise', 'hintergrund_2'], ['text_leise', 'karten'],
    ['akzent', 'hintergrund'], ['akzent', 'hintergrund_2'], ['akzent', 'karten'],
    ['text_auf_akzent', 'akzent'],
    ['text_auf_kopf_fuss', 'kopf_fuss'], ['text_leise_auf_kopf_fuss', 'kopf_fuss'], ['leuchtfarbe', 'kopf_fuss'],
    ['text_auf_leuchtfarbe', 'leuchtfarbe'],
    ['menue_aktiv', 'kopf_fuss'], ['menue_hervor', 'kopf_fuss'], ['text_auf_menue_hervor', 'menue_hervor']
  ];
  var VERSCHIEDEN = [['menue_aktiv', 'menue_hervor']];
  var MINIMUM = 4.5, ABSTAND = 100;

  function gueltig(x) { return typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x); }
  function rgb(x) { return [1, 3, 5].map(function (i) { return parseInt(x.substr(i, 2), 16); }); }
  function hell(x) {
    var g = [0.2126, 0.7152, 0.0722];
    return rgb(x).reduce(function (s, c, i) {
      c /= 255; c = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); return s + c * g[i];
    }, 0);
  }
  function kontrast(a, b) { var x = hell(a), y = hell(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function abstand(a, b) { var x = rgb(a), y = rgb(b); return Math.sqrt(x.reduce(function (s, c, i) { return s + (c - y[i]) * (c - y[i]); }, 0)); }

  function wert(entry, pfad) {
    try {
      if (entry && entry.getIn) { var v = entry.getIn(['data'].concat(pfad)); return v && v.toJS ? v.toJS() : v; }
      var d = entry && entry.data; pfad.forEach(function (k) { d = d && d[k]; }); return d;
    } catch (e) { return undefined; }
  }

  function pruefen(titel, f) {
    var p = [];
    Object.keys(NAMEN).forEach(function (k) {
      if (!gueltig(f[k])) p.push(titel + ' → „' + NAMEN[k] + '“ fehlt oder ist keine Farbe im Format #rrggbb.');
    });
    PAARE.forEach(function (pa) {
      if (gueltig(f[pa[0]]) && gueltig(f[pa[1]])) {
        var k = kontrast(f[pa[0]], f[pa[1]]);
        if (k < MINIMUM) p.push(titel + ' → „' + NAMEN[pa[0]] + '“ auf „' + NAMEN[pa[1]] + '“ hat nur ' + k.toFixed(1).replace('.', ',') + ' : 1 Kontrast (mindestens 4,5 : 1).');
      }
    });
    VERSCHIEDEN.forEach(function (pa) {
      if (gueltig(f[pa[0]]) && gueltig(f[pa[1]]) && abstand(f[pa[0]].toLowerCase(), f[pa[1]].toLowerCase()) < ABSTAND)
        p.push(titel + ' → „' + NAMEN[pa[0]] + '“ und „' + NAMEN[pa[1]] + '“ sind gleich oder zu ähnlich. Bitte zwei deutlich verschiedene Farben wählen.');
    });
    return p;
  }

  var S = {
    box: { fontFamily: 'system-ui, sans-serif', fontSize: '14px', lineHeight: 1.45, color: '#222' },
    warn: { background: '#fde8e8', border: '2px solid #b3261e', borderRadius: '8px', padding: '12px 14px', margin: '0 0 18px' },
    ok: { background: '#e6f4ea', border: '2px solid #1e7a34', borderRadius: '8px', padding: '12px 14px', margin: '0 0 18px' },
    h: { fontSize: '15px', margin: '18px 0 8px' }
  };

  function menue(f, handy) {
    var bg = f.kopf_fuss, txt = f.text_auf_kopf_fuss;
    if (handy) {
      var zeile = function (name, farbe, notiz) {
        return h('div', { style: { display: 'flex', justifyContent: 'space-between', padding: '8px 4px', borderBottom: '1px solid rgba(255,255,255,.15)', color: farbe, fontWeight: 800, fontStyle: 'italic', fontSize: '20px' } },
          h('span', null, name), h('span', { style: { fontSize: '12px', fontStyle: 'normal', fontWeight: 400, color: f.text_leise_auf_kopf_fuss } }, notiz));
      };
      return h('div', { style: { background: bg, borderRadius: '16px 16px 0 0', borderTop: '3px solid ' + f.leuchtfarbe, padding: '8px 14px 10px', maxWidth: '320px' } },
        zeile('Shop ↗', f.menue_hervor, 'hervorgehoben'),
        zeile('Festival', f.menue_aktiv, 'aktuelle Seite'),
        zeile('News', txt, 'normal'));
    }
    var punkt = { fontWeight: 700, color: txt, padding: '4px 0', marginRight: '16px', borderBottom: '2px solid transparent' };
    return h('div', { style: { background: bg, padding: '14px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px 0' } },
      h('span', { style: Object.assign({}, punkt, { background: f.menue_hervor, color: f.text_auf_menue_hervor, padding: '4px 14px', borderRadius: '999px', borderBottom: 0 }) }, 'Shop ↗'),
      h('span', { style: Object.assign({}, punkt, { borderBottomColor: f.menue_aktiv }) }, 'Festival'),
      h('span', { style: punkt }, 'News'),
      h('span', { style: punkt }, 'Archiv'));
  }

  var Vorschau = window.createClass({
    render: function () {
      var entry = this.props.entry;
      var hellF = wert(entry, ['hell']) || {}, dunkelF = wert(entry, ['dunkel']) || {};
      var probleme = pruefen('Hell', hellF).concat(pruefen('Dunkel', dunkelF));
      var kopf = probleme.length
        ? h('div', { style: S.warn, role: 'alert' },
            h('strong', null, 'Achtung: so nicht veröffentlichbar'),
            h('ul', { style: { margin: '6px 0 0', paddingLeft: '20px' } }, probleme.map(function (p, i) { return h('li', { key: i }, p); })))
        : h('div', { style: S.ok }, h('strong', null, 'Alles in Ordnung: '), 'genug Kontrast, Menüfarben klar unterscheidbar.');
      var schema = function (titel, f) {
        return h('div', null,
          h('h3', { style: S.h }, titel + ' – Menü auf dem Desktop'), menue(f, false),
          h('h3', { style: S.h }, titel + ' – Menü auf dem Handy'), menue(f, true));
      };
      return h('div', { style: S.box }, kopf, schema('Hell', hellF), schema('Dunkel', dunkelF),
        h('p', { style: { color: '#555', marginTop: '18px' } }, 'Beispiel mit den Farben aus dem Formular. Die ganze Seite lässt sich in der Vorschau mit der Design-Werkstatt ausprobieren.'));
    }
  });
  window.CMS.registerPreviewTemplate('farben', Vorschau);
})();
