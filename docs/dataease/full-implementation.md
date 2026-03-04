# DataEase B1 OIDC 全量实施文档（App + Web + qx-cloud）

## 1. 目标与结果

本方案用于将 DataEase 作为完整分析平台接入现有系统，达到以下目标：

- 用户在你系统登录后，可免登录进入 DataEase（统一认证）。
- 不仅支持报表查看，还支持 DataEase 全功能模块（数据源、数据集、设计器、系统模块）。
- 维持你现有 RBAC（用户-角色-部门）并同步到 DataEase 侧进行平台内权限治理。
- 提供本地可执行的部署、联调、验证、灰度与回滚流程。

本方案主线：**B1 = OIDC 单点登录**。

---

## 2. 现状基线（按当前代码确认）

### 2.1 App（`/Users/ray/Documents/qx-ui-admin-app`）

- 登录与 token 持久化：`src/store/auth.ts`
- 自动刷新 token：`src/services/api.ts`
- 登录 API（含 social 登录接口封装）：`src/services/auth.ts`
- 登录页（微信登录仍为占位）：`app/login.tsx`
- Tab 导航：`app/(tabs)/_layout.tsx`
- Deep link/scheme 基础：`app.config.js`（`scheme = qxuiadminapp`）

### 2.2 Web（`/Users/ray/Documents/qx-ui-admin-vue3`）

- 路由守卫白名单：`src/permission.ts`
- 登录页与社交回调：`src/views/Login/Login.vue`、`src/views/Login/SocialLogin.vue`
- SSO 授权页组件：`src/views/Login/components/SSOLogin.vue`
- 路由定义（含 `/sso`、`/social-login`）：`src/router/modules/remaining.ts`
- 登录 API：`src/api/login/index.ts`

### 2.3 后端（`/Users/ray/Documents/qx-cloud`）

- 认证控制器：`.../controller/admin/auth/AuthController.java`
- OAuth2 开放端点：`.../controller/admin/oauth2/OAuth2OpenController.java`
- OAuth2 客户端管理：`.../controller/admin/oauth2/OAuth2ClientController.java`
- 角色/部门接口：`.../controller/admin/permission/RoleController.java`、`.../controller/admin/dept/DeptController.java`
- XXL-Job 范式样例：`.../job/demo/DemoJob.java`

---

## 3. 关键前置结论（必须先统一）

1. DataEase 的 OIDC 需要标准 OIDC 能力（Discovery、OIDC claims 等）。
2. 当前 qx-cloud 已有 OAuth2，但未确认具备完整 OIDC Discovery 能力。
3. 因此 B1 推荐采用：**引入标准 OIDC IdP（建议 Keycloak）**，让 Web/App/DataEase 同时接入该 IdP。
4. qx-cloud 保留现有业务 API 授权，并新增“用户/组织/角色同步到 DataEase”的治理能力。

> 如果后续确认 qx-cloud 可直接提供完整 OIDC Provider 能力，可将 Keycloak 替换为 yudao 直连。

---

## 4. 总体架构

```mermaid
flowchart TD
  user[User] --> webApp[WebOrApp]
  webApp --> idp[OIDC_IdP]
  idp --> webApp
  webApp --> yudaoApi[YudaoBackend]
  yudaoApi --> dataease[DataEase]
  yudaoApi --> syncJob[DataEaseSyncJob]
  syncJob --> dataease
  dataease --> webApp
```

---

## 5. 本地部署（DataEase + OIDC）

## 5.1 DataEase 本地部署

> 目标：先在本地跑通 DataEase，再做 SSO 联调。

### 方式 A（推荐，macOS + Docker Desktop）

本方案为当前联调验证可用的稳定路径：**直接在宿主机使用 `docker compose` 启动**，避免在临时 Linux 容器中依赖 `systemctl/dectl`。

1) 前置检查

```bash
docker version
docker compose version
docker ps
```

2) 获取安装包（建议使用 GitHub Token，避免匿名 API 限流）

```bash
export GH_TOKEN='你的github_pat'
LATEST="$(
  curl -fsSL \
    -H "Authorization: Bearer ${GH_TOKEN}" \
    -H "Accept: application/vnd.github+json" \
    "https://api.github.com/repos/dataease/dataease/releases?per_page=50" \
  | python3 -c 'import sys,json,re; a=json.load(sys.stdin); print(next(x["name"] for x in a if (not x.get("prerelease")) and re.match(r"^v2\.\d+\.\d+$", x["name"])))'
)"
echo "LATEST=${LATEST}"
```

