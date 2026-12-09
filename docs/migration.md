# Migration von der alten WordPress-Seite

Die alte Seite <https://fruchtfolge.live/> lief mit WordPress/Elementor bei Bluehost. Am **20.11.2026** wurden die Inhalte über die WordPress-REST-API abgerufen und in die neue Struktur übertragen. Die Originaldaten liegen unter [`archiv-alt/`](../archiv-alt/) (wird nicht ausgeliefert).

## Was übernommen wurde

| Alte Seite | Neu | Wie |
|---|---|---|
| Startseite: Festival-Infos, Line-up (9 Acts mit Bild), Timetable (16 Acts + 3 Programmpunkte), Tickets, Presse-Links, Unterstützer-Logos | `content/festivals/2026.md` (Jahrgang 2026, Status „vorbei“), `data/presse.yaml` | Line-up und Timetable zu **einer** Liste zusammengeführt; Bilder in `assets/images/uploads/2026/` |
| Startseite: Aftermovie (Abschnitt „Aftermovie 2025“) | `content/festivals/2025.md` (Feld `aftermovie`) | YouTube-Link statt Einbettung |
| Startseite: Anfahrt (eingebettete Google-Karte mit `about:blank`-Link) | `data/festival.yaml` → `anfahrt` (Link zum Kartendienst) | kaputter Link korrigiert, keine Einbettung |
| Startseite selbst | Ganzseiten-Screenshots Desktop + Mobil auf `/festivals/2026/` | „So sah unsere Webseite 2026 aus“ |
| `/about/` | `/ueber-uns/` (`content/ueber-uns.md`) | Text unverändert, nur Formatierung (kaputte Fett-/Kursiv-Markierungen repariert, „isT BUNT!“ → „ist bunt!“) |
| `/abc/` (45 Einträge) | `/festival-abc/` (`content/festival-abc.md` + `data/abc.yaml`) | jeder Eintrag einzeln; „A wie …“ wird automatisch erzeugt |
| `/sponsoring/` (4 Pakete + „Anpassbar“ + PDF) | `/sponsoring/` (`content/sponsoring.md` + `data/sponsoring.yaml`), PDF unter `/dokumente/sponsoring-fruchtfolgefestival-2026.pdf` | Texte unverändert |
| `/contact/` | `/kontakt/` (`content/kontakt.md` + Kontaktdaten aus `data/festival.yaml`) | Tippfehler „ein par Zeilen“ → „ein paar Zeilen“ |
| `/impressum/` | `/impressum/` | Inhalt unverändert, nur Formatierung |
| `/terms-and-conditions/` (AGB, Stand Dez. 2025) | `/agb/` | Inhalt unverändert, nur Formatierung (auch Tippfehler wie „gesetlich“ bewusst nicht korrigiert) |
| `/elementor-seite-5802/` (Satzung) | `/satzung/` | Inhalt unverändert, nur Formatierung |
| Mediathek: 9 Fotos der Geburtstagsfeier 2025 (waren nicht auf den Seiten sichtbar) | Galerie 2025 (`content/festivals/2025.md`) | nach Rücksprache übernommen; Credits `[BITTE ERGÄNZEN]` |
| Logo (Klee mit „FFF“) | `assets/images/marke/logo.png`, Favicons in `static/` | |
| Menüpunkte englisch (Contact, Terms & Conditions …) | deutsche Menüs in `hugo.toml` | |
| Länderkürzel uneinheitlich (Wuolja „SP“, Skraeckoedlan „SW“) | ISO-Codes: Wuolja **ES**, Skraeckoedlan **SE**, Mad Mother **DE + AT** | |
| Facebook-Link zeigte nur auf facebook.com | `https://www.facebook.com/share/1EEioCVDHU/` | |
| Bluehost-`mailto:`-Link | normale `mailto:`-Links auf info@fruchtfolge.live | |
| Tracking-Parameter in Spotify-/YouTube-Links (`?si=…`) | entfernt | |

## Was bewusst nicht übernommen wurde

