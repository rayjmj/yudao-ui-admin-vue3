#!/usr/bin/env bash
# DataEase + Yudao OIDC 一键部署脚本
# 用途：正式环境部署时，自动完成 Yudao 侧 OAuth2 客户端创建 + DataEase 侧 OIDC 配置
#
# 使用：根据环境设置变量后执行
#   export YUDAO_DB_PASS=xxx YUDAO_DB_NAME=ruoyi-vue-pro
#   export DATABASE_PASS=xxx DATABASE_NAME=dataease
#   export YUDAO_BASE_URL=http://your-yudao:48080
#   export DATAEASE_REDIRECT_URI=http://your-dataease:9080/oidc/callback/oidcbi/callback
#   ./scripts/dataease-oidc-deploy.sh

set -e

YUDAO_DB_HOST="${YUDAO_DB_HOST:-localhost}"
YUDAO_DB_PORT="${YUDAO_DB_PORT:-3306}"
YUDAO_DB_USER="${YUDAO_DB_USER:-root}"
YUDAO_DB_PASS="${YUDAO_DB_PASS:-}"
YUDAO_DB_NAME="${YUDAO_DB_NAME:-ruoyi-vue-pro}"
DATABASE_HOST="${DATABASE_HOST:-localhost}"
DATABASE_PORT="${DATABASE_PORT:-3306}"
DATABASE_USER="${DATABASE_USER:-root}"
DATABASE_PASS="${DATABASE_PASS:-Password123@mysql}"
DATABASE_NAME="${DATABASE_NAME:-dataease}"
YUDAO_BASE_URL="${YUDAO_BASE_URL:-http://localhost:48080}"
DATAEASE_REDIRECT_URI="${DATAEASE_REDIRECT_URI:-http://localhost:8100/oidc/callback/oidcbi/callback}"
DATAEASE_DISCOVERY_HOST="${DATAEASE_DISCOVERY_HOST:-$YUDAO_BASE_URL}"
DATAEASE_CLIENT_SECRET="${DATAEASE_CLIENT_SECRET:-dataease-oidc-secret}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# oidc-config.py 与 oidc-deploy.sh 同目录

DISCOVERY_URL="${DATAEASE_DISCOVERY_HOST%/}/admin-api/system/oauth2/.well-known/openid-configuration"

echo "========== DataEase OIDC 一键部署 =========="
echo "YUDAO_BASE_URL: $YUDAO_BASE_URL"
echo "DATAEASE_REDIRECT_URI: $DATAEASE_REDIRECT_URI"
echo "DISCOVERY_URL: $DISCOVERY_URL"
echo ""

# ========== 1. Yudao 侧 ==========
echo "[1/3] Yudao: 创建 DataEase OAuth2 客户端..."
if [[ -n "$YUDAO_DB_PASS" ]] && command -v mysql &>/dev/null; then
  REDIRECT_URIS_JSON="[\"${DATAEASE_REDIRECT_URI}\"]"
  mysql -h"$YUDAO_DB_HOST" -P"$YUDAO_DB_PORT" -u"$YUDAO_DB_USER" -p"$YUDAO_DB_PASS" "$YUDAO_DB_NAME" -e "
DELETE FROM system_oauth2_client WHERE client_id = 'dataease';
INSERT INTO system_oauth2_client (client_id, secret, name, logo, description, status, access_token_validity_seconds, refresh_token_validity_seconds, redirect_uris, authorized_grant_types, scopes, auto_approve_scopes, authorities, resource_ids, additional_information, creator, create_time, updater, update_time, deleted)
VALUES ('dataease', '${DATAEASE_CLIENT_SECRET}', 'DataEase', '', 'DataEase OIDC', 0, 7200, 604800, '${REDIRECT_URIS_JSON}', '[\"authorization_code\",\"refresh_token\"]', '[\"openid\",\"profile\",\"user_info\"]', '[\"openid\",\"profile\",\"user_info\"]', '[]', '[]', '{}', '1', NOW(), '1', NOW(), 0);
" 2>/dev/null && echo "  已创建/更新" || echo "  失败（检查 YUDAO_DB_* 变量）"
else
  echo "  跳过（需 mysql 客户端和 YUDAO_DB_PASS）"
fi

# ========== 2. DataEase 侧 ==========
echo ""
echo "[2/3] DataEase: 写入 OIDC 配置..."
export DISCOVERY_URL DATAEASE_REDIRECT_URI DATAEASE_CLIENT_SECRET
export DATABASE_HOST DATABASE_PORT DATABASE_USER DATABASE_PASS DATABASE_NAME
export DATABASE_CONTAINER  # 可选：DataEase MySQL 容器名，如 mysql-de，用于 docker exec
if python3 "$SCRIPT_DIR/oidc-config.py" 2>/dev/null; then
  echo "  已写入"
else
  echo "  失败（需 python3 和 mysql 客户端）"
fi

# ========== 3. 启动提示 ==========
echo ""
echo "[3/3] DataEase 启动建议："
echo "  cd ~/dataease2.0  # 或你的 DataEase 目录"
echo "  docker compose -f docker-compose.yml -f docker-compose-mysql.yml -f docker-compose-apisix.yml up -d"
echo ""
echo "========== 完成 =========="
