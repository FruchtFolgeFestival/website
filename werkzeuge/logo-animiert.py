#!/usr/bin/env python3
"""Bereitet einen Animations-Export (LOGO.svg, SVG mit CSS-Animation) für das Lade-Logo der Webseite auf.

Aufruf (Python 3, keine Zusatzpakete):
    python3 werkzeuge/logo-animiert.py ~/Downloads/LOGO.svg assets/images/marke/logo-animiert.svg
Nur verkleinern (bereits aufbereitete Datei, wird überschrieben):
    python3 werkzeuge/logo-animiert.py --verkleinern assets/images/marke/logo-animiert.svg

Was passiert (an Grafik und Bewegung ändert sich nichts):
- Das eingebettete CSS (@import "data:text/css;base64,…") wird ausgepackt, weil unsere
  Sicherheitsregeln (CSP) keine data:-Stylesheets erlauben.
- Die Dauer wird von 3000ms auf DAUER_MS gesetzt (Tempo „schneller“).
- Inkscape-Metadaten und Export-Kennungen (project-id, export-id, cached) werden entfernt.
- Verkleinern (für langsame Verbindungen): Leerraum und unbenutzte ids weg, Pfad-Koordinaten auf
  NACHKOMMA Stellen gerundet. Relative Pfadbefehle werden gegen den gerundeten Punkt gerechnet,
  damit sich Rundungsfehler nicht aufsummieren (höchstens 0,005 Einheiten bei 1200 Einheiten Breite).
  Transformationen und Animations-CSS bleiben unverändert. Mit 1 statt 2 Stellen wird die Datei noch
  kleiner, dann weichen aber feine Linien sichtbar ab (geprüft Dez. 2026).

Danach in assets/js/site.js (Funktion ladeLogo) ANIMATION anpassen, falls sich die sichtbare
Dauer ändert, und in assets/css/main.css den Ausschnitt (.lader-bild img), falls das Logo auf
der Zeichenfläche anders liegt. Siehe docs/betrieb.md, Abschnitt „Lade-Logo“.
"""
import base64
import re
import sys

DAUER_MS = 2000
NACHKOMMA = 2

ZAHL = r"-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?"
ANZAHL = {"M": 2, "L": 2, "C": 6, "S": 4, "Q": 4, "T": 2, "H": 1, "V": 1, "Z": 0}


def zahl(v):
    t = f"{round(v, NACHKOMMA):.{NACHKOMMA}f}".rstrip("0").rstrip(".")
    if t in ("-0", ""):
        return "0"
    if t.startswith("0."):
        return t[1:]
    if t.startswith("-0."):
        return "-" + t[2:]
    return t


def pfad(d):
    """Pfad neu schreiben: gerundet, ohne überflüssige Trennzeichen (Bögen A/a kommen nicht vor)."""
    teile = re.findall(r"[A-Za-z]|" + ZAHL, d)
    if any(t in "Aa" for t in teile):
        return d
    aus, i, befehl = [], 0, None
    x = y = rx = ry = sx = sy = rsx = rsy = 0.0
    while i < len(teile):
        if teile[i].isalpha():
            befehl = teile[i]
            i += 1
        gross, rel = befehl.upper(), befehl.islower()
        if gross == "Z":
            aus.append(befehl)
            x, y, rx, ry = sx, sy, rsx, rsy
            continue
        werte = [float(v) for v in teile[i:i + ANZAHL[gross]]]
        i += ANZAHL[gross]
        if gross == "H":
            punkte = [(werte[0] + (x if rel else 0), None)]
        elif gross == "V":
            punkte = [(None, werte[0] + (y if rel else 0))]
        else:
            punkte = [(werte[k] + (x if rel else 0), werte[k + 1] + (y if rel else 0)) for k in range(0, len(werte), 2)]
        zahlen = []
        for px, py in punkte:
            if px is not None:
                zahlen.append(zahl(round(px, NACHKOMMA) - (rx if rel else 0)))
            if py is not None:
                zahlen.append(zahl(round(py, NACHKOMMA) - (ry if rel else 0)))
        aus.append(befehl)
        vorher = None
        for z in zahlen:
            if vorher is not None and not z.startswith("-") and not (z.startswith(".") and "." in vorher):
                aus.append(" ")
            aus.append(z)
            vorher = z
        px, py = punkte[-1]
        x = px if px is not None else x
        y = py if py is not None else y
        rx, ry = round(x, NACHKOMMA), round(y, NACHKOMMA)
        if gross == "M":
            sx, sy, rsx, rsy = x, y, rx, ry
            befehl = "l" if rel else "L"
    return "".join(aus)


