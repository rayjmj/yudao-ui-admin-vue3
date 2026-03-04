# Yudao 当 IdP 方案：员工只登一次，无感看 DataEase 报表

## 1. 目标

- 员工用公司账号登录 **Yudao**（Web/App）一次
- 点击 BI/报表进入 **DataEase** 时，不再出现 DataEase 登录页或「会话已过期」
- 不引入 Keycloak 等新服务，不改员工现有登录方式

---

## 2. 架构与流程

```
┌─────────┐    ① 登录 Yudao      ┌──────────┐
│  员工   │ ───────────────────▶ │  Yudao   │  ← 现有登录页，不变
└────┬────┘                      └────┬─────┘
     │                                 │
     │ ② 点击 BI/报表                   │
     ▼                                 │
┌─────────┐    ③ 重定向到 Yudao 授权   │
│DataEase │ ──────────────────────────┤
│ (RP)    │ ④ 已登录→直接放行，带 code  │
└────┬────┘ ◀──────────────────────────┘
     │
     │ ⑤ 用 code 换 token，拉取 userinfo
     ▼
  看报表 ✓   （全程无 DataEase 登录）
```

**角色**：
- **Yudao = IdP（身份提供方）**：负责登录、授权、发 code/token、提供 userinfo
- **DataEase = RP（依赖方）**：信任 Yudao，用 OIDC 完成登录

---

## 3. 标准 OIDC 流程（DataEase 视角）

1. 员工在 DataEase 打开报表 → DataEase 发现未登录
2. DataEase 读取 Discovery：`/.well-known/openid-configuration`
3. 302 重定向到 `authorization_endpoint`（Yudao），带 `response_type=code`、`client_id`、`redirect_uri`、`scope=openid`、`state` 等
4. **Yudao 检查登录**：
   - 已登录 → 自动授权，302 重定向回 DataEase 的 `redirect_uri?code=xxx&state=xxx`
   - 未登录 → 跳 Yudao 登录页 → 登录后回到授权 → 再 302 回 DataEase
5. DataEase 用 `code` 调用 Yudao 的 `token_endpoint` 换 access_token
6. DataEase 用 access_token 调 Yudao 的 `userinfo_endpoint` 拿用户信息
7. DataEase 建本地会话，展示报表

---

## 4. 需在 Yudao 补齐的能力

| 能力 | 当前 Yudao | 需补充 | 说明 |
|------|------------|--------|------|
| 1. Discovery | ❌ 无 | ✓ | `GET /.well-known/openid-configuration` |
| 2. 标准 authorize | ⚠️ 非标准 | ✓ | 支持 `GET /authorize?...` 并直接 302 |
| 3. token_endpoint | ✓ 已有 | 适配 | `POST /token`，确认 client 认证方式 |
| 4. userinfo_endpoint | ⚠️ 有 `/user/get` | ✓ | 新增 OIDC 风格 `GET /userinfo` |
| 5. OAuth2 客户端 | - | ✓ | 在 Yudao 为 DataEase 创建 client |

### 4.1 现有 Yudao OAuth2 能力

- `GET /admin-api/system/oauth2/authorize?clientId=xxx`：返回 JSON，给 sso.vue 用，**不是**标准重定向
- `POST /admin-api/system/oauth2/authorize`：由 sso.vue 调用，返回重定向 URL 的 JSON
- `POST /admin-api/system/oauth2/token`：换 code 为 token
- `GET /admin-api/system/oauth2/user/get`：需 scope `user.read`，返回格式非标准 OIDC

---

## 5. 实现要点

### 5.1 Discovery 文档

路径：`GET /.well-known/openid-configuration`（或 `/admin-api/.well-known/openid-configuration`）

返回示例（以本地为例）：

```json
{
  "issuer": "http://localhost:48081/admin-api",
  "authorization_endpoint": "http://localhost:48081/admin-api/system/oauth2/authorize",
  "token_endpoint": "http://localhost:48081/admin-api/system/oauth2/token",
  "userinfo_endpoint": "http://localhost:48081/admin-api/system/oauth2/userinfo",
  "jwks_uri": "http://localhost:48081/admin-api/system/oauth2/jwks",
  "scopes_supported": ["openid", "profile", "user_info"],
  "response_types_supported": ["code"],
  "grant_types_supported": ["authorization_code", "refresh_token"]
}
```