```bash
installer="dataease-online-installer-${LATEST}-ce.tar.gz"
url="https://github.com/dataease/dataease/releases/download/${LATEST}/${installer}"
curl -4 --http1.1 -fL --retry 8 --retry-delay 3 --retry-all-errors "$url" -o "/tmp/${installer}"
```

3) 解压到用户目录并配置 `DE_BASE`

```bash
rm -rf ~/dataease2.0
mkdir -p ~/dataease2.0
tar zxvf "/tmp/${installer}" -C /tmp
cp -R "/tmp/${installer%.tar.gz}/dataease/." ~/dataease2.0/
sed -i '' "s#^DE_BASE=.*#DE_BASE=/Users/${USER}#" ~/dataease2.0/.env
```

4) 启动 DataEase（CE）

```bash
cd ~/dataease2.0
docker compose -f docker-compose.yml -f docker-compose-mysql.yml up -d
```

5) 启动验证

```bash
docker compose -f docker-compose.yml -f docker-compose-mysql.yml ps
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -Ei "dataease|mysql-de|8100|9080"
curl -I http://localhost:8100
```

默认账号（按官方 README）：`admin / DataEase@123456`

### 方式 B（Linux VM）

- 若网络策略、文件共享策略导致 Docker Desktop 本地挂载受限，建议切换 Linux VM 执行官方脚本。
- 生产建议部署在独立 Linux 节点，不与业务主库同机。

## 5.2 嵌入/统一访问配置

编辑 DataEase 配置：

`~/dataease2.0/conf/application.yml`

必须配置 `origin-list`（多个地址逗号分隔），例如：

```yaml
dataease:
  origin-list: http://localhost:48080,http://localhost:5173,http://localhost:8081
```

说明：

- `origin-list` 需要覆盖本地前端真实来源地址（协议 + 域名 + 端口）
- 多个地址使用英文逗号分隔
- 如你通过模板变量管理，也可同步更新 `~/dataease2.0/.env` 中的 `DE_ORIGIN_LIST`

重启：

```bash
cd ~/dataease2.0
docker compose -f docker-compose.yml -f docker-compose-mysql.yml restart
```

## 5.3 端口与版本说明

- 本地 CE 默认登录入口通常为 `8100`（本地联调先以 `8100` 验证）。
- DataEase 嵌入/企业链路常见 `9080`（APISIX / 企业链路）。
- B1 OIDC 需要企业版能力（认证设置中的 OIDC）。

## 5.4 本地健康检查

```bash
curl -I http://localhost:8100
```

浏览器检查项：

- 能打开登录页
- 能进入系统设置
- 能看到认证设置（OIDC）
- 能看到嵌入式管理（后续可选）

联调脚本（Web 仓库）：

```bash
DE_BASE_URL=http://localhost:8100 pnpm run smoke:dataease
```

如需继续验证 yudao 保护接口，设置 `ACCESS_TOKEN`：

```bash
DE_BASE_URL=http://localhost:8100 \
YUDAO_BASE_URL=http://localhost:48081 \
ACCESS_TOKEN=你的token \
./scripts/dataease/local-smoke.sh
```

## 5.5 常见问题与快速修复

- `mounts denied: path ... is not shared`：优先将运行目录放在 `/Users/<用户名>/...`，并保证 `DE_BASE` 指向 `/Users/<用户名>`。
- `quick_start_v2.sh` 获取版本失败：常见为 GitHub API 匿名限流，改为带 token 获取 release 后直接下载 installer。
- `systemctl: command not found`：说明在容器里跑了主机安装流程；macOS 建议直接宿主机 `docker compose` 启动。
- `curl localhost:8100` 初期连接失败：容器处于 `health: starting`，等待 30~90 秒后重试。

## 5.6 EE 离线重部署（Docker）

适用场景：已部署 CE，需要改为 EE（企业/嵌入式）并导入离线 license。

### 5.6.1 准备离线包与授权文件

示例路径（按你的本机）：

