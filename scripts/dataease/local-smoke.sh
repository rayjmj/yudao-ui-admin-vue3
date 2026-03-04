#!/usr/bin/env bash
set -euo pipefail

DE_BASE_URL="${DE_BASE_URL:-http://localhost:9080}"
YUDAO_BASE_URL="${YUDAO_BASE_URL:-http://localhost:48080}"
ACCESS_TOKEN="${ACCESS_TOKEN:-}"
WEB_REDIRECT_URI="${WEB_REDIRECT_URI:-http://localhost:48080/dataease-callback}"
APP_REDIRECT_URI="${APP_REDIRECT_URI:-qxuiadminapp://bi-callback}"
INVALID_REDIRECT_URI="${INVALID_REDIRECT_URI:-http://127.0.0.1:9999/illegal-callback}"
LOGIN_USERNAME="${LOGIN_USERNAME:-}"
LOGIN_PASSWORD="${LOGIN_PASSWORD:-}"

pass() { echo "  PASS - $1"; }
fail() { echo "  FAIL - $1"; exit 1; }

load_token_from_env_files() {
  local candidates=(
    "${PWD}/.env.local"
    "${PWD}/.env.development.local"
    "${PWD}/.env.development"
    "${PWD}/.env"
  )
  local f
  for f in "${candidates[@]}"; do
    [[ -f "${f}" ]] || continue
    local token=""
    token="$(python3 - "${f}" <<'PY'
import re, sys
path = sys.argv[1]
token = ""
try:
    with open(path, "r", encoding="utf-8") as fp:
        for line in fp:
            s = line.strip()
            if not s or s.startswith("#"):
                continue
            m = re.match(r'^ACCESS_TOKEN\s*=\s*(.*)$', s)
            if not m:
                continue
            v = m.group(1).strip()
            if (len(v) >= 2 and ((v[0] == "'" and v[-1] == "'") or (v[0] == '"' and v[-1] == '"'))):
                v = v[1:-1]
            token = v
except Exception:
    pass
print(token)
PY
)"
    if [[ -n "${token}" ]]; then
      ACCESS_TOKEN="${token}"
      pass "Loaded ACCESS_TOKEN from ${f}"
      return
    fi
  done
}

load_token_from_login_api() {
  [[ -n "${LOGIN_USERNAME}" && -n "${LOGIN_PASSWORD}" ]] || return
  local body
  body="$(curl -fsS \
    -H "Content-Type: application/json" \
    -X POST \
    -d "{\"username\":\"${LOGIN_USERNAME}\",\"password\":\"${LOGIN_PASSWORD}\"}" \
    "${YUDAO_BASE_URL}/admin-api/system/auth/login" 2>/dev/null || true)"
  [[ -n "${body}" ]] || return
  local code token
  code="$(python3 -c 'import json,sys; print(json.loads(sys.stdin.read()).get("code"))' <<<"${body}" 2>/dev/null || true)"
  token="$(python3 -c 'import json,sys; d=json.loads(sys.stdin.read()); print(((d.get("data") or {}).get("accessToken") or ""))' <<<"${body}" 2>/dev/null || true)"
  if [[ "${code}" == "0" && -n "${token}" ]]; then
    ACCESS_TOKEN="${token}"
    pass "Loaded ACCESS_TOKEN via /system/auth/login"
  fi
}

assert_json_code() {
  local expected="$1"
  local body="$2"
  local actual
  actual="$(python3 -c 'import json,sys; print(json.loads(sys.stdin.read()).get("code"))' <<<"$body" 2>/dev/null || true)"
  [[ "${actual}" == "${expected}" ]] || fail "expect code=${expected}, got ${actual:-<parse-error>}"
}

assert_json_data_key_non_empty() {
  local key="$1"
  local body="$2"
  local value
  value="$(python3 -c "import json,sys; d=json.loads(sys.stdin.read()); print(((d.get('data') or {}).get('${key}') or ''))" <<<"$body" 2>/dev/null || true)"
  [[ -n "${value}" ]] || fail "response.data.${key} is empty"
}

