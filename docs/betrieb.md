# Betrieb der Webseite (für Admins)

Diese Seite beschreibt, **wie die Webseite läuft**, **wo was eingestellt ist** und **was bei Störungen zu tun ist**. Die einmalige Ersteinrichtung steht in [einrichtung.md](einrichtung.md).

> **Keine Geheimnisse in dieses Repository!** Passwörter, Tokens und Client-Secrets gehören in den Passwort-Manager des Vereins bzw. in die Secret-Felder bei Cloudflare. Hier steht nur, **wo** etwas liegt und **wer** Zugriff hat.

---

## Konten und Dienste

| Dienst | Zweck | Konto / Inhaber | Wer hat Zugriff | Wo liegt das Login | Kosten |
|---|---|---|---|---|---|
| **GitHub-Organisation** `FruchtFolgeFestival` | Repository `website`, Versionsgeschichte, Login fürs CMS | Organisation des Vereins | Owner: 2 Admins (Team `admins`); Team `redaktion` mit Schreibrecht | jede Person mit eigenem GitHub-Konto (2FA Pflicht) | 0 € (GitHub Free, öffentliches Repo) |
| **Cloudflare-Konto** | Hosting (Worker `fruchtfolge`), Workers Builds, DNS von `fruchtfolge.live`, Login-Worker | Vereins-E-Mail [BITTE ERGÄNZEN: z. B. technik@fruchtfolge.live] | 2 Admins als Mitglieder (Super Administrator) | Passwort-Manager des Vereins [BITTE ERGÄNZEN: welcher?] | 0 € (Workers Free: 100.000 Anfragen/Tag, 3.000 Build-Minuten/Monat) |
| **Worker `sveltia-cms-auth`** | Anmeldung im CMS über GitHub | im Cloudflare-Konto des Vereins | wie Cloudflare | Secrets nur im Cloudflare-Dashboard | 0 € |
| **GitHub App „Sveltia CMS Auth for Fruchtfolge“** | erlaubt dem CMS, im Namen der angemeldeten Person ins Repo zu schreiben | gehört der Organisation `FruchtFolgeFestival` | Owner der Organisation | Client-ID/Secret: Cloudflare-Secrets des Login-Workers; Kopie im Passwort-Manager | 0 € |
| **IONOS** | Registrar der Domain `fruchtfolge.live` (die Domain bleibt dort, nur die Nameserver zeigen auf Cloudflare) | [BITTE ERGÄNZEN: Kundennummer/Inhaber] | [BITTE ERGÄNZEN] | Passwort-Manager | [BITTE ERGÄNZEN: Domainkosten pro Jahr] |
| **Google Workspace** | E-Mail `@fruchtfolge.live` (info@, technik@ …) | [BITTE ERGÄNZEN] | [BITTE ERGÄNZEN] | Passwort-Manager | [BITTE ERGÄNZEN: z. B. Google for Nonprofits] |
| **Netlify** | Festival-App unter `app.fruchtfolge.live` (eigenes Projekt, nicht Teil dieses Repos) | [BITTE ERGÄNZEN] | [BITTE ERGÄNZEN] | Passwort-Manager | [BITTE ERGÄNZEN] |
| **Eventfrog** | Ticketverkauf | [BITTE ERGÄNZEN] | [BITTE ERGÄNZEN] | Passwort-Manager | Gebühren pro Ticket |
| **Bluehost** (alt) | alte WordPress-Seite. Nach 2–4 Wochen stabilem Betrieb kündigen (siehe [migration.md](migration.md#abschaltplan-für-bluehost)) | [BITTE ERGÄNZEN] | [BITTE ERGÄNZEN] | Passwort-Manager | [BITTE ERGÄNZEN] |

## Adressen

| | Adresse |
|---|---|
| Produktion | <https://fruchtfolge.live> (live seit 09.12.2026; vorher <https://fruchtfolge.technik-7e1.workers.dev>) |
| Vorschau (Branch `dev`) | <https://dev-fruchtfolge.technik-7e1.workers.dev> |
| Vorschau anderer Branches | `https://<branch-name>-fruchtfolge.technik-7e1.workers.dev` |
| CMS | `/admin` auf allen drei Adressen (speichert immer auf `dev`) |
| Login-Worker | <https://sveltia-cms-auth.technik-7e1.workers.dev> |
| Repository | <https://github.com/FruchtFolgeFestival/website> |
| Veröffentlichen | Knopf „Veröffentlichen“ im CMS; von Hand: <https://github.com/FruchtFolgeFestival/website/compare/main...dev?expand=1> |
| Abläufe „Veröffentlichen“ | <https://github.com/FruchtFolgeFestival/website/actions/workflows/veroeffentlichen.yml> |

---

## Workers-Builds-Einstellungen (Cloudflare)

**Wo:** Cloudflare-Dashboard → **Workers & Pages** → **fruchtfolge** → **Settings** → rechte Leiste **Builds**.
Der Bereich hat **zwei Reiter: „Production“ und „Previews Base“**. Einstellungen und Variablen gelten jeweils nur für den gewählten Reiter.

| Feld | Reiter | Wert |
|---|---|---|
| Git repository | beide | `FruchtFolgeFestival/website` |
| Production branch (Branch control) | Production | `main` |
| Build command | beide | `./build.sh` |
| Deploy command | Production | `npx wrangler deploy` |
| Preview command | Previews Base | `npx wrangler preview` |
| Root directory | beide | `/` |
| Builds for Preview branches | Previews Base | **an** (und „Preview URLs“ aktiviert) |
| Build watch paths | beide | Include `*`, Exclude leer (Standard) |

**Build-Variablen** (jeweils unter *Variables and secrets* im Reiter; **nicht** unter „Runtime variables and secrets“):

| Name | Reiter | Wert | Bemerkung |
|---|---|---|---|
| `HUGO_VERSION` | **Production und Previews Base** | `0.170.1` | muss genau dem Inhalt von `.hugo-version` entsprechen, sonst bricht `build.sh` mit klarer Meldung ab |
| `SITE_URL` | Production | bis zum DNS-Umzug: `https://fruchtfolge.technik-7e1.workers.dev/`, danach `https://fruchtfolge.live/` | Standard in `build.sh` ist `https://fruchtfolge.live/` |

Node.js: Das Build-Image liest `.node-version` (24). Eine Variable `NODE_VERSION` ist nicht nötig.

**Hinweis zu Vorschau-Builds:** Cloudflare kann Vorschau-Builds nicht auf einzelne Branches beschränken. **Jeder Branch außer `main` bekommt eine eigene Vorschau** (z. B. `claude-…-fruchtfolge.technik-7e1.workers.dev`). Alle Vorschauen sind `noindex`. Alte Vorschauen räumt Cloudflare automatisch auf (Free: max. 100 Vorschauen pro Worker), oder manuell: `npx wrangler preview delete --name <name>`.

## Was `build.sh` macht

1. Prüft, dass die installierte Hugo-Version zu `.hugo-version` passt.
2. Ermittelt den Branch (`WORKERS_CI_BRANCH` von Cloudflare, lokal `git` oder `BUILD_BRANCH=…`).
3. **`main`** → `HUGO_ENVIRONMENT=production`, `baseURL` = `SITE_URL`.
4. **Alle anderen** → `HUGO_ENVIRONMENT=preview`, `baseURL "/"`, Entwürfe sichtbar, Vorschau-Banner, Design-Werkstatt, `<meta name="robots" content="noindex">` und zusätzlich `X-Robots-Tag: noindex` in `public/_headers`.
5. Baut mit `hugo --gc --minify --panicOnWarning`: **Jede Hugo-Warnung bricht den Build ab** (z. B. veraltete Template-Syntax nach einem Hugo-Update).

**Sonderregel Datenschutzerklärung:** Solange in `content/datenschutz.md` `entwurf: true` steht, **bricht der Produktions-Build ab**. In der Vorschau gibt es nur eine Warnung im Log und einen Hinweis auf der Seite. So kann die Seite nicht versehentlich mit einer ungeprüften Datenschutzerklärung live gehen. **Zum Freischalten:** Vorstand prüft den Text und ersetzt alle `[BITTE …]`-Stellen; dann im CMS unter *Rechtliches → Datenschutz* den Schalter **„Entwurf“ ausschalten**; speichern, veröffentlichen.

## DNS-Einträge (Cloudflare, Zone `fruchtfolge.live`)

Nach dem Umzug verwaltet Cloudflare das DNS. Diese Einträge **müssen existieren** (Werte stammen aus der alten IONOS-Konfiguration; vor dem Umzug sichern, siehe [einrichtung.md](einrichtung.md#7-dns-umzug-von-ionos-zu-cloudflare)):

| Typ | Name | Inhalt | Proxy | Zweck |
|---|---|---|---|---|
| Custom Domain (am Worker) | `fruchtfolge.live` | Worker `fruchtfolge` | (automatisch) | Webseite |
| `CNAME` oder `AAAA` + Redirect Rule | `www` | → `fruchtfolge.live` (301) | an (orange) | www leitet auf die Hauptdomain um |
| `MX` | `@` | Google-Workspace-Mailserver [BITTE ERGÄNZEN: Werte aus IONOS-Export, z. B. `smtp.google.com` Priorität 1] | nur DNS | E-Mail-Empfang |
| `TXT` | `@` | SPF, z. B. `v=spf1 include:_spf.google.com ~all` [BITTE ERGÄNZEN: exakter Wert aus IONOS-Export] | nur DNS | E-Mail-Versand erlaubt |
| `TXT` | `google._domainkey` | DKIM-Schlüssel von Google [BITTE ERGÄNZEN] | nur DNS | E-Mail-Signatur |
| `TXT` | `_dmarc` | DMARC-Richtlinie [BITTE ERGÄNZEN] | nur DNS | E-Mail-Schutz |
| `TXT` | `@` | `google-site-verification=…` u. a. [BITTE ERGÄNZEN] | nur DNS | Nachweise für Google & Co. |
| `CNAME` | `app` | Netlify-Adresse der App [BITTE ERGÄNZEN: z. B. `<projekt>.netlify.app`] | **nur DNS (graue Wolke)** | Festival-App bei Netlify |

**Wichtig:** `app` muss **„nur DNS“** (graue Wolke) bleiben, sonst funktionieren Netlifys Zertifikate nicht.

## Branch-Regeln

| Branch | Zweck | Regeln |
|---|---|---|
| `main` | Produktion | Ruleset „main schützen“: **kein Force-Push, nicht löschbar**. Keine Pull-Request-Pflicht, damit der Knopf „Veröffentlichen“ (ADR-19) zusammenführen kann; wer veröffentlichen darf (nur `admin`/`maintain`), prüft die Action. Von Hand: Pull Request mit **Merge-Commit** (kein Squash/Rebase). |
| `dev` | Vorschau, Ziel des CMS | Redaktion darf schreiben; kein Force-Push, nicht löschbar |
| andere | Experimente, KI-Agents | eigene Vorschau, werden per PR nach `dev` gebracht |

**Normaler Weg:** CMS/Feature-Branch → `dev` → Knopf **„Veröffentlichen“** im CMS (oder von Hand Pull Request `dev → main`), immer als Merge-Commit.

**Knopf „Veröffentlichen“ im CMS** (ADR-19):
- Dateien: `static/admin/veroeffentlichen.js` + `.css` (eigener Knopf, kein Eingriff in Sveltia), `.github/workflows/veroeffentlichen.yml`.
- Der Knopf nutzt das GitHub-Login des CMS, zeigt die wartenden Änderungen (`compare/main...dev`) und schickt einen Auftrag (`repository_dispatch`, Typ `veroeffentlichen`).
- Die Action läuft immer mit der Fassung von `main` (Standard-Branch). Änderungen an ihr wirken also erst nach dem Veröffentlichen.
- Ablauf der Action: Rolle prüfen (nur `admin`/`maintain`) → `BUILD_BRANCH=main ./build.sh` + Prüfung auf externe Ressourcen → genau diesen Stand von `dev` per GitHub-API (`merges`) mit Merge-Commit „Veröffentlicht von … über das CMS“ in `main` zusammenführen → `dev` per Fast-Forward auf denselben Stand wie `main` nachziehen (nur wenn auf `dev` inzwischen nichts Neues liegt; sonst nur eine Warnung im Lauf, das Neue geht mit der nächsten Veröffentlichung mit) → Cloudflare baut `main` (und `dev`).
- Nach dem Veröffentlichen bittet das Fenster, das CMS neu zu laden: `dev` hat sich bewegt, und Sveltia lehnt Speichern auf einen veralteten Stand ab („branch moved“).
- Läuft etwas schief: GitHub → **Actions → Veröffentlichen** → letzter Lauf, dort steht der Grund. Die echte Seite bleibt dann unverändert.
- **Schutz von `main`:** nur „Restrict deletions“ und „Block force pushes“ (Dez. 2026 so entschieden). Kommt später „Require a pull request before merging“ dazu, darf die Action nicht mehr zusammenführen. Dann braucht sie eine Ausnahme (Bypass), oder der Knopf geht nicht mehr.

**Hotfix** (wenn auf `main` sofort etwas repariert werden muss, `dev` aber unfertige Änderungen enthält):

1. Branch `hotfix/kurze-beschreibung` von `main` erstellen, Fehler beheben.
2. Pull Request `hotfix/… → main`, mergen (Merge-Commit).
3. **Sofort danach `main` zurück nach `dev` mergen**, damit `dev` den Fix auch hat: Pull Request `main → dev` (<https://github.com/FruchtFolgeFestival/website/compare/dev...main?expand=1>) und mergen.

**Einen alten Stand zurückholen:** In GitHub die Datei öffnen → **History** → passenden Commit → **„…“ → View file** und Inhalt übernehmen, oder einen ganzen Commit mit **Revert** (im Pull Request bzw. per `git revert <commit>` auf einem Branch) rückgängig machen. Immer über `dev` und Pull Request.

## Neue Redakteur:innen hinzufügen und entfernen

**Hinzufügen:**

1. Person legt ein GitHub-Konto an und schaltet 2FA ein (Anleitung: [redaktion.md](redaktion.md#1-einmalig-github-konto-anlegen-und-einladung-annehmen)).
2. GitHub → Organisation `FruchtFolgeFestival` → **People** → **Invite member** → Benutzername → Rolle **Member** → Team **redaktion** auswählen.
3. Person nimmt die Einladung an und meldet sich unter `/admin` an. Mehr ist nicht nötig: Die GitHub App ist für das ganze Repo installiert, jede Person mit Schreibrecht kann sich anmelden.

**Entfernen:**

1. GitHub → Organisation → **People** → Person → **Remove from organization**.
2. Optional: Person widerruft unter *Settings → Applications → Authorized GitHub Apps* die Berechtigung. Ohne Schreibrecht im Repo kann das CMS ohnehin nicht mehr speichern.

**Neue Admins:** wie oben, aber Team **admins** und Rolle **Owner** in der Organisation; zusätzlich im Cloudflare-Konto als Mitglied einladen und Zugang zum Passwort-Manager geben.

---

## Aktualisieren (immer erst auf `dev` testen!)

Grundregel: Versionen ändern sich nur an den dokumentierten Stellen. Jede Aktualisierung kommt über einen Branch → `dev` (Vorschau prüfen) → Pull Request nach `main`.

### Hugo aktualisieren

1. Neue Version nachsehen: <https://github.com/gohugoio/hugo/releases> (Release Notes auf **Breaking Changes** und **Deprecations** lesen).
2. Branch `update/hugo-X.Y.Z` erstellen und `.hugo-version` auf die neue Version setzen.
3. Lokal mit der neuen Hugo-Version `./build.sh` und `BUILD_BRANCH=main ./build.sh` laufen lassen (Letzteres nur möglich, wenn die Datenschutzerklärung freigegeben ist). Wegen `--panicOnWarning` fallen veraltete Template-Funktionen sofort auf. Dann Templates anpassen.
4. Pushen, PR nach `dev`. **Gleichzeitig** in Cloudflare die Build-Variable `HUGO_VERSION` auf die neue Version setzen, und zwar in **beiden** Reitern (Production und Previews Base). Tipp: Erst die Variable ändern, wenn der PR bereit ist. Ein Build mit nicht passender Version bricht mit klarer Meldung ab und ändert nichts an der laufenden Seite.
5. Vorschau prüfen, dann `dev → main`.

### Wrangler aktualisieren

1. Branch `update/wrangler`, dann `npm install --save-dev --save-exact wrangler@<version>` (erzeugt neue `package-lock.json`).
2. In `wrangler.jsonc` `compatibility_date` auf ein aktuelles Datum setzen (nicht neuer als das Erscheinungsdatum der Wrangler-Version).
3. `./build.sh && npx wrangler dev` testen, PR nach `dev`, Vorschau prüfen, dann `main`.
4. Mindestversion für Worker Previews: Wrangler 4.135.0.

### Sveltia CMS aktualisieren

Sveltia CMS ist bewusst **gepinnt und selbst gehostet** (`static/admin/sveltia-cms.js`), weil es vor Version 1.0 noch Breaking Changes geben kann.

1. Release Notes lesen: <https://github.com/sveltia/sveltia-cms/releases> bzw. <https://sveltiacms.app/en/docs/releases>.
2. Branch `update/sveltia-X.Y.Z` und dann:
   ```bash
   cd "$(mktemp -d)"
   npm pack @sveltia/cms@X.Y.Z
   tar xzf sveltia-cms-X.Y.Z.tgz
   ```
3. `package/dist/sveltia-cms.js` nach `static/admin/` kopieren und den Ordner `static/admin/chunks/` durch `package/dist/chunks/` ersetzen (ohne `*.map`-Dateien). `package/LICENSE.txt` → `static/admin/LICENSE-Sveltia-CMS.txt` (der Name sorgt dafür, dass Sveltia CMS auf der Seite `/lizenzen/` richtig benannt wird).
4. Versionsnummer im Kommentar in `static/admin/index.html` und in dieser Datei anpassen.
5. Eigene Zusätze im CMS testen: `veroeffentlichen.js` (Login aus `sveltia-cms.user`) und `farben-vorschau.js` (nutzt `CMS.registerPreviewTemplate`, `window.h`, `window.createClass`). Erscheint unter Design-Farben die Beispiel-Vorschau nicht mehr, hat sich diese Schnittstelle geändert; die Prüfung beim Build gilt trotzdem weiter.
6. `static/admin/config.yml` gegen das neue Schema prüfen (`package/schema/sveltia-cms.json`, z. B. mit dem Editor-Plugin „YAML“ oder per Skript).
7. Auf der Vorschau unter `/admin` anmelden, einen Testeintrag speichern, prüfen, wieder löschen. Dann `dev → main`.
8. Sicherheitsupdates von Sveltia zügig einspielen (Hinweise im GitHub-Repo von Sveltia „Watch → Releases“ abonnieren).

**Aktuell:** Sveltia CMS **0.270.0**, Hugo **0.170.1**, Wrangler **4.165.0**, Node **24**.

---

## Speicherplatz und große Galerien

Fotos liegen im Repository unter `assets/images/uploads/` und werden beim Build von Hugo verkleinert. Das CMS verkleinert neue Fotos schon beim Hochladen auf max. 2500 px als WebP (ca. 300–800 KB pro Foto).

**Grenzen, die zählen:**

| Grenze | Wert | Stand jetzt |
|---|---|---|
| GitHub: empfohlene Repo-Größe | unter 1 GB (Warnung bei Dateien > 50 MB, hartes Limit 100 MB pro Datei) | ca. 20 MB |
| Cloudflare Static Assets (Free) | 20.000 Dateien pro Version, max. 25 MiB pro Datei | ca. 150 Dateien |
| Workers Builds (Free) | 20 Minuten pro Build, 3.000 Build-Minuten pro Monat | ca. 30 Sekunden pro Build |

Jedes Galerie-Foto erzeugt beim Build 3–4 Dateien (Vorschaubilder + Großansicht).

**Faustregel:** Bis etwa **1.000 Fotos bzw. 500 MB** im Repository ist alles entspannt. Danach (oder wenn ein Build länger als 10 Minuten dauert):

1. **Erst aufräumen:** doppelte oder unscharfe Fotos entfernen, pro Jahrgang eine Auswahl von 30–60 Fotos statt aller Fotos.
2. **Auslagern:** Ältere Galerien in einen Cloudflare-R2-Bucket (oder eine externe Galerie, die nur verlinkt wird) verschieben und nur noch eine Auswahl im Repo behalten. R2 würde eine Template-Anpassung brauchen (Bild-URLs statt Hugo-Bildverarbeitung) und gehört vorher in [entscheidungen.md](entscheidungen.md).
3. Große Dateien niemals mit Git LFS einchecken, ohne vorher Cloudflare Workers Builds getestet zu haben.

---

## Design-Werkstatt (nur Vorschau)

In allen Vorschau-Builds (und lokal) steht im gestreiften **Vorschau-Banner** oben der Knopf **„Design-Werkstatt“**. Die Leiste klappt direkt unter dem Banner auf und schwebt nicht über der Seite. Damit lassen sich Design-Varianten (dunkles Farbschema, Schrift, Startbereich, Trenner, Ecken, Schatten, Fotos, Körnung, Sticker) und **einzelne Farben** (Farbwähler mit Kontrast-Anzeige) live auf allen Seiten ausprobieren. Die Auswahl gilt nur im eigenen Browser (`localStorage`).

- Dateien: `assets/css/werkstatt.css`, `assets/js/werkstatt.js`, `layouts/_partials/werkstatt-kopf.html`, der Knopf in `layouts/_partials/vorschau-banner.html`, Schriften in `static/fonts/werkstatt/`.
- In der Produktion wird nichts davon geladen (`if not hugo.IsProduction` in `layouts/_partials/head.html`).
- **Farben dauerhaft übernehmen:** Das geht ohne Code im CMS unter *Design-Farben* (`data/design.yaml`). Der Kopiertext der Werkstatt nennt die Felder. Details: [entscheidungen.md, ADR-15](entscheidungen.md#adr-15-farben-als-daten-datadesignyaml-im-cms-änderbar-mit-kontrast-prüfung-nov-2026).
- **Eine Variante dauerhaft übernehmen:** Die entsprechenden Tokens aus `werkstatt.css` in `assets/css/main.css` übertragen (der Standard steht dort in `:root`). In `werkstatt.js` den neuen Standard als ersten Wert der Option eintragen. Danach diese Datei und [entscheidungen.md](entscheidungen.md) aktualisieren.
- **Werkstatt ganz entfernen:** die Zeile mit `werkstatt-kopf.html` in `layouts/_partials/head.html` und den Knopf `ws-knopf` in `layouts/_partials/vorschau-banner.html` löschen, dazu die drei Dateien und `static/fonts/werkstatt/`.

---

## Lade-Logo

Muss der Browser die Seite **(neu) laden**, spielt das animierte Klee-Logo im Vollbild, während die Seite im Hintergrund lädt. Ist die Animation fertig, bleibt das fertige Logo stehen (pulsiert leicht), bis **alles geladen** ist. Dann fliegt es genau auf das Logo im Kopf, der Hintergrund blendet aus.

- **Wann es erscheint** (entschieden in `assets/js/theme.js` vor dem ersten Zeichnen):
  - beim **ersten Besuch** (nichts im Browser-Cache),
  - nach einer **Änderung** an Design (CSS), Skripten oder dem **Titelbild der Startseite**: Daraus entsteht beim Build ein „Stand“ (`head.html`), der in `theme.js` landet. Ändert sich der Stand, hat `theme.js` eine neue Adresse und muss neu geladen werden.
  - Erkennen, ob `theme.js` aus dem Cache kam: `performance.getEntriesByName(…)` (0 Bytes übertragen = Cache). Verrät der Browser das nicht, gilt die alte Regel: nur beim Ankommen von außen, nicht bei Klicks innerhalb der Seite, Neuladen oder Zurück.
- **Nie** ohne JavaScript und wenn im Gerät „Bewegung reduzieren“ an ist.
- **Laden in zwei Stufen** (damit die Animation auch bei langsamen Netzen zuerst ankommt):
  - **Stufe 1:** Nur Seite, CSS, Skripte und Animation (`preload` im `<head>`). `theme.js` setzt die Klasse `warte`, dadurch ist `.page` ausgeblendet. Weil bei eingeschaltetem Lade-Logo **alle Bilder `loading="lazy"`** sind und die Schriften nicht vorab geladen werden, fordert der Browser sie noch nicht an.
  - **Stufe 2:** Sobald die Animation da ist (spätestens nach 6 s), entfernt `theme.js` die Klasse `warte`; Bilder und Schriften laden.
  - **Andocken** erst, wenn die Seite geladen ist **und** alle Bilder im sichtbaren Bereich und die Schriften da sind (`site.js`).
  - Ohne Lade-Logo (abgeschaltet) laden Titelbild und Kopf-Logo wie früher sofort, die Schriften vorab.
- **Zeiten** (in `assets/js/site.js`, Funktion `ladeLogo`): Animation sichtbar fertig nach `ANIMATION` = 1140 ms; lädt die Seite länger, pulsiert das fertige Logo; spätestens bei `HOECHSTENS` = 15 s ab Seitenaufruf dockt es an. Kommt die SVG-Datei nicht bis `BILD_BIS` = 6 s, blendet nur der Hintergrund aus. Tippen, Klicken, Scrollen oder eine Taste überspringen.
- **Notbremse:** Läuft das Skript nicht zu Ende, blendet eine CSS-Animation in `main.css` den Lader nach gut 16 s aus.
- **Dateien:**
  - `layouts/_partials/lade-logo.html` (Markup, nur wenn `lade_logo: true` in `data/festival.yaml`)
  - `assets/js/theme.js` (Entscheidung vor dem ersten Zeichnen, Klasse `lade-logo` an `<html>`)
  - `assets/js/site.js` (Ablauf)
  - `assets/css/main.css` (Abschnitt „Lade-Logo“, inklusive Ausschnitt des Logos)
  - `assets/images/marke/logo-animiert.svg` (die Animation)
- **An/aus:** CMS → Einstellungen → „Lade-Logo beim Ankommen zeigen“.
- **Testen** (funktioniert auch auf der echten Seite, jedes Neuladen zeigt es wieder, solange der Zusatz in der Adresse steht):
  - `?lade-logo` zeigt es immer, mit der echten Ladezeit.
  - `?lade-logo=5` tut so, als bräuchte die Seite 5 Sekunden (beliebige Zahl, höchstens 60; ab 15 s greift `HOECHSTENS`).
  - In der Vorschau: Design-Werkstatt → „Lade-Logo testen“ → **echt / 2 s / 5 s / 10 s**.
  - Echte langsame Netze: Browser-Entwicklertools → Netzwerk → Drosselung (z. B. „Slow 4G“) und „Cache deaktivieren“, dann mit `?lade-logo` neu laden.
- **Sicherheitsregeln:** Die SVG-Datei bringt ihr Animations-CSS selbst mit. Für `/images/marke/*` gilt deshalb in `static/_headers` eine eigene CSP (`style-src 'unsafe-inline'`, sonst nichts).
- **Kosten:** 165 KB (übertragen etwa 42 KB), danach aus dem Cache. Lighthouse mobil auf der Startseite: etwa 3 Punkte weniger (Nov. 2026: 92 → 89).

**Neue Animation einbauen** (z. B. neuer Export aus dem Animationsprogramm):

1. Im Animationsprogramm als SVG mit CSS-Animation exportieren, z. B. `LOGO.svg`.
2. `python3 werkzeuge/logo-animiert.py LOGO.svg assets/images/marke/logo-animiert.svg` (packt das CSS aus, setzt die Dauer auf 2 s, entfernt Inkscape-Ballast und Export-Kennungen, verkleinert die Datei: Pfad-Koordinaten auf 2 Nachkommastellen mit Fehlerausgleich, optisch nicht zu unterscheiden). Eine schon aufbereitete Datei nur verkleinern: `python3 werkzeuge/logo-animiert.py --verkleinern DATEI`.
3. Liegt das Logo auf der Zeichenfläche anders als bisher (bisher x 371–829, y 373–827 von 1200), den Ausschnitt in `main.css` (`.lader-bild img`) anpassen. Ändert sich die sichtbare Dauer, `ANIMATION` in `site.js` anpassen.
4. Das letzte Bild der Animation muss genau wie `assets/images/marke/logo.png` aussehen, sonst springt es beim Andocken.
5. `./build.sh`, mit `?lade-logo` ansehen (Handy und Desktop, hell und dunkel).

## Lizenzen

Die Seite **`/lizenzen/`** (Link „Lizenzen“ in der Fußzeile) listet freie Schriften und Software mit Rechteinhaber, Lizenz und Link zum Lizenztext. Die Liste wird **beim Build automatisch** erzeugt (`layouts/_partials/lizenzen/daten.html`), niemand muss sie von Hand pflegen. Einleitung und Schlusstext stehen im CMS unter *Seiten → Lizenzen*.

- **Woher die Liste kommt:** aus allen Dateien in `static/`, deren Name mit `OFL`, `LICENSE`, `LICENCE` oder `LIZENZ` beginnt oder endet (`.txt`, `.md` oder ohne Endung).
  - Name: aus dem Dateinamen, Bindestriche werden Leerzeichen (`OFL-Atkinson-Hyperlegible-Next.txt` → „Atkinson Hyperlegible Next“, `LICENSE-Sveltia-CMS.txt` → „Sveltia CMS“).
  - Rechte: aus der „Copyright“-Zeile am Anfang der Datei.
  - Lizenz: wird am Text erkannt (OFL, MIT, Apache 2.0, ISC, MPL 2.0, BSD, Creative Commons; sonst „eigene Lizenz“).
  - Gruppen: Lizenzen, zu denen es Schriftdateien gibt, stehen unter „Schriften“, alle anderen unter „Software“. Ein kurzer Zweck je Ordner (z. B. „Redaktionssystem für das Team“ für `static/admin`) steht oben in `daten.html`.
  - Alles unter einem Ordner `werkstatt` (Schriften der Design-Werkstatt) erscheint nur in der Vorschau.
- **Neue Schrift:** `woff2`-Dateien nach `static/fonts/` und die Lizenz als `OFL-Name-der-Schrift.txt` daneben. Der Name muss zum Anfang der Schriftdateien passen (`neue-schrift-latin-400-normal.woff2` ↔ `OFL-Neue-Schrift.txt`).
- **Fehlt die Lizenzdatei,** zeigt die Vorschau oben auf jeder Seite einen roten Kasten „Lizenzen: so nicht veröffentlichbar“ und der Produktions-Build bricht ab. So kann keine Schrift ohne Lizenzangabe live gehen.
- **Schrift entfernt:** Schriftdateien löschen, die Lizenzdatei am besten mit. Bleibt sie liegen, wird sie nicht mehr angezeigt.
- **Neue Software** (selten, siehe Regel „keine neuen Abhängigkeiten“): Lizenzdatei als `LICENSE-Name.txt` neben die Dateien legen.

## Troubleshooting

| Problem | Ursache / Lösung |
|---|---|
| **Build rot** in Cloudflare | Cloudflare → Workers & Pages → fruchtfolge → **Deployments** → fehlgeschlagener Build → **View build log**. Häufige Ursachen: <br>• „Falsche Hugo-Version“ → Build-Variable `HUGO_VERSION` an `.hugo-version` anpassen (in beiden Reitern, Production und Previews Base). <br>• Build läuft für den falschen Branch als Produktion → Production branch muss `main` sein (Settings → Builds → Reiter Production). <br>• „Datenschutzerklärung ist noch ein ENTWURF“ → nur auf `main`, siehe oben. <br>• „Design-Farben … nicht veröffentlichbar“ → eine Farbe in `data/design.yaml` fehlt oder hat zu wenig Kontrast. Die Meldung nennt die Paare. Im CMS unter *Design-Farben* korrigieren (die Vorschau zeigt dieselbe Liste als roten Kasten). <br>• „Lizenzen unvollständig“ → zu einer Schriftdatei fehlt die Lizenzdatei, siehe [Lizenzen](#lizenzen). <br>• „Bild nicht gefunden“ → ein Bild wurde gelöscht/umbenannt, das noch verwendet wird. Pfad im CMS korrigieren. <br>• Hugo-`WARN`/`ERROR` → durch `--panicOnWarning` ist jede Warnung ein Fehler. Meldung lesen, Template oder Inhalt korrigieren. <br>• YAML-Fehler („yaml: line …“) → meist ein Tippfehler in einer Datei, die außerhalb des CMS bearbeitet wurde. |
| **Zusätzlicher roter Check „Workers Builds: <name>“** an jedem Commit, der Worker `<name>` existiert aber nicht (Dashboard: „Failed to find Worker“) | Verwaiste Build-Verknüpfung (Trigger) eines gelöschten oder nie fertig angelegten Workers. Sie bremst echte Builds (Free: 1 Build gleichzeitig). Im Dashboard nicht löschbar, nur über die API, mit einem **persönlichen** Token des Logins, der Mitglied im Technik-Konto ist (Berechtigung *Account · Workers CI · Edit*): <br>1. Build-Nummer aus dem Link des roten Checks nehmen und `GET https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/builds/builds/<BUILD_UUID>` abfragen → `trigger.trigger_uuid` und `trigger.external_script_id`. <br>2. **Gegenprobe:** Ein Build von `fruchtfolge` muss eine andere `external_script_id` haben. Sonst nichts löschen! <br>3. Alle Trigger des Geister-Workers: `GET …/builds/workers/<external_script_id>/triggers`. <br>4. Jeden davon löschen: `DELETE …/builds/triggers/<trigger_uuid>`. <br>5. Token wieder löschen. <br>So am 03.12.2026 für den Geister-Worker „website“ gemacht (entstanden bei der ersten Einrichtung). |
| **Vorschau zeigt alten Stand** | 1. Hart neu laden (`Strg+Umschalt+R`). 2. Stand im Vorschau-Banner ansehen. 3. In Cloudflare unter *Deployments* prüfen, ob der Build für `dev` gelaufen und grün ist. 4. Läuft ein anderer Build gerade? (Free: nur 1 gleichzeitig, Builds warten in der Schlange.) 5. Notfalls im Dashboard **Retry build**. |
| **CMS-Login schlägt fehl** | • Fenster geht auf und gleich wieder zu bzw. „Not allowed“ → Domain fehlt in `ALLOWED_DOMAINS` des Login-Workers (genau diese drei: `fruchtfolge.live`, `fruchtfolge.technik-7e1.workers.dev`, `dev-fruchtfolge.technik-7e1.workers.dev`). <br>• „redirect_uri mismatch“ → in der GitHub App muss die Callback-URL `https://sveltia-cms-auth.technik-7e1.workers.dev/callback` sein. <br>• „Bad credentials“ → `GITHUB_CLIENT_SECRET` im Login-Worker erneuern (GitHub App → *Generate a new client secret*). <br>• Login klappt, aber Speichern geht nicht → Person hat kein Schreibrecht (Team `redaktion`) oder die GitHub App ist nicht auf dem Repo installiert. <br>• CSP-Fehler in der Browser-Konsole unter `/admin` → `static/_headers` (Abschnitt `/admin/*`) anpassen, wenn sich die Adresse des Login-Workers geändert hat. |
| **Seite 404** | • Adresse falsch geschrieben? Alte WordPress-Adressen werden über `static/_redirects` umgeleitet. Fehlende Weiterleitung dort ergänzen. <br>• Seite ist ein Entwurf (`draft: true`) → erscheint nur in der Vorschau. <br>• Ganze Domain zeigt Cloudflare-Fehler → Custom Domain am Worker prüfen (Workers & Pages → fruchtfolge → Settings → Domains & Routes). |
| **E-Mail kommt nicht an** (nach DNS-Umzug) | MX-, SPF-, DKIM- und DMARC-Einträge in Cloudflare mit der IONOS-Sicherung vergleichen. Alle auf „nur DNS“. |
| **app.fruchtfolge.live geht nicht** | `app`-Eintrag muss „nur DNS“ (graue Wolke) sein und auf Netlify zeigen. |

---

## Offene Werte

Diese Punkte konnte bei der Einrichtung niemand aus dem Repo heraus festlegen. Bitte ergänzen und dann hier abhaken:

- [ ] Inhaber/Login-Ort von Cloudflare-Konto, IONOS, Google Workspace, Netlify, Eventfrog, Bluehost (Tabelle oben)
- [ ] Kosten pro Jahr für Domain (IONOS), Google Workspace, Netlify
- [ ] Exakte DNS-Werte (MX, SPF, DKIM, DMARC, Site-Verifications, `app`-Ziel) aus dem IONOS-Export
- [ ] Welcher Passwort-Manager wird genutzt, wer hat Zugriff?
- [ ] Namen der zwei Admins (Owner der GitHub-Organisation und Cloudflare-Mitglieder): [BITTE ERGÄNZEN]
- [x] ~~Datum des DNS-Umzugs und des Go-live~~ (Nameserver → Cloudflare am 07.12.2026, Go-live auf fruchtfolge.live am 09.12.2026); `SITE_URL` auf `https://fruchtfolge.live/` setzen und prüfen
- [ ] Freigabe der Datenschutzerklärung durch den Vorstand (`entwurf: false`)
- [ ] Inhaltliche Platzhalter aus [migration.md](migration.md#offene-inhalts-punkte)
