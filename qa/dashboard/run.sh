#!/usr/bin/env bash
# Runner-local services only. Never print credentials or upload server logs.
set -euo pipefail
umask 077
d="$(mktemp -d)"
root="$PWD"
mkdir -p recording
trap 'jobs -pr | xargs -r kill 2>/dev/null || true; rm -rf "$d"' EXIT
wait_http() {
  for attempt in {1..90}; do
    if [[ -n "${2:-}" ]] && ! kill -0 "$2" 2>/dev/null; then break; fi
    case "$(curl --max-time 4 -s -o /dev/null -w '%{http_code}' "$1" || true)" in 2??|3??|401) return ;; esac
    sleep 1
  done
  echo "Local service unavailable: $1"
  grep -Eo '[a-zA-Z.]+(Exception|Error)' "$d/"*.log | sort -u |head -10 || true
  exit 1
}
cd example
case "$DEMO" in
  agri)
    python -m src.main --data-dir examples/demo --output-dir output --as-of 2026-05-25
    python -m streamlit run dashboard.py --server.address=127.0.0.1 --server.port=8501 \
      --server.headless=true --theme.base=dark --browser.gatherUsageStats=false --client.toolbarMode=minimal >"$d/dashboard.log" 2>&1 &
    wait_http http://127.0.0.1:8501/_stcore/health ;;
  workspace)
    export DATABASE_URL="sqlite:///$d/sample.db" MEDIA_ROOT="$d/media"
    ADMIN_API_KEY="$(openssl rand -hex 32)"
    DASHBOARD_PASSWORD="$(openssl rand -hex 28)"
    export ADMIN_API_KEY DASHBOARD_PASSWORD DASHBOARD_USER=preview
    export DEMO_MODE=true DRY_RUN=true AUTO_PUBLISH=false ENABLE_PAID_ADS=false AI_PROVIDER=mock
    export WEB_URL=http://127.0.0.1:3499 ALLOWED_ORIGINS=http://127.0.0.1:3499
    export API_INTERNAL_URL=http://127.0.0.1:8499
    export NEXT_PUBLIC_API_URL="$API_INTERNAL_URL" PUBLIC_API_URL="$API_INTERNAL_URL"
    python -c "import skia; import apps.api.main"
    python -m uvicorn apps.api.main:app --host 127.0.0.1 --port 8499 >"$d/dashboard.log" 2>&1 &
    wait_http http://127.0.0.1:8499/docs "$!"
    python - <<'WARM'
import json, os, urllib.request
for view in ("settings", "overview", "deals", "system-health", "opportunities"):
    request = urllib.request.Request(os.environ["API_INTERNAL_URL"]+"/api/v1/"+view,
                                     headers={"Authorization":"Bearer "+os.environ["ADMIN_API_KEY"]})
    with urllib.request.urlopen(request, timeout=20) as response:
        values = json.load(response)
        print(view, "loaded", len(values))
        if view == 'overview':
            print("Sample profit", values["days_30"]["gross_profit"])
        if view in ('deals', 'opportunities'):
            assert len(values) > 0
WARM
    npm run build:web
    node_modules/.bin/next start apps/web --hostname 127.0.0.1 --port 3499 >"$d/web.log" 2>&1 &
    wait_http http://127.0.0.1:3499/ ;;
  zaad)
    export HARVESTMIND_DATA_ROOT="$d/data" ZAAD_JOB_STORE="$d/jobs.sqlite" ZAAD_SHADOW_LEDGER="$d/ledger.sqlite"
    export ZAAD_ATP_ENABLED=1 CORS_ALLOWED_ORIGINS=http://127.0.0.1:3000
    export NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
    python -m uvicorn api.main:app --host 127.0.0.1 --port 8000 >"$d/dashboard.log" 2>&1 &
    wait_http http://127.0.0.1:8000/health
    python scripts/zaad_demo_workspace.py --api "$NEXT_PUBLIC_API_URL" --skip-plan > "$d/seed" 2>&1
    export LOCAL_SEED_PATH="$d/seed"
    cd web
    npm run build
    npm run start -- --hostname 127.0.0.1 --port 3000 >"$d/web.log" 2>&1 &
    wait_http http://127.0.0.1:3000/get-started ;;
  *) exit 2 ;;
esac
cd "$root"
if ! xvfb-run --auto-servernum --server-args="-screen 0 2400x1450x24 -nolisten tcp" python qa/dashboard/capture.py; then
  grep -Eoh '(API /[a-z-]+ returned [0-9]+|[A-Za-z.]+(Error|Exception)|ECONNREFUSED|demo_bootstrap_failed)' "$d/"*.log | sort -u |head -10 || true
  exit 1
fi
