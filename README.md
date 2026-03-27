# 芋道管理后台（Vue3 Web 前端）

基于 **Vue 3 + Vite + Element Plus + TypeScript** 的企业管理后台前端，与 [yudao-cloud](https://github.com/YunaiV/ruoyi-vue-pro) 后端对接。涵盖系统管理、BPM 审批工作流、考勤、IM 即时通讯、会议、CRM、ERP、AI 大模型、数据报表等功能模块。

---

## 项目概况

| 指标 | 数值 |
|------|------|
| 源码文件数 | ~1,135 个（.vue/.ts/.js） |
| 代码行数 | ~200,000 行 |
| 框架 | Vue 3.5 + Vite 5 + Element Plus 2.11 |
| 语言 | TypeScript 5.3 |
| 国际化 | 中文 / 英文 / 日文 |
| 版本 | 2025.10-snapshot |

---

## 技术栈

| 分类 | 技术 |
|------|------|
| **框架** | Vue 3.5、Vite 5.1 |
| **UI 库** | Element Plus 2.11 |
| **状态管理** | Pinia（持久化：pinia-plugin-persistedstate） |
| **路由** | Vue Router 4 |
| **HTTP** | Axios 1.9 |
| **图表** | ECharts 5 |
| **富文本** | WangEditor Next |
| **工作流设计** | BPMN.js（流程建模）、form-create（表单设计） |
| **CSS** | UnoCSS、SCSS |
| **国际化** | vue-i18n 9 |
| **代码规范** | ESLint + Prettier + Stylelint + lint-staged |
| **音视频** | LiveKit Client（在线会议） |
| **BI 报表** | DataEase 嵌入式集成、积木报表（JimuReport）、GoView |
| **AI** | 大模型对话、图片生成、知识库、思维导图、写作、音乐、工作流 |

---

## 功能模块

### 系统管理（`views/system/`）

| 模块 | 说明 |
|------|------|
| 用户管理 | 账号 CRUD、角色分配、部门归属 |
| 角色管理 | 角色权限配置、数据权限 |
| 菜单管理 | 菜单树维护、按钮级权限 |
| 部门管理 | 组织架构树 |
| 岗位管理 | 职位维护 |
| 字典管理 | 数据字典类型与数据 |
| 租户管理 | 多租户、租户套餐 |
| 通知公告 | 系统通知 |
| 站内信 | 消息通知、消息模板 |
| 邮件管理 | 邮件账号、模板、日志 |
| 短信管理 | 短信渠道、模板、日志 |
| OAuth2 | 客户端管理、Token 管理 |
| 操作日志 | 操作审计 |
| 登录日志 | 登录审计 |
| 社交登录 | 第三方登录配置 |
| 区域管理 | 省市区数据 |
| 用户协议 | 协议/隐私政策维护 |

### BPM 审批工作流（`views/bpm/`）

| 模块 | 说明 |
|------|------|
| 流程模型 | BPMN 可视化设计、Simple 简易设计 |
| 流程表单 | 拖拽式表单设计器（form-create） |
| 流程分类 | 审批分组管理 |
| 流程实例 | 发起审批、审批详情、流程图 |
| 待办/已办 | 任务列表、审批操作 |
| 流程表达式 | 条件表达式管理 |
| 流程监听器 | 事件监听器配置 |
| 用户组 | 审批人组 |
| OA 请假 | 示例：请假审批流程 |

### HR 人事（`views/hr/`）

| 模块 | 说明 |
|------|------|
| 考勤管理 | 考勤组、排班、打卡规则、考勤统计 |
| 公告管理 | 企业公告发布 |
| 新闻管理 | 企业新闻发布 |
| 会议管理 | 会议室预订、在线会议 |

### IM 即时通讯（`views/im/`）

后台管理端的 IM 配置与管理。

### AI 大模型（`views/ai/`）

| 模块 | 说明 |
|------|------|
| AI 对话 | 多模型对话（GPT/Claude/通义/文心等） |
| AI 绘图 | 文生图、图生图 |
| AI 知识库 | 文档上传、向量检索、知识问答 |
| AI 思维导图 | AI 生成思维导图 |
| AI 写作 | AI 辅助写作 |
| AI 音乐 | AI 生成音乐 |
| AI 工作流 | 自定义 AI 工作流编排 |
| 模型管理 | API Key、模型配置 |

### CRM 客户关系管理（`views/crm/`）

| 模块 | 说明 |
|------|------|
| 线索管理 | 销售线索 |
| 客户管理 | 客户信息、跟进记录 |
| 联系人 | 客户联系人 |
| 商机管理 | 销售商机 |
| 合同管理 | 合同信息 |
| 回款管理 | 应收款、回款计划 |
| 产品管理 | 产品目录 |
| 数据统计 | CRM 数据分析 |

### ERP 进销存（`views/erp/`）

| 模块 | 说明 |
|------|------|
| 采购管理 | 采购订单、入库 |
| 销售管理 | 销售订单、出库 |
| 库存管理 | 库存查询、盘点、调拨 |
| 产品管理 | 产品信息 |
| 财务管理 | 收付款、账户 |

### 基础设施（`views/infra/`）

| 模块 | 说明 |
|------|------|
| 代码生成 | 根据数据表自动生成前后端代码 |
| 配置管理 | 系统参数配置 |
| 文件管理 | 文件上传、存储配置 |
| 定时任务 | Quartz 任务管理 |
| API 日志 | 接口访问/错误日志 |
| 数据源 | 多数据源管理 |
| Redis 监控 | Redis 信息/Key 管理 |
| 服务监控 | Java 应用监控 |
| Swagger 文档 | API 文档 |
| WebSocket | 实时通信 |
| 云盘管理 | 企业网盘文件管理 |

### 数据报表（`views/report/` + `views/dataease/`）

| 模块 | 说明 |
|------|------|
| DataEase | 嵌入式 BI 数据看板 |
| 积木报表 | JimuReport 报表设计 |
| GoView | 可视化大屏设计 |

---

## 项目结构

```
yudao-ui-admin-vue3/
├── src/
│   ├── api/                    # 后端 API 接口（按模块组织）
│   │   ├── system/             #   系统管理 API
│   │   ├── bpm/                #   BPM 审批 API
│   │   ├── ai/                 #   AI 大模型 API
│   │   ├── crm/                #   CRM API
│   │   ├── erp/                #   ERP API
│   │   ├── hr/                 #   HR（考勤/公告/会议）API
│   │   ├── infra/              #   基础设施 API
│   │   ├── attendance/         #   考勤 API
│   │   ├── dataease/           #   DataEase API
│   │   └── login/              #   登录认证 API
│   ├── views/                  # 页面视图（按模块组织）
│   │   ├── system/             #   系统管理页面
│   │   ├── bpm/                #   BPM 审批页面
│   │   ├── ai/                 #   AI 大模型页面
│   │   ├── crm/                #   CRM 页面
│   │   ├── erp/                #   ERP 页面
│   │   ├── hr/                 #   HR 页面
│   │   ├── im/                 #   IM 页面
│   │   ├── infra/              #   基础设施页面
│   │   ├── report/             #   报表页面
│   │   ├── dataease/           #   DataEase 页面
│   │   ├── Login/              #   登录页
│   │   ├── Home/               #   首页
│   │   └── Profile/            #   个人中心
│   ├── components/             # 公共组件（Dialog、Editor、DictTag 等）
│   ├── hooks/                  # 组合式函数
│   ├── store/                  # Pinia 状态管理
│   │   └── modules/            #   app、user、permission、dict、locale 等
│   ├── router/                 # 路由配置
│   │   └── modules/            #   各模块路由（按需加载）
│   ├── layout/                 # 页面布局（侧边栏、顶栏、标签页）
│   ├── locales/                # 国际化（zh-CN、en、ja）
│   ├── utils/                  # 工具函数
│   ├── plugins/                # 插件（Element Plus 等）
│   ├── directives/             # 自定义指令（权限 v-hasPermi 等）
│   ├── config/                 # 全局配置
│   ├── styles/                 # 全局样式
│   ├── types/                  # TypeScript 类型定义
│   ├── assets/                 # 静态资源
│   ├── permission.ts           # 路由守卫（权限控制）
│   ├── main.ts                 # 应用入口
│   └── App.vue                 # 根组件
├── build/                      # Vite 构建配置
├── public/                     # 公共静态资源
├── types/                      # 全局类型声明
├── scripts/                    # 工具脚本（i18n 提取等）
├── vite.config.ts              # Vite 配置
├── tsconfig.json               # TypeScript 配置
├── uno.config.ts               # UnoCSS 配置
├── prettier.config.js          # Prettier 配置
├── stylelint.config.js         # Stylelint 配置
├── postcss.config.js           # PostCSS 配置
├── .env.local                  # 本地开发环境
├── .env.dev                    # 开发环境
├── .env.test                   # 测试环境
├── .env.stage                  # 预发布环境
├── .env.prod                   # 生产环境
└── index.html                  # HTML 入口
```

---

## 环境要求

- **Node.js** >= 16（建议 18+）
- **pnpm** >= 8.6（推荐使用 pnpm 安装依赖）

---

## 安装与运行

```bash
# 1. 安装依赖
pnpm install

# 2. 启动本地开发（连接本地后端）
pnpm dev

# 3. 启动开发（连接远程 dev 服务器）
pnpm dev-server
```

默认开发端口由 `.env.local` 中的 `VITE_PORT` 指定。

---

## 环境配置

| 文件 | 用途 |
|------|------|
| `.env.local` | 本地开发（连接 localhost:48080） |
| `.env.dev` | 开发环境 |
| `.env.test` | 测试环境 |
| `.env.stage` | 预发布环境 |
| `.env.prod` | 生产环境 |

关键配置项：

```bash
VITE_BASE_URL='http://localhost:48080'   # 后端地址
VITE_API_URL=/admin-api                   # API 前缀
VITE_UPLOAD_TYPE=server                   # 文件上传方式
VITE_APP_CAPTCHA_ENABLE=false             # 验证码开关
```

---

## 构建与部署

```bash
# 本地构建
pnpm build:local

# 各环境构建
pnpm build:dev      # 开发环境
pnpm build:test     # 测试环境
pnpm build:stage    # 预发布环境
pnpm build:prod     # 生产环境

# 预览构建产物
pnpm preview
```

构建产物位于 `dist/` 目录，部署到 Nginx 或其他静态服务器即可。

---

## 代码规范

```bash
pnpm lint:eslint     # ESLint 检查与修复
pnpm lint:format     # Prettier 格式化
pnpm lint:style      # Stylelint 样式检查
```

集成 **lint-staged**，`git commit` 时自动检查改动文件。

---

## 权限控制

- **路由权限**：`src/permission.ts` 路由守卫，根据用户角色动态生成路由
- **按钮权限**：`v-hasPermi` 自定义指令，按钮级别权限控制
- **多租户**：支持 SaaS 多租户模式，租户隔离

---

## 与后端对接

- 后端地址配置在 `.env.*` 的 `VITE_BASE_URL`
- API 请求统一加 `/admin-api` 前缀
- Token 认证：登录后自动存储，请求自动携带
- 字典数据：前端缓存，`store/modules/dict.ts` 管理

---

## 参考文档

- [Vue 3 文档](https://vuejs.org/)
- [Vite 文档](https://vitejs.dev/)
- [Element Plus](https://element-plus.org/)
- [yudao-cloud 后端](https://github.com/YunaiV/ruoyi-vue-pro)