| Alte Seite | Grund |
|---|---|
| `/blog/`, `/faq/`, `/speakers/`, 7 Beiträge („hello-world“, „10-tips-for-higher-productivity“ …) | Demo-Inhalte des Themes (Lorem ipsum) |
| `/datenschutz-tools/` | kaputte Complianz-Seite; kein Cookie-Banner mehr nötig |
| `/datenschutzerklaerung/` | unfertige englische Vorlage mit TODOs. **Ersetzt durch einen deutschen Entwurf** (`content/datenschutz.md`, `entwurf: true`) |
| Newsletter-Bereich in der Fußzeile | Es gibt kein Newsletter-Tool und kein Formular mehr. Bei Bedarf neu planen (siehe [datenschutz-checkliste.md](datenschutz-checkliste.md)). |
| Eingebettetes YouTube-Video, eingebettete Google-Karte | Datenschutz (keine externen Ressourcen); jetzt Links |
| Theme-Bilder (`h1-img-…`, `bckg-img-…`, Platzhalter) | gehörten zum Theme, nicht zum Festival |
| Bandfotos `Einseinseins_…`, `Swedenrock_…`, `AKaRinde_print_…`, `meta_ey…` aus der Mediathek | waren auf keiner Seite sichtbar; Herkunft/Rechte unklar |

## Weiterleitungen (301)

Stehen in [`static/_redirects`](../static/_redirects), jeweils mit und ohne Schrägstrich am Ende.

| Alt | Neu |
|---|---|
| `/about/` | `/ueber-uns/` |
| `/abc/` | `/festival-abc/` |
| `/contact/` | `/kontakt/` |
| `/terms-and-conditions/` | `/agb/` |
| `/elementor-seite-5802/` | `/satzung/` |
| `/datenschutzerklaerung/` | `/datenschutz/` |
| `/datenschutz-tools/` | `/datenschutz/` |
| `/festivals/` | `/archiv/` |
| `/feed/` | `/news/index.xml` |
| `/wp-content/uploads/2026/06/Uebersicht-Sponsoringangebot-Fruchtfolgefestival-2026.pdf` | `/dokumente/sponsoring-fruchtfolgefestival-2026.pdf` |
| `/blog/`, `/faq/`, `/speakers/`, `/hello-world/`, Demo-Beiträge | `/` |
| `/wp-admin/…`, `/wp-login.php` | `/admin/` |

Unveränderte Adressen: `/`, `/sponsoring/`, `/impressum/`.

## Offene Inhalts-Punkte

Alle Platzhalter sind im Text mit **`[BITTE ERGÄNZEN: …]`** oder **`[BITTE PRÜFEN: …]`** markiert. Suche im Repo: `grep -rn "BITTE" content data`.

**Für die Redaktion** gibt es dieselben Punkte als Schritt-für-Schritt-Liste mit den genauen Stellen im CMS: [cms-aufgaben.md](cms-aufgaben.md).

**Muss vor dem Go-live erledigt sein:**

- [x] ~~**Datenschutzerklärung** (`content/datenschutz.md`): Platzhalter füllen, vom Vorstand freigeben, dann `entwurf: false`. Vorher geht die Produktion absichtlich nicht live.~~ (freigegeben am 03.12.2026 von Johannes, 1. Vorstand)
  - [x] ~~Platzhalter füllen~~ (03.12.2026, mit Johannes): Datenschutzbeauftragte:r gestrichen (keine Pflicht, weit unter 20 Personen), Cloudflare (DPA über Nutzungsbedingungen, Data Privacy Framework + Standardvertragsklauseln), Google Workspace, Aufbewahrungsfristen für Mails, eigener Abschnitt Eventfrog, Festival-App, Redaktionsbereich, Fotos, Anschrift BayLDA.
  - [x] ~~**Google Workspace:** In der Admin-Konsole bestätigen, dass der „Zusatz zur Verarbeitung von Cloud-Daten“ akzeptiert ist (☰ → *Konto* → *Kontoeinstellungen* → *Rechtliches und Compliance*, nur Super-Admin). Sonst stimmt Abschnitt 5 nicht.~~ (bestätigt 03.12.2026: Zusatz wurde im Mai 2026 vom Super-Admin akzeptiert)
  - [x] ~~Vorstand liest den Text, setzt „Stand“ auf das Freigabedatum und schaltet `entwurf` aus.~~ (03.12.2026)