- 离线安装包：`/Users/ray/Downloads/dataease-offline-installer-v2.10.19-arm64-ee.tar.gz`
- License 文件：`/Users/ray/Downloads/大连乾行科技有限公司-DataEase+嵌入式版+V2-DET0046098A-2026-02-28.key`

### 5.6.2 停服务并备份现有目录

```bash
cd ~/dataease2.0
docker compose -f docker-compose.yml -f docker-compose-mysql.yml down --remove-orphans
cd ~
mv dataease2.0 "dataease2.0.ce.bak-$(date +%Y%m%d-%H%M%S)"
```

### 5.6.3 重新解包 EE 目录并设置运行参数

```bash
mkdir -p ~/dataease2.0
rm -rf /tmp/dataease-offline-installer-v2.10.19-arm64-ee
tar -xzf /Users/ray/Downloads/dataease-offline-installer-v2.10.19-arm64-ee.tar.gz -C /tmp
cp -R /tmp/dataease-offline-installer-v2.10.19-arm64-ee/dataease/. ~/dataease2.0/
```

```bash
sed -i '' "s#^DE_BASE=.*#DE_BASE=/Users/${USER}#" ~/dataease2.0/.env
sed -i '' "s#^DE_INSTALL_MODE=.*#DE_INSTALL_MODE=enterprise#" ~/dataease2.0/.env
cp /Users/ray/Downloads/大连乾行科技有限公司-DataEase+嵌入式版+V2-DET0046098A-2026-02-28.key ~/dataease2.0/conf/license.key
```

### 5.6.4 导入离线镜像并启动

```bash
cd /tmp/dataease-offline-installer-v2.10.19-arm64-ee/images
for f in *.tar.gz; do
  docker load -i "$f"
done
```

```bash
cd ~/dataease2.0
docker compose -f docker-compose.yml -f docker-compose-mysql.yml up -d
docker compose -f docker-compose.yml -f docker-compose-mysql.yml ps
```

### 5.6.5 验证与激活

```bash
curl -I http://localhost:8100
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -Ei "dataease|mysql-de|8100|9080"
```

- 浏览器访问：`http://localhost:8100`
- 登录后在「系统设置 -> 授权/许可证」确认企业版已激活
- 若未自动识别，手动上传同一份 `.key` 文件

### 5.6.6 回滚到 CE（可选）

```bash
cd ~/dataease2.0
docker compose -f docker-compose.yml -f docker-compose-mysql.yml down --remove-orphans
cd ~
rm -rf dataease2.0
mv dataease2.0.ce.bak-<timestamp> dataease2.0
cd ~/dataease2.0
docker compose -f docker-compose.yml -f docker-compose-mysql.yml up -d
```

---

## 6. OIDC 统一认证实施（B1 主线）

## 6.1 IdP（建议 Keycloak）准备

创建 Realm：`yudao-dev`

创建 3 个 Client：

- `yudao-web`
- `yudao-app`
- `dataease`

建议 scope/claims（至少）：

- `openid`
- `profile`
- `email`
- 自定义 claims：`username`、`deptId`、`roles`

## 6.2 DataEase OIDC 配置

DataEase 控制台路径：

`系统设置 -> 认证设置 -> OIDC`

配置项：

- Discovery URL：`https://<idp>/realms/yudao-dev/.well-known/openid-configuration`
- Client ID：`dataease`
- Client Secret：`<secret>`
- Scope：`openid,profile,email`
- Redirect URI：按 DataEase 页面实际回调地址填写
- Use PKCE：按 IdP 与客户端类型决定（Web 建议开启）

连接测试成功后保存，并设置默认登录策略（按组织决定是否仅 OIDC）。

---

## 7. qx-cloud 改造（治理与同步）

> B1 下后端重点不在“再造登录”，而在“平台治理编排”。

## 7.1 新增模块建议

建议放在：

`yudao-module-system/yudao-module-system-server/src/main/java/cn/iocoder/yudao/module/system/`

新增包结构：

- `service/dataease/`
- `controller/admin/dataease/`
- `job/dataease/`
- `dal/dataobject/dataease/`（如需要）
- `dal/mysql/dataease/`（如需要）

## 7.2 新增配置项

建议新增配置类：`DataEaseProperties`

