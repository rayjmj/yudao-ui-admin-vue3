# DataEase 集成文档

DataEase 与 Web 管理后台的集成说明，包含 OIDC 单点登录、嵌入、同步与运维脚本。

## 文档索引

| 文档 | 说明 |
|------|------|
| [idp-architecture.md](./idp-architecture.md) | Yudao 当 IdP 方案：架构、OIDC 流程、实现要点 |
| [full-implementation.md](./full-implementation.md) | B1 OIDC 全量实施：部署、配置、SQL、验证 |
| [regression-checklist.md](./regression-checklist.md) | OIDC 回归检查清单 |

## 脚本索引

| 脚本 | 用途 |
|------|------|
| `scripts/dataease/embed-fix.sh` | 嵌入 40001 域名匹配错误 - 一站式修复 |
| `scripts/dataease/local-smoke.sh` | 联调冒烟检查（OIDC、mapping、callback） |
| `scripts/dataease/oidc-deploy.sh` | OIDC 一键部署（Yudao 客户端 + DataEase 配置） |
| `scripts/dataease/oidc-config.py` | DataEase OIDC 配置写入（被 oidc-deploy 调用） |
| `scripts/dataease/api-test.py` | DataEase API 测试与嵌入诊断 |
| `scripts/dataease/var-value-debug.py` | 系统变量值添加接口调试 |

## 快速开始

```bash
# 冒烟检查（需 ACCESS_TOKEN 或 LOGIN_USERNAME/LOGIN_PASSWORD）
npm run smoke:dataease

# 嵌入 40001 修复
./scripts/dataease/embed-fix.sh

# OIDC 部署（正式环境）
export YUDAO_DB_PASS=xxx YUDAO_BASE_URL=... DATAEASE_REDIRECT_URI=...
./scripts/dataease/oidc-deploy.sh
```