**Sollte bald erledigt werden:**

- [x] ~~**Mitmachen** (`content/mitmachen.md`): Aufgaben für Helfer:innen, was Helfer:innen bekommen, Mitgliedsbeitrag/Aufnahmeantrag, Kurztext für die Startseite.~~ (03.12.2026: Text nach Johannes' Stichpunkten, Mitgliedsantrag als PDF unter `/dokumente/mitgliedsantrag-fruchtfolgefestival.pdf`, neue Seite `/beitragsordnung/` in der Fußzeile und im CMS unter Rechtliches; Telefonnummer 0156 79824683 im Impressum)
- [x] ~~**Galerie** (`content/galerie.md`): Hinweis, an wen man sich wendet, wenn man auf einem Foto nicht zu sehen sein möchte.~~ (03.12.2026: Mail an info@fruchtfolge.live)
- [x] ~~**Jahrgang 2025** (`content/festivals/2025.md`): Datum der Geburtstagsfeier, wer gespielt hat, Fotograf:in der 9 Fotos (Credits).~~ (03.12.2026: 5./6.9.2025, Line-up und Timetable vom Plakat, alle Fotos Steve Drogemüller)
- [x] ~~**Bildnachweise 2026**: Pressefotos ohne gesicherten Credit (AKaRinde, Heckspoiler u. a.).~~ (03.12.2026: alle Line-up-Fotos 2026 durch eigene Festivalfotos von Steve Drogemüller bzw. Alex Meine ersetzt, Credits damit geklärt)
- [x] ~~**Presse** (`data/presse.yaml`): Titel und Erscheinungsdaten fehlen.~~ (03.12.2026: Originaltitel und Daten von Johannes, alle drei Artikel von 2026)
- [x] ~~**Unterstützer 2026**: Links fehlen, „VPBy“ ausschreiben.~~ (03.12.2026: alle vier verlinkt, „VPBy – Verband für Popkultur in Bayern e.V.“)
- [x] ~~**7 Acts ohne Foto**: Fotos fehlen.~~ (03.12.2026: Bandfotos aus den Festivalfotos von Steve Drogemüller bzw. Alex Meine, Fromage vom Arsch). Links und Kurzbeschreibungen fehlen weiterhin.
- [x] ~~**Mad Mother → Stonesquared**~~ (03.12.2026): Mad Mother haben krankheitsbedingt abgesagt, Stonesquared sind eingesprungen (Line-up, Timetable, ABC). Genre, Herkunft und Links von Stonesquared: [BITTE ERGÄNZEN].
- [x] ~~**Galerie 2026**~~ (03.12.2026): 145 kuratierte Fotos von Steve Drogemüller und Alex Meine, unterteilt nach Festival und Bands (Drohnenfotos am 04.12.2026 auf Wunsch entfernt) (neues Feld `gruppe`). Kontaktabzug für den Vorstand zum Durchsehen.
- [x] ~~**Galerie 2026 nachziehen** (Fotos über 10 MB).~~ (03.12.2026, Johannes: Galerie ist so fertig)
- [x] ~~**Powasser & Moskau78:** Fotos mit U18-Band okay?~~ (03.12.2026, Johannes: Freigabe über die unterschriebenen Bandverträge)
- [x] ~~**Timetable 2026 prüfen** (Fromage vom Arsch, Träsh).~~ (03.12.2026, Johannes: Timetable ist korrekt, die Kamerauhr ging falsch)
- [ ] **Festival-ABC vor 2027 aktualisieren** (frühestens, wenn Kostenkalkulation und Genehmigung 2027 stehen, also in einigen Monaten): Einige Einträge beziehen sich auf 2026: *Line-up*, *Tickets* (Preise, Vorverkaufsende 27.08.2026), *Anreise mit dem Auto* (Baustelle B471), *Anreise mit Bus & Bahn* (S4-Sperrung), *Einlass & Einlasszeiten*, *Awareness* („dieses Jahr“), *Was kostet ein Bier?*
- [x] ~~**„Fromage from Arsch“ oder „Fromage vom Arsch“?** Timetable und ABC der alten Seite widersprechen sich. Übernommen wurde „from“ (Timetable).~~ (laut Johannes am 17.11.2026: „Fromage vom Arsch“, im Line-up 2026 korrigiert)
- [x] ~~**Widerspruch AGB ↔ ABC** (Kartenzahlung).~~ (03.12.2026: auf ausdrücklichen Auftrag von Johannes, 1. Vorstand, AGB § 9 auf „bar oder mit Karte“ geändert. Festival-ABC bleibt deaktiviert, bis 2027 durchgeplant ist.)
- [x] ~~**Über uns ↔ 2025.**~~ (03.12.2026, Johannes: Auf der Webseite gilt 2025 als erstes Festival, Text bleibt so)
- [x] ~~**Lizenz Lade-Logo (SVGator).**~~ (09.12.2026: Starter-Tarif war bezahlt, Rechnung vom 05.03.2026. Wasserzeichen samt Sperre aus `assets/images/marke/logo-animiert.svg` entfernt, Animation pixelgleich geprüft. `lade_logo` bleibt `false`, bis der Vorstand es wieder einschaltet, siehe [cms-aufgaben.md, Abschnitt D](cms-aufgaben.md#d-zur-klärung-mit-dem-vorstand).)
- [x] ~~**AGB § 7 „unwiderruflich“.**~~ (03.12.2026, Auftrag Johannes: Absatz „Recht am eigenen Bild“ neu, mit Widerspruch per Mail und Verweis auf die Datenschutzerklärung)
- [ ] **Festival-App, Datenschutz (Update 2027):** Die App unter app.fruchtfolge.live verweist auf die Datenschutzerklärung der Webseite, die beschreibt die App aber nicht. Mit dem nächsten App-Update entweder eine eigene Datenschutzerklärung in der App oder einen eigenen Abschnitt hier ergänzen (welche Daten die App verarbeitet, z. B. Konten, Bestellungen).
- [x] ~~**Blind-Bird-Tickets 2027 auf der Webseite**~~ (09.12.2026: Menüpunkt „Tickets“, Knopf und Ticket-Kasten auf der Startseite, Seite /tickets/; Link zum SumUp-Shop, 40 €, Hardticket. Shop bewusst nicht eingebettet, nur verlinkt.)
- [ ] **Jahrgang 2027**: Line-up, Tickets, Titelbild, Untertitel. Die Startseite zeigt bis dahin den Termin (3./4.9.2027) und den Rückblick auf 2026.
- [x] ~~**Startbereich der Startseite**: Hintergrundfoto der Geburtstagsfeier 2025 austauschen.~~ (03.12.2026: feierndes Publikum bei Nacht 2026, Foto Alex Meine; im CMS unter *Einstellungen → Startbereich* jederzeit änderbar)

## Abschaltplan für Bluehost

Erst **2–4 Wochen nach dem Go-live** und wenn alles stabil läuft:

1. **WordPress-Export** sichern: WordPress-Admin → *Werkzeuge* → *Daten exportieren* → *Alle Inhalte* → XML-Datei herunterladen.
2. **Mediathek sichern:** Ordner `wp-content/uploads` per Bluehost-Dateimanager oder FTP als ZIP herunterladen.
3. Optional: **Datenbank-Backup** über das Bluehost-Control-Panel (phpMyAdmin → Export) und ein vollständiges Bluehost-Backup.
4. Alles in der Vereinsablage speichern (nicht in dieses öffentliche Repository, weil Exporte Nutzerdaten enthalten können).
5. Prüfen, dass bei Bluehost **keine E-Mail-Postfächer** oder andere Dienste mehr genutzt werden (Mail läuft über Google Workspace).
6. **Bluehost kündigen.** Domain bleibt bei IONOS, DNS bei Cloudflare. Davon ist nichts betroffen.
7. In der **Google Search Console** die Sitemap `https://fruchtfolge.live/sitemap.xml` einreichen und nach einigen Wochen die 404-Fehler prüfen. Fehlende Weiterleitungen in `static/_redirects` ergänzen.