配置示例（`application-local.yaml`）：

```yaml
yudao:
  dataease:
    base-url: http://localhost:9080
    api-key: xxx
    org-default-id: 1
    sync:
      enabled: true
      cron: "0 0/10 * * * ?"
```

## 7.3 新增服务接口（建议）

`DataEaseSyncService`：

- `syncDeptTree()`
- `syncRoles()`
- `syncUsers()`
- `disableOrArchiveUsers(List<Long> userIds)`
- `fullSync()`

`DataEaseAuditService`：

- `recordLoginBridge(...)`
- `recordSyncResult(...)`

## 7.4 新增定时任务

参考现有 `DemoJob` 样式，新增：

`job/dataease/DataEaseFullSyncJob.java`

```java
@Component
public class DataEaseFullSyncJob {
    @XxlJob("dataEaseFullSyncJob")
    @TenantJob
    public void execute() {
        // 调用 DataEaseSyncService.fullSync()
    }
}
```

## 7.5 权限映射策略（必须固化）

建议映射表（示例）：

| yudao 角色 | DataEase 角色 | 权限范围 |
|---|---|---|
| 超级管理员（现有 super_admin） | PlatformAdmin | 全部模块 |
| 数据平台管理员 | PlatformAdmin | 全部模块 |
| 数据管理员 | DataAdmin | 数据源/数据集/发布 |
| 分析师 | Analyst | 设计器 + 仪表板维护 |
| 业务经理 | ViewerManager | 指定组织查看 |
| 普通员工 | Viewer | 只读查看 |

部门同步规则：

- yudao `dept.id` -> DataEase 组织节点 ID（维护映射表）
- 调岗触发组织迁移
- 离职触发禁用 + 会话失效

## 7.6 新增管理接口（建议）

`/system/dataease/sync/full`：手动全量同步  
`/system/dataease/sync/increment`：手动增量同步  
`/system/dataease/mapping/check`：映射一致性检查

---

## 8. Web 改造（`qx-ui-admin-vue3`）

## 8.1 新增入口与回调页面

建议新增：

- `src/views/dataease/Entry.vue`
- `src/views/dataease/Callback.vue`

用途：

- `Entry.vue`：作为“分析平台”菜单入口，触发 OIDC 登录或直达 DataEase。
- `Callback.vue`：处理 OIDC 回调状态并跳转目标页。

## 8.2 路由调整

文件：`src/router/modules/remaining.ts`

新增路由：

- `/dataease-entry`
- `/dataease-callback`

文件：`src/permission.ts`

- 将上述回调页加入白名单（避免未登录重定向循环）。

## 8.3 菜单权限点

后端菜单建议增加：

- `system:dataease:access`
- `system:dataease:sync`（仅同步管理角色需要）

前端菜单只在有 `system:dataease:access` 时显示“分析平台”。

## 8.4 与现有登录体系协同

复用现有 token 工具：`src/utils/auth.ts`。  
复用登录 API 层：`src/api/login/index.ts`（如需新增 DataEase 相关 API，建议建 `src/api/dataease/index.ts`）。

---

## 9. App 改造（`qx-ui-admin-app`）

## 9.1 登录入口落地

文件：`app/login.tsx`

- 当前 `handleWechatLogin` 为占位，需要替换为真实 SSO 发起流程。
- 推荐新增 `handleOidcLogin`，并在按钮点击中调用。

## 9.2 回调处理

依托现有 `app.config.js`：

- `scheme = qxuiadminapp`

新增深链回调解析逻辑：

- 成功回调后调用 `saveAuth(...)`
- 继续调用 `getUserProfile()` + `setCachedUserProfile()`
- `router.replace('/(tabs)')`

## 9.3 Tab 与角色控制

文件：`app/(tabs)/_layout.tsx`

新增策略：

- 管理岗/分析岗显示“分析平台（或报表）”入口
- 普通员工隐藏入口
- 默认路由按角色分流（管理岗可默认进分析入口）

## 9.4 App 打开 DataEase

建议先走内嵌 H5 页面（WebView）：

- 新增页：`app/(tabs)/analytics.tsx`（或业务命名）
- 页面仅承载 DataEase 入口 URL（OIDC 会话下免登）

---

## 10. DataEase 全功能开放策略（分层上线）