def verkleinern(svg):
    kopf = re.match(r"\s*<!--.*?-->\s*", svg, re.S)
    kommentar = kopf.group(0).strip() + "\n" if kopf else ""
    svg = svg[kopf.end():] if kopf else svg
    css = "".join(re.findall(r"<style[^>]*>(.*?)</style>", svg, re.S))
    benutzt = set(re.findall(r"#([\w-]+)", css)) | set(re.findall(r"url\(#([\w-]+)\)", svg)) | set(re.findall(r'href="#([\w-]+)"', svg)) | {"logo"}
    svg = re.sub(r'\s+id="([\w-]+)"', lambda m: m.group(0) if m.group(1) in benutzt else "", svg)
    svg = re.sub(r'\sd="([^"]*)"', lambda m: ' d="' + pfad(m.group(1)) + '"', svg)
    svg = re.sub(r">\s+<", "><", svg)
    svg = re.sub(r"\s+", " ", svg)
    svg = re.sub(r"\s*(/?>)", r"\1", svg)
    return kommentar + svg.strip() + "\n"


if sys.argv[1] == "--verkleinern":
    datei = sys.argv[2]
    vorher = open(datei, encoding="utf-8").read()
    neu = verkleinern(vorher)
    open(datei, "w", encoding="utf-8").write(neu)
    print("Verkleinert:", datei, len(vorher.encode()), "->", len(neu.encode()), "Bytes")
    sys.exit()

quelle, ziel = sys.argv[1], sys.argv[2]
svg = open(quelle, encoding="utf-8").read()
m = re.search(r'@import "data:text/css;base64,([A-Za-z0-9+/=]+)";', svg)
if not m:
    sys.exit("Kein eingebettetes CSS gefunden. Ist das ein Export mit CSS-Animation?")
css = base64.b64decode(m.group(1)).decode("utf-8")
dauern = set(re.findall(r"(\d+)ms linear", css))
css = re.sub(r"\b%sms\b" % "3000", "%dms" % DAUER_MS, css)
svg = svg[: m.start()] + css + svg[m.end():]
svg = re.sub(r"<\?xml[^>]*\?>\s*", "", svg)
svg = re.sub(r"<sodipodi:namedview[^>]*/>\s*", "", svg, flags=re.S)
svg = re.sub(r'\s(?:sodipodi|inkscape):[\w-]+="[^"]*"', "", svg)
svg = re.sub(r'\sxmlns:(?:inkscape|sodipodi|svg)="[^"]*"', "", svg)
svg = re.sub(r'\s(?:project-id|export-id|cached)="[^"]*"', "", svg)
kopf = (
    "<!-- Animiertes Logo für das Lade-Logo (layouts/_partials/lade-logo.html).\n"
    "     Aufbereitet mit werkzeuge/logo-animiert.py: eingebettetes CSS ausgepackt (CSP), Dauer %dms, verkleinert.\n"
    "     Siehe docs/betrieb.md, Abschnitt „Lade-Logo“. -->\n" % DAUER_MS
)
open(ziel, "w", encoding="utf-8").write(verkleinern(kopf + svg))
print("Fertig:", ziel, "| Dauern in der Quelle (ms):", ", ".join(sorted(dauern)) or "-")