- 建议在 Gateway 或 System 模块新增 Controller，处理 `/.well-known/openid-configuration`
- `issuer` 需与 DataEase 能访问的 Yudao 地址一致

### 5.2 标准 authorize 重定向

DataEase 会访问类似：

```
GET /admin-api/system/oauth2/authorize?
  response_type=code&
  client_id=dataease&
  redirect_uri=https://dataease.example.com/callback&
  scope=openid%20profile%20email&
  state=xxx
```

**需要**：
- 新增 `GET /authorize` 或改造现有 `GET /authorize`，支持上述 query 参数
- 未登录 → 302 到 Yudao 登录页，并在登录成功后回到本 URL 继续授权
- 已登录且 auto_approve → 直接 302 到 `redirect_uri?code=xxx&state=xxx`
- 支持 scope 包含 `openid`，并在 OAuth2 客户端中配置对应 scope 与 auto_approve

### 5.3 token_endpoint

- 已有 `POST /admin-api/system/oauth2/token`
- 需确认支持：`grant_type=authorization_code` + `code` + `redirect_uri` + Basic/body 传 `client_id`、`client_secret`
- 若 DataEase 用 PKCE，还需支持 `code_verifier`

### 5.4 userinfo 端点

- 新增 `GET /admin-api/system/oauth2/userinfo`
- 需携带 `Authorization: Bearer <access_token>`
- 根据 token 查出用户，返回 OIDC 标准 claims，例如：

```json
{
  "sub": "1",
  "name": "板桥",
  "preferred_username": "Itabashi",
  "email": "yudao@iocoder.cn"
}
```

- 可在 scope 中支持 `user_info` 或 `user.read` 等，与现有 `/user/get` 的鉴权方式对齐

### 5.5 为 DataEase 创建 OAuth2 客户端

在 `system_oauth2_client` 中新增一条（示例）：

- `client_id`: `dataease`
- `secret`: 随机生成，填到 DataEase OIDC 配置
- `redirect_uris`: `["https://dataease.example.com/callback", ...]`（按 DataEase 实际 callback 配置）
- `authorized_grant_types`: `["authorization_code"]`
- `scopes`: `["openid", "profile", "user_info"]`
- `auto_approve_scopes`: `["openid", "profile", "user_info"]`（无感授权，不弹授权页）

---

## 6. DataEase 侧配置

在 DataEase **系统设置 → 认证设置 → OIDC**：

| 配置项 | 值 |
|--------|-----|
| Discovery URL | `http://yudao.example.com/admin-api/.well-known/openid-configuration` |
| Client ID | `dataease` |
| Client Secret | 上一步生成的 secret |
| Scope | `openid profile user_info` |
| Redirect URI | DataEase 回调地址（与 Yudao 客户端 redirect_uris 一致） |

启用 OIDC 并设为默认/优先认证方式。

---

## 7. 改造范围汇总

| 模块 | 改动 |
|------|------|
| yudao-module-system | 新增 Discovery Controller、标准 authorize 重定向、OIDC userinfo |
| 数据库 | 新增 dataease 的 OAuth2 客户端记录 |
| Yudao Web/App | **无需改动** |
| DataEase | 仅配置 OIDC |

---

## 8. 与当前「DataEase 当 IdP」的对比

| 对比项 | 当前（DataEase 当 IdP） | Yudao 当 IdP |
|--------|--------------------------|--------------|
| 员工登录入口 | Yudao → 点 BI 再跳 DataEase 登录 | 只在 Yudao 登录 |
| DataEase 会话过期 | 出现 DataEase 登录页 | 重定向到 Yudao，已登录则无感 |
| App bi-callback | 处理 DataEase 回调、换 Yudao token | **可简化**：DataEase 直接走 OIDC，App 用 WebView 嵌入即可 |

当前 App 的 `bi-callback` 是：从 DataEase 拿到 code → 调 Yudao 后端换 DataEase token 再换 Yudao token。  
改为 Yudao 当 IdP 后，DataEase 与 Yudao 直接走 OIDC，App 只需用 WebView 打开 DataEase 报表链接，登录流程由 DataEase 与 Yudao 完成，无需 bi-callback 参与 OIDC 交换。