避免一次性全员放开所有模块，建议按角色分层：

- 阶段 1：Viewer（只读）
- 阶段 2：Analyst（仪表板与图表设计）
- 阶段 3：DataAdmin（数据源与数据集）
- 阶段 4：PlatformAdmin（系统配置与认证）

---

## 11. 测试计划（可直接执行）

## 11.1 联调前检查

- DataEase 可访问（9080）
- OIDC Discovery 地址可访问
- Web/App 回调地址已在 IdP client 白名单
- 服务端时间同步（NTP）

## 11.2 功能用例

1. Web 登录后进入分析平台免登录  
2. App 登录后进入分析平台免登录  
3. 角色切换后权限生效（新增/移除菜单与 DataEase 操作权限）  
4. 离职用户无法继续访问 DataEase  
5. 数据管理员可维护数据源，普通员工不可见该菜单  

## 11.3 安全用例

1. token 过期自动跳转重新认证  
2. 回调参数篡改校验失败  
3. 非授权 redirect_uri 被拒绝  
4. 白名单外来源访问被拒绝（origin-list 验证）  

## 11.4 观测指标

- OIDC 登录成功率
- 首次进入 DataEase 耗时
- 同步任务成功率与耗时
- 权限拒绝事件数（403）

---

## 12. 常见故障与处理

1. 域名匹配错误 / 白屏  
   - 检查 `origin-list` 是否包含实际访问域名与端口。

2. 401 / 400 / token claim 时间异常  
   - 检查服务器时间漂移，确保 NTP 同步。

3. 循环跳转登录  
   - 检查回调路由是否加入白名单（Web `src/permission.ts`）。

4. App 回调不生效  
   - 检查 `scheme` 配置与回调 URI 完全一致。

---

## 13. 灰度与回滚

## 13.1 灰度顺序

1. 仅管理员开放（10 人以内）  
2. 分析师小组开放  
3. 管理岗全面开放  
4. 逐步扩展到业务查看角色  

## 13.2 回滚策略

- 关闭前端“分析平台”菜单入口权限点 `analytics:platform:enter`
- DataEase 侧临时关闭 OIDC 默认入口（恢复本地登录）
- 停止同步任务（`dataEaseFullSyncJob`）
- 保留日志用于问题复盘

---

## 14. 执行清单（按日）

Day 1-2：

- DataEase 本地部署
- OIDC IdP 基础配置
- DataEase OIDC 打通

Day 3-5：

- Web 入口/回调页改造
- App SSO 入口与回调改造

Day 6-8：

- qx-cloud 同步服务 + 定时任务
- 角色映射与权限回归

Day 9-10：

- 联合测试、安全测试、灰度上线

---

## 15. 三端改造明细（文件级执行清单）

## 15.1 App（`/Users/ray/Documents/qx-ui-admin-app`）

必改文件：

- `app/login.tsx`
  - 将 `handleWechatLogin` 从占位替换为实际 OIDC 发起逻辑（已实现）
  - 增加回调错误处理（取消授权、state/nonce 不匹配、code 失效）（已实现）
- `src/services/auth.ts`
  - 新增 `getOidcAuthorizeUrl()`（如果由后端编排）
  - 新增 `oidcLoginByCode()`（回调换取业务 accessToken）
- `app/(tabs)/_layout.tsx`
  - 基于 `getCachedUserProfile()?.roles` 实现“分析平台”Tab 动态显示
  - 按角色动态决定 `initialRouteName`
- `app.config.js`
  - 核对 `scheme` 与 OIDC 回调 URI 一致
  - 若需 Universal Links，补齐 `associatedDomains`

建议新增文件：

- `app/oidc-callback.tsx`（或合并到现有登录页）
- `src/services/dataease.ts`（平台入口地址、心跳、可见菜单缓存）

## 15.2 Web（`/Users/ray/Documents/qx-ui-admin-vue3`）

必改文件：

- `src/router/modules/remaining.ts`
  - 新增 `/dataease-entry`、`/dataease-callback` 路由
- `src/permission.ts`
  - 回调路由加入白名单，防止重定向死循环
- `src/api/login/index.ts`
  - 增加 DataEase/SSO 编排相关 API（或新建 `src/api/dataease/index.ts`）
