#!/usr/bin/env bash
# Costruisce l'edizione, oppure rinnova solo le notizie.
# Uso, dalla radice del repo: bash pipeline/run_edition.sh session|news|recap
# Non fa il push: lo fa il workflow, che sa riprovare se main si e' mosso.
set -euo pipefail

MODE="${1:-session}"
cd "$(dirname "$0")/.."

if [ "$MODE" = "news" ]; then
  echo "Resoconto gia' presente: aggiorno solo le notizie."
  python pipeline/fetch_feed_news.py
  python pipeline/build_edition.py --news-only
  python pipeline/build_public_page.py .
  exit 0
fi

python pipeline/fetch_data.py

if [ "$MODE" = "session" ]; then
  python pipeline/build_live_universe.py . || echo "Universo LIVE non aggiornato: si continua."
  python pipeline/fetch_news.py --movers-only
fi

python pipeline/fetch_feed_news.py
python pipeline/fetch_general_news.py || echo "Notizie macro assenti: si continua."
python pipeline/build_edition.py --force

# Il commento e' facoltativo: lo script esce 0 anche se la chiave manca.
python pipeline/generate_commentary.py || echo "Commento non scritto: si pubblica il resoconto."
python pipeline/build_edition.py --force

if [ "$MODE" = "session" ]; then
  python pipeline/fetch_streaks.py . || echo "Serie non aggiornate: si continua."
fi

python pipeline/build_public_page.py .
echo "Build conclusa ($MODE)."