---

## 9. 实施顺序建议

1. ~~在 yudao-module-system 实现 Discovery、标准 authorize、OIDC userinfo~~ ✅ 已完成
2. ~~创建 dataease 的 OAuth2 客户端~~ ✅ 见下方 SQL
3. 执行 SQL 创建 DataEase 客户端
4. 在 DataEase 配置 OIDC 指向 Yudao，执行完整流程验证
5. 调整 App/Web 的 BI 入口（如需），使报表在 WebView 中打开

---

## 10. 已实现内容（可直接使用）

### 10.1 新增/改动文件（qx-cloud）

| 文件 | 说明 |
|------|------|
| `OAuth2OpenController.java` | 新增 Discovery、userinfo、标准 OIDC authorize 重定向 |
| `OidcDiscoveryRespVO.java` | Discovery 响应结构 |
| `OidcUserinfoRespVO.java` | OIDC userinfo 响应结构 |
| `SecurityConfiguration.java` | permit Discovery 路径 |
| `sql/mysql/system_oauth2_client_dataease.sql` | DataEase OAuth2 客户端初始化 |

### 10.2 执行 SQL

```bash
# 在 MySQL 中执行（或通过 flyway/liquibase 等迁移）
mysql -u root -p your_db < qx-cloud/sql/mysql/system_oauth2_client_dataease.sql
```

**注意**：若 DataEase 的回调地址与 SQL 中 `redirect_uris` 不一致，请在 Yudao 管理后台 **OAuth2 -> 应用管理** 中编辑 `dataease` 客户端，添加实际回调地址。

### 10.3 DataEase 认证设置

在 DataEase **系统设置 -> 认证设置 -> OIDC** 中填写：

| 配置项 | 值 |
|--------|-----|
| Discovery URL | `http://你的Yudao地址/admin-api/system/oauth2/.well-known/openid-configuration` |
| Client ID | `dataease` |
| Client Secret | `dataease-oidc-secret`（或你在 SQL 中修改后的 secret） |
| Scope | `openid profile user_info` |
| Redirect URI | 与 DataEase 实际回调地址一致（配置时会提示） |

### 10.4 验证 Discovery

```bash
curl http://localhost:48081/admin-api/system/oauth2/.well-known/openid-configuration
```

---

## 11. 正式环境一键部署脚本

可避免手动逐项配置，通过脚本一次性完成 Yudao OAuth2 客户端创建和 DataEase OIDC 配置。

### 11.1 使用方式

```bash
# 设置环境变量（按实际环境修改）
export YUDAO_DB_PASS="你的Yudao数据库密码"
export YUDAO_DB_NAME="ruoyi-vue-pro"          # Yudao 库名
export DATABASE_PASS="Password123@mysql"       # DataEase MySQL 密码
export DATABASE_NAME="dataease"                # DataEase 库名
export YUDAO_BASE_URL="http://your-yudao:48080"   # Yudao 对外地址
export DATAEASE_REDIRECT_URI="http://your-dataease:9080/oidc/callback/oidcbi/callback"
# DataEase 能访问到的 Yudao 地址（同网段或宿主机）
export DATAEASE_DISCOVERY_HOST="http://host.docker.internal:48080"  # Docker 内用

# 执行
./scripts/dataease/oidc-deploy.sh
```

### 11.2 脚本做了什么

| 步骤 | 操作 |
|------|------|
| 1 | 在 Yudao 数据库创建/更新 `dataease` OAuth2 客户端 |
| 2 | 在 DataEase 数据库写入 OIDC 配置到 `xpack_setting_authentication` |
| 3 | 提示 DataEase 启动命令（含 APISIX）|

### 11.3 前置要求

- 本机安装 `mysql` 客户端，并能连接 Yudao、DataEase 的 MySQL
- Python 3

### 11.4 DataEase 在 Docker 内时

DataEase 的 MySQL（mysql-de）通常不暴露端口，可从宿主机使用 `docker exec`：

```bash
export DATABASE_CONTAINER="mysql-de"
./scripts/dataease/oidc-deploy.sh
```