- `src/views/Login/Login.vue`
  - 在 SSO 场景下跳转策略与回调参数保持一致

建议新增文件：

- `src/views/dataease/Entry.vue`
- `src/views/dataease/Callback.vue`

## 15.3 后端（`/Users/ray/Documents/qx-cloud`）

建议新增文件（最小集）：

- `.../controller/admin/dataease/DataEaseSyncController.java`
- `.../service/dataease/DataEaseSyncService.java`
- `.../service/dataease/impl/DataEaseSyncServiceImpl.java`
- `.../job/dataease/DataEaseFullSyncJob.java`
- `.../config/DataEaseProperties.java`

建议复用现有服务：

- 用户：`AdminUserService`
- 角色：`RoleService`
- 部门：`DeptService`
- 权限分配：`PermissionService`

## 15.4 数据库建议（后端）

建议新增三张表（若不走纯内存映射）：

- `system_dataease_org_mapping`（yudao_dept_id -> dataease_org_id）
- `system_dataease_role_mapping`（yudao_role_id -> dataease_role_id）
- `system_dataease_sync_log`（同步批次日志）

---

## 16. 接口契约（建议直接按此落地）

## 16.1 后端新增 API（对 Web/App）

### `POST /system/dataease/oidc/authorize-url`

请求：

```json
{
  "platform": "web",
  "redirectUri": "https://admin.example.com/dataease-callback"
}
```

响应：

```json
{
  "code": 0,
  "data": {
    "authorizeUrl": "https://idp.example.com/realms/yudao-dev/protocol/openid-connect/auth?...",
    "state": "random-state",
    "nonce": "random-nonce"
  }
}
```

### `POST /system/dataease/oidc/callback-login`

请求：

```json
{
  "code": "oidc-code",
  "state": "state-from-storage",
  "nonce": "nonce-from-storage",
  "redirectUri": "https://admin.example.com/dataease-callback"
}
```

响应：

```json
{
  "code": 0,
  "data": {
    "accessToken": "yudao-access-token",
    "refreshToken": "yudao-refresh-token",
    "userId": 1,
    "tenantId": 1
  }
}
```

### `POST /system/dataease/sync/full`

响应：

```json
{
  "code": 0,
  "data": {
    "jobId": "sync-20260227-001",
    "deptSynced": 42,
    "roleSynced": 18,
    "userSynced": 513
  }
}
```

## 16.6 DataEase Web target 映射（已落地）

| 入口 | 路由 | target |
|---|---|---|
| 数字大屏 | `/dataease/dashboard` | `/#/panel`（DataEase 数据大屏）|
| 报表中心 | `/dataease/report` | `/#/dashboard`（DataEase 仪表板）|
| 数据集 | `/dataease/dataset` | `/#/dataset` |
| 系统配置 | `/dataease/setting` | `/#/setting` |

说明：

- 所有入口最终统一到 `/dataease/container?target=...` 容器页（iframe 内嵌模式）。
- target 在前端有 allow-list 限制，未知 target 会回退到默认入口。

## 16.7 BI 管理页面（已提供首版）

- 映射管理：`/dataease/admin/mapping`
- 同步监控：`/dataease/admin/sync`
- 访问配置：`/dataease/admin/config`
- 审计日志：`/dataease/admin/audit`

后端配套接口：

- `GET /system/dataease/admin/config`
- `GET /system/dataease/admin/sync-log/page`
- `GET /system/dataease/admin/audit-log/page`
- 映射管理 CRUD：`/system/dataease/mapping/org/*`、`/system/dataease/mapping/role/*`

## 16.2 DataEase 同步幂等规则

- 组织：按业务主键（deptId）查映射，存在则 update，不存在则 create
- 角色：按 roleCode 或 roleName+tenant 幂等
- 用户：按 username（或员工唯一号）幂等
- 删除策略：默认“禁用”而非物理删除

## 16.3 App/Web 回调安全规则

- 本地保存 `state` 与 `nonce`；回调后优先使用本地 `nonce` 回传后端校验（不依赖回调 URL 中是否携带 nonce）
- 仅允许白名单 `redirectUri`（后端 `yudao.dataease.oidc-redirect-whitelist`）
- 回调 code 一次性消费，失败需重新发起

## 16.4 第四阶段 App 增强（已实现）

