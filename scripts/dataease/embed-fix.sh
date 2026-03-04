#!/usr/bin/env bash
# DataEase 嵌入 40001 域名匹配错误 - 一站式修复脚本
# 用法：./scripts/dataease-embed-fix.sh

set -e
DATAEASE_DIR="${DATAEASE_DIR:-$HOME/dataease2.0}"
MYSQL_CONTAINER="${MYSQL_CONTAINER:-mysql-de}"
MYSQL_PASS="${DE_MYSQL_PASSWORD:-Password123@mysql}"

echo "=== DataEase 嵌入修复 (40001 域名匹配) ==="
echo "DataEase 目录: $DATAEASE_DIR"
echo ""

# 1. 确保 DE_ORIGIN_LIST 包含所有本地访问来源（勿用 * 开头，YAML 会解析为别名）
ORIGIN_LIST="http://localhost:8000,http://localhost:81,http://localhost:48080,http://localhost:8100,http://localhost:9080,http://localhost,http://localhost/,http://127.0.0.1:81,http://127.0.0.1:48080,http://127.0.0.1:8100,http://127.0.0.1:9080,http://127.0.0.1,http://127.0.0.1/,http://localhost:80,http://127.0.0.1:80,http://localhost:5173,http://127.0.0.1:5173"

if [ -f "$DATAEASE_DIR/.env" ]; then
  if grep -q "^DE_ORIGIN_LIST=" "$DATAEASE_DIR/.env"; then
    echo "1. 更新 .env DE_ORIGIN_LIST"
    # macOS sed 兼容
    if [[ "$OSTYPE" == "darwin"* ]]; then
      sed -i '' "s|^DE_ORIGIN_LIST=.*|DE_ORIGIN_LIST=$ORIGIN_LIST|" "$DATAEASE_DIR/.env"
    else
      sed -i "s|^DE_ORIGIN_LIST=.*|DE_ORIGIN_LIST=$ORIGIN_LIST|" "$DATAEASE_DIR/.env"
    fi
    echo "   ✓ 已更新"
  else
    echo "1. 添加 DE_ORIGIN_LIST 到 .env"
    echo "DE_ORIGIN_LIST=$ORIGIN_LIST" >> "$DATAEASE_DIR/.env"
    echo "   ✓ 已添加"
  fi
else
  echo "1. 跳过：未找到 $DATAEASE_DIR/.env"
fi

# 2. 更新 application.yml origin-list（DE_ORIGIN_LIST 优先生效，但仍可做备份）
CONF="$DATAEASE_DIR/conf/application.yml"
if [ -f "$CONF" ]; then
  if grep -q "origin-list:" "$CONF"; then
    echo ""
    echo "2. 更新 application.yml origin-list"
    if [[ "$OSTYPE" == "darwin"* ]]; then
      sed -i '' "s|origin-list:.*|origin-list: $ORIGIN_LIST|" "$CONF"
    else
      sed -i "s|origin-list:.*|origin-list: $ORIGIN_LIST|" "$CONF"
    fi
    echo "   ✓ 已更新"
  fi
fi

# 3. 更新 per_embedded_instance.domain（限 varchar 255，优先 localhost:81）
echo ""
echo "3. 更新 per_embedded_instance 跨域域名"
DOMAIN_LIST="http://localhost:81,http://localhost:81/,http://127.0.0.1:81,http://localhost,http://localhost:48080,http://localhost:5173,http://127.0.0.1,http://127.0.0.1:81,http://localhost:9080"
if docker ps --format '{{.Names}}' 2>/dev/null | grep -qE "^(mysql-de|mysql)$"; then
  if docker exec mysql-de mysql -uroot -p"$MYSQL_PASS" dataease -e "UPDATE per_embedded_instance SET domain = '$DOMAIN_LIST' WHERE id IS NOT NULL;" 2>/dev/null; then
    echo "   ✓ per_embedded_instance.domain 已更新"
  else
    echo "   ⚠ 更新失败，请手动在 DataEase 系统设置→嵌入式管理→编辑应用→跨域设置 填入 http://localhost:81"
  fi
else
  echo "   ⚠ mysql 容器未运行"
fi

# 4. 重启 DataEase（若 docker-compose 已添加 environment: DE_ORIGIN_LIST，需 recreate 容器才能传入）
echo ""
echo "4. 重启 DataEase 使配置生效"
if [ -f "$DATAEASE_DIR/docker-compose.yml" ] && grep -q "DE_ORIGIN_LIST" "$DATAEASE_DIR/docker-compose.yml" 2>/dev/null; then
  (cd "$DATAEASE_DIR" && docker-compose -f docker-compose-mysql.yml -f docker-compose.yml up -d --force-recreate dataease 2>/dev/null) && echo "   ✓ DataEase 已 recreate（DE_ORIGIN_LIST 已传入容器）" || \
  (cd "$DATAEASE_DIR" && docker compose -f docker-compose-mysql.yml -f docker-compose.yml up -d --force-recreate dataease 2>/dev/null) && echo "   ✓ DataEase 已 recreate" || \
  docker restart dataease && echo "   ✓ 仅 restart（若仍 40001 请手动: cd $DATAEASE_DIR && docker-compose -f docker-compose-mysql.yml -f docker-compose.yml up -d --force-recreate dataease）"
elif command -v dectl >/dev/null 2>&1; then
  (cd "$DATAEASE_DIR" && dectl restart) && echo "   ✓ DataEase 已重启" || echo "   ⚠ dectl restart 失败"
elif docker ps --format '{{.Names}}' 2>/dev/null | grep -q "dataease"; then
  docker restart dataease && echo "   ✓ DataEase 容器已重启" || echo "   ⚠ 重启失败"
else
  echo "   ⚠ 未找到 DataEase 进程，请手动重启"
fi

echo ""
echo "=== 修复完成 ==="
echo ""
echo "⚠ 若修改了 embed.base-url，需重启qx后端生效"
echo "  例如: cd qx-cloud && 重启 system-server"
echo ""
echo "请在 DataEase 系统设置 → 嵌入式管理 → 编辑应用 中确认跨域设置包含: http://localhost"
echo "若仍报 40001，在嵌入页控制台执行: console.log(window.location.origin) 并将返回值加入跨域设置"
echo ""
echo "⚠ 若 iframe 嵌入时控制台报 Failed to decode font /de2api/typeface/download/null，"
echo "  需在 nginx（或反向代理）中在 /de2api 之前添加："
echo ""
echo '  location = /de2api/typeface/download/null {'
echo '      add_header Content-Type font/woff2;'
echo '      alias /path/to/本项目的public/empty-font.woff2;'
echo '  }'
echo ""
echo "  或将本项目的 public/empty-font.woff2 复制到 nginx 可访问路径，再 alias 指向它。"