echo "[1/7] Check DataEase gateway: ${DE_BASE_URL}"
curl -fsS "${DE_BASE_URL}" >/dev/null && pass "DataEase reachable"

if [[ -z "${ACCESS_TOKEN}" ]]; then
  load_token_from_env_files
fi
if [[ -z "${ACCESS_TOKEN}" ]]; then
  load_token_from_login_api
fi
if [[ -z "${ACCESS_TOKEN}" ]]; then
  echo "  WARN - ACCESS_TOKEN is empty, protected endpoint checks will be skipped."
  echo "         Set ACCESS_TOKEN, or set LOGIN_USERNAME/LOGIN_PASSWORD for auto-login."
fi

echo "[2/7] Check yudao system server: ${YUDAO_BASE_URL}/admin-api/system/dataease/sync/check"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/sync/check")"
  assert_json_code "0" "${body}"
  pass "sync/check returns code=0"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[3/7] Check authorize-url endpoint (web redirect whitelist)"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    -H "Content-Type: application/json" \
    -X POST \
    -d "{\"target\":\"/\",\"redirectUri\":\"${WEB_REDIRECT_URI}\"}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/oidc/authorize-url")"
  assert_json_code "0" "${body}"
  assert_json_data_key_non_empty "authorizeUrl" "${body}"
  assert_json_data_key_non_empty "state" "${body}"
  assert_json_data_key_non_empty "nonce" "${body}"
  pass "authorize-url(web) returns authorizeUrl/state/nonce"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[4/7] Check authorize-url endpoint (app redirect whitelist)"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    -H "Content-Type: application/json" \
    -X POST \
    -d "{\"target\":\"/\",\"redirectUri\":\"${APP_REDIRECT_URI}\"}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/oidc/authorize-url")"
  assert_json_code "0" "${body}"
  pass "authorize-url(app) is accepted by whitelist"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[5/7] Check authorize-url endpoint (invalid redirect should be rejected)"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    -H "Content-Type: application/json" \
    -X POST \
    -d "{\"target\":\"/\",\"redirectUri\":\"${INVALID_REDIRECT_URI}\"}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/oidc/authorize-url")"
  assert_json_code "40011" "${body}"
  pass "invalid redirect is rejected (code=40011)"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[6/9] Check mapping-check endpoint"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/mapping/check")"
  assert_json_code "0" "${body}"
  pass "mapping/check returns code=0"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[7/9] Check admin config endpoint"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/admin/config")"
  assert_json_code "0" "${body}"
  pass "admin/config returns code=0"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[8/9] Check admin logs endpoints"
if [[ -n "${ACCESS_TOKEN}" ]]; then
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/admin/sync-log/page?pageNo=1&pageSize=5")"
  assert_json_code "0" "${body}"
  body="$(curl -fsS \
    -H "Authorization: Bearer ${ACCESS_TOKEN}" \
    "${YUDAO_BASE_URL}/admin-api/system/dataease/admin/audit-log/page?pageNo=1&pageSize=5")"
  assert_json_code "0" "${body}"
  pass "admin log pages return code=0"
else
  echo "  SKIP (set ACCESS_TOKEN to call protected endpoint)"
fi

echo "[9/9] Check callback-login invalid redirect rejection (permitAll endpoint)"
body="$(curl -fsS \
  -H "Content-Type: application/json" \
  -X POST \
  -d "{\"code\":\"fake-code\",\"state\":\"fake-state\",\"nonce\":\"fake-nonce\",\"redirectUri\":\"${INVALID_REDIRECT_URI}\"}" \
  "${YUDAO_BASE_URL}/admin-api/system/dataease/oidc/callback-login")"
assert_json_code "40011" "${body}"
pass "callback-login rejects invalid redirect (code=40011)"

echo "Done."