- Deep Link 回跳：`qxuiadminapp://bi-callback`，回到 `/(tabs)/bi`
- 会话自愈：WebView 命中 `401/403` 或登录 URL 关键字时自动重取授权地址
- 域名白名单：限制 WebView 仅访问授权域名

建议环境变量：

- `EXPO_PUBLIC_BI_ALLOWED_HOSTS=dataease.example.com,de-gateway.example.com`
- `EXPO_PUBLIC_BI_ROLE_IDS=1,2`
- `EXPO_PUBLIC_BI_ROLE_NAMES=超级管理员,数据分析员`

## 16.5 第五阶段后端增强（已实现）

- 同步重试：`yudao.dataease.max-retries`、`yudao.dataease.retry-interval-ms`
- 同步日志落库：`system_dataease_sync_log`
- full/increment 同步均写入批次日志（请求体、响应体、状态码、错误信息、尝试次数、开始/结束时间）
- OIDC state/nonce 安全校验：`authorize-url` 生成并缓存，`callback-login` 一次性消费
- 回调白名单：`redirectUri` 必须命中 `oidc-redirect-whitelist`
- 映射检查接口：`GET /system/dataease/mapping/check`

新增 SQL：

- `sql/mysql/system_dataease_role.sql`
- `sql/mysql/system_dataease_role_rollback.sql`
- `sql/mysql/system_dataease_mapping.sql`
- `sql/mysql/system_dataease_sync_log.sql`
- `sql/mysql/system_dataease_audit_log.sql`
- `sql/mysql/system_dataease_job.sql`

建议执行顺序：

1. `system_dataease_menu.sql`
2. `system_dataease_role.sql`（创建 DataEase 角色，并按 username 绑定到用户）
3. `system_dataease_mapping.sql`（组织/角色映射表）
4. `system_dataease_sync_log.sql`
5. `system_dataease_audit_log.sql`
6. `system_dataease_job.sql`（注册到「基础设施 -> 定时任务」统一管理）
7. 重启 `system-server`，再调用 `/system/dataease/sync/full` 验证日志是否入库

配置 yudao.dataease.*（至少 enabled/base-url/api-key，并按需调重试参数）
重启 system-server
调用 /admin-api/system/dataease/sync/full
查表 system_dataease_sync_log 看是否有成功批次日志
在 /infra/job 页面统一管理 dataEaseFullSyncJob / dataEaseIncrementSyncJob（启停、改 cron、看执行日志）

角色分配说明：

- 角色会写入 `system_role`，可在「系统管理 -> 角色管理」页面直接查看与维护
- 用户分配走「系统管理 -> 用户管理 -> 分配角色」页面（推荐）
- SQL 中保留了“可选批量分配模板”（默认注释），仅用于初始化批量导入

DataEase 角色编码（yudao）：

- `dataease_platform_admin`：`system:dataease:access` + `system:dataease:sync`
- `dataease_data_admin`：`system:dataease:access` + `system:dataease:sync`
- `dataease_analyst`：`system:dataease:access`
- `dataease_viewer_manager`：`system:dataease:access`
- `dataease_viewer`：`system:dataease:access`

回滚说明（仅回滚角色）：

- 使用 `system_dataease_role_rollback.sql` 可删除 `dataease_*` 角色及其 user-role / role-menu 关联
- 不删除 DataEase 菜单、不删除定时任务、不删除同步日志

---

## 17. 官方参考

- DataEase 嵌入式概述：<https://dataease.io/docs/v2/embedded/summary/>
- DataEase 嵌入式流程：<https://dataease.io/docs/v2/embedded/process/>
- DataEase Iframe 嵌入：<https://dataease.io/docs/v2/embedded/iframe/>
- DataEase 嵌入常见问题：<https://dataease.io/docs/v2/embedded/question/>
- DataEase 单点登录：<https://dataease.io/docs/v2/embedded/sso/>
- DataEase 模拟登录：<https://dataease.io/docs/v2/embedded/simulated/>
- DataEase 移动端：<https://dataease.io/docs/v2/user_manual/app_description>
- DataEase V2 嵌入式场景指南：<https://kb.fit2cloud.com/?p=7eb9a251-8c2b-4083-a461-37ab2fe83532>

