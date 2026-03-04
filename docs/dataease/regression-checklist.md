# DataEase OIDC Regression Checklist

## Preconditions

- `system-server` restarted after config changes.
- `yudao.dataease.oidc-redirect-whitelist` includes:
  - `http://localhost:48080/dataease-callback`
  - `qxuiadminapp://bi-callback`
- DataEase and yudao are both reachable.

## Automated Smoke

在 Web 项目根目录执行：

```bash
DE_BASE_URL=http://localhost:9080 \
YUDAO_BASE_URL=http://localhost:48081 \
ACCESS_TOKEN=<admin-token-with-system:dataease:access> \
pnpm run smoke:dataease
```

或直接运行脚本：`./scripts/dataease/local-smoke.sh`

Expected:

- `authorize-url` returns `authorizeUrl/state/nonce`.
- invalid `redirectUri` is rejected with `code=40011`.
- `callback-login` invalid redirect is rejected with `code=40011`.

## Manual - Web

1. Open `/dataease/portal` and verify four entries (大屏/报表/数据集/配置).
2. Open each entry (`/dataease/dashboard`,`/dataease/report`,`/dataease/dataset`,`/dataease/setting`) and confirm loads in container iframe.
3. Complete OIDC login and return to `/dataease-callback`.
4. Confirm callback page completes login and redirects to container.
5. Tamper callback `state` query and confirm login is rejected.
6. Confirm callback works even when URL has no `nonce` query (nonce from local cache).

## Manual - BI Admin (Web)

1. Open `/dataease/admin/mapping` and verify mapping check + org/role mapping CRUD.
2. Open `/dataease/admin/sync`, trigger check/full/increment and verify log list updates.
3. Open `/dataease/admin/config` and verify integration status and redirect whitelist.
4. Open `/dataease/admin/audit` and verify OIDC events can be queried.

## Manual - App Login

1. Open login page, tap "微信登录".
2. Complete auth and return by scheme callback to `login`.
3. Confirm app performs `social-login` and enters tabs.
4. Simulate auth deny/cancel and confirm error toast is shown.

## Manual - App BI

1. Enter BI tab and trigger auth.
2. Confirm callback page verifies params and calls `callback-login`.
3. Confirm success returns to `/(tabs)/bi`.
4. Confirm `401/403` inside WebView can trigger re-auth load.
