#!/usr/bin/env bash
# Schreibt Titel (1. Zeile) und Beschreibung des Pull Requests „dev → main“ (Veröffentlichen).
# Aufruf: werkzeuge/veroeffentlichen-text.sh [BASIS] [STAND]   (Standard: origin/main origin/dev)
# Benutzt von .github/workflows/veroeffentlichen.yml, lokal zum Ausprobieren genauso.
set -euo pipefail
basis="${1:-origin/main}"
stand="${2:-origin/dev}"
vorschau="https://dev-fruchtfolge.technik-7e1.workers.dev"

# Merge-Commits (z. B. frühere Veröffentlichungen) zählen nicht als Änderung
zeilen="$(git log --no-merges --reverse --date=format:'%d.%m. %H:%M' --format='- %s (%an, %ad)' "$basis..$stand")"
anzahl="$(printf '%s\n' "$zeilen" | grep -c '^- ' || true)"
seit="$(git log --no-merges --reverse --date=format:'%d.%m.%Y' --format='%ad' "$basis..$stand" | head -n1)"

if [ "$anzahl" = "1" ]; then wort="Änderung"; else wort="Änderungen"; fi
echo "Veröffentlichen: $anzahl $wort aus der Vorschau"
cat <<TEXT
Dieser Pull Request wird **automatisch** angelegt und bei jeder Speicherung im CMS aktualisiert.
Zusammenführen = die Vorschau geht live auf https://fruchtfolge.live (Cloudflare baut 1–3 Minuten).

**Wartet auf Veröffentlichung** (seit ${seit:-heute}):
$zeilen

**Vorher ansehen:** $vorschau

**So veröffentlichst du** (nur Team \`admins\`):
1. Warten, bis die Prüfungen unten grün sind.
2. „Create a merge commit“ wählen → „Confirm merge“.

Ist „Produktion probebauen“ rot, steht im Log, was fehlt (z. B. Datenschutzerklärung noch Entwurf, zu wenig Farbkontrast).
TEXT
