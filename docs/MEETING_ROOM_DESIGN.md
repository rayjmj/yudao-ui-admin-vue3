# 会议室预订模块设计方案

## 1. 概述

- **App（yudao-ui-admin-app）**：会议室列表、选择日期时段预订、我的预约、取消/改签。
- **Web（yudao-ui-admin-vue3）**：在 **HR 系统** 菜单下增加 **会议室管理**（会议室资源 CRUD、可选预约记录管理）。
- **后端（yudao-cloud）**：新增会议室模块（会议室表、预约记录表、冲突校验、列表/日历接口）。

---

## 2. 后端（yudao-cloud）设计

### 2.1 模块位置与包名

- 建议模块名：`yudao-module-hr` 或 在现有模块下新增包 `meeting`
- 若暂无 HR 模块，可放在 `yudao-module-infra` 下 `meeting` 包，或新建 `yudao-module-hr`，仅含会议室与后续 HR 功能。

### 2.2 数据库表

**会议室表 `meeting_room`**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | bigint | 主键 |
| name | varchar(64) | 名称 |
| location | varchar(128) | 位置（如楼层/区域） |
| capacity | int | 容量（人数） |
| equipment | varchar(256) | 设备（投影/白板/电话等，可 JSON 或逗号分隔） |
| status | tinyint | 状态 0=禁用 1=启用 |
| sort | int | 排序 |
| tenant_id | bigint | 租户 |
| creator / create_time / updater / update_time / deleted | 标准字段 | |

**预约记录表 `meeting_booking`**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | bigint | 主键 |
| room_id | bigint | 会议室 id |
| title | varchar(128) | 会议主题 |
| booker_id | bigint | 预约人 id |
| start_time | datetime | 开始时间 |
| end_time | datetime | 结束时间 |
| repeat_type | tinyint | 重复 0=不重复 1=每天 2=每周 3=每月 |
| repeat_end_date | date | 重复结束日期（可空） |
| status | tinyint | 状态 0=已取消 1=已预约 2=已签到 3=已结束 |
| remark | varchar(512) | 备注 |
| tenant_id / creator / create_time / updater / update_time / deleted | 标准字段 | |

#### 2.2.1 建表 SQL（MySQL，与 yudao-cloud 规范一致）

在 yudao-cloud 对应库中执行（若已有同名表请勿重复执行；可按需要调整引擎、字符集、注释）。

```sql
-- ----------------------------
-- 会议室表
-- ----------------------------
CREATE TABLE IF NOT EXISTS `meeting_room` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` varchar(64) NOT NULL COMMENT '会议室名称',
  `location` varchar(128) DEFAULT NULL COMMENT '位置（如楼层/区域）',
  `capacity` int DEFAULT NULL COMMENT '容量（人数）',
  `equipment` varchar(256) DEFAULT NULL COMMENT '设备（投影/白板/电话等）',
  `status` tinyint NOT NULL DEFAULT 0 COMMENT '状态（0=禁用 1=启用）',
  `sort` int NOT NULL DEFAULT 0 COMMENT '排序',
  `remark` varchar(512) DEFAULT NULL COMMENT '备注',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  KEY `idx_tenant_id` (`tenant_id`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议室';

-- ----------------------------
-- 预约记录表
-- ----------------------------
CREATE TABLE IF NOT EXISTS `meeting_booking` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '主键',
  `room_id` bigint NOT NULL COMMENT '会议室ID',
  `title` varchar(128) NOT NULL COMMENT '会议主题',
  `booker_id` bigint NOT NULL COMMENT '预约人ID',
  `start_time` datetime NOT NULL COMMENT '开始时间',
  `end_time` datetime NOT NULL COMMENT '结束时间',
  `repeat_type` tinyint NOT NULL DEFAULT 0 COMMENT '重复类型（0=不重复 1=每天 2=每周 3=每月）',
  `repeat_end_date` date DEFAULT NULL COMMENT '重复结束日期',
  `status` tinyint NOT NULL DEFAULT 1 COMMENT '状态（0=已取消 1=已预约 2=已签到 3=已结束）',
  `remark` varchar(512) DEFAULT NULL COMMENT '备注',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  KEY `idx_tenant_id` (`tenant_id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_booker_id` (`booker_id`),
  KEY `idx_start_time` (`start_time`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='会议室预约记录';
```

### 2.3 后端 API 清单

**会议室管理（管理端 / Web）**

- `GET /meeting-room/page` 分页查询（name, location, status）
- `GET /meeting-room/list` 精简列表（不分页，用于下拉/预订页；建议优先于 simple-list）
- `GET /meeting-room/get?id=` 详情
- `POST /meeting-room/create` 创建
- `PUT /meeting-room/update` 更新
- `DELETE /meeting-room/delete?id=` 删除
- `GET /meeting-room/simple-list` 精简列表（保留兼容，建议后端统一为 /list）

**预约（App + Web）**

- `GET /meeting-booking/my-page` 我的预约分页（status, roomId, startTime, endTime）
- `GET /meeting-booking/page` 全部预约分页（管理端，可选）
- `GET /meeting-booking/get?id=` 预约详情
- `POST /meeting-booking/create` 创建预约（含冲突校验）
- `PUT /meeting-booking/update` 修改预约（含冲突校验）
- `PUT /meeting-booking/cancel?id=` 取消预约
- `GET /meeting-booking/available-slots` 可选时段查询：`roomId, date` → 返回该日已被占用的时段，前端计算可选时段；或后端直接返回可选时段列表
- `GET /meeting-booking/list-by-room` 按会议室+日期查询预订列表：`roomId, date`（可选 `date` 为当天）→ 返回该会议室在该日期的所有有效预约（含开始/结束时间、状态、主题等），用于 Web/App 展示「当前会议室预订状态与时间」。

### 2.4 预订冲突设计

**目的**：同一会议室在同一时间段内只能存在一条有效预约（状态为 已预约/已签到），创建与改签时需严格校验，避免重复占用。

**冲突判定规则**

- **有效预约**：仅统计 `status IN (1=已预约, 2=已签到)` 且未删除的预约；已取消(0)、已结束(3) 不参与冲突。
- **时间重叠**：区间 `[start_time, end_time)` 与任一条有效预约的 `[start_time, end_time)` 存在交集即视为冲突（建议采用左闭右开，避免首尾相接被误判）。
- **重复预约**：若 `repeat_type != 0`，需将当前预约按重复规则展开到具体日期，再逐段与库中该会议室的有效预约做重叠判断；与已有重复预约的展开结果也需双向校验。

**校验时机**

- **创建**：`POST /meeting-booking/create` 提交前，按上述规则校验，若有冲突返回明确错误（见下）。
- **更新**：`PUT /meeting-booking/update` 时，排除本条预约自身后，再按同一规则校验新时间段；若修改了 `room_id` 或时间，需在新 room + 新时间下做冲突校验。

**接口约定**

- 冲突时建议返回 HTTP 4xx（如 409 Conflict 或 400），业务码与文案清晰，例如：
  - `MEETING_BOOKING_CONFLICT` / 「该时间段与已有预约冲突」
  - 可选：在响应体中返回冲突的预约摘要（如 id、主题、开始/结束时间），便于前端提示「与 xxx 会议冲突」。
- 可选：提供 `GET /meeting-booking/check-conflict?roomId=&startTime=&endTime=&excludeId=`，前端在选时后先预检，再提交创建/更新。

**与 available-slots 的关系**

- `available-slots` 按「某会议室 + 某日期」返回已被占用时段或可选时段，前端可用于禁用冲突时间段、高亮已占用的 slot；冲突校验仍以服务端 create/update 时的最终校验为准，防止并发或篡改。

### 2.5 菜单 SQL（HR 系统 + 会议室管理 + 会议室预订）

完整 SQL 见：`sql/mysql/meeting_room.sql`。若已存在旧「预约记录」菜单，执行迁移：`sql/mysql/meeting_room_menu_migration.sql`。

**菜单层级**：会议室管理、会议室预订 作为 **HR 系统** 一级菜单（path=`/hr`）下的子菜单，不单独创建「人力资源」菜单。

- **会议室管理**：path `meeting/meeting-room`，组件 `hr/meetingRoom/index`
- **会议室预订**：path `meeting/booking`，组件 `hr/meeting/index`（Tab：会议室 | 我的预约）

---

## 3. Web 端（yudao-ui-admin-vue3）

### 3.1 菜单位置与层级

- **HR 系统**（一级）→ **会议室**（二级目录）→ 两个子菜单：
  - **会议室管理**：会议室资源 CRUD。
  - **会议室预订**：预订会议 + 预约记录合并为一页，Tab 切换「会议室」「我的预约」。
- 路由：`/hr/meeting/meeting-room`（会议室管理）、`/hr/meeting/booking`（会议室预订）。

### 3.2 页面划分与交互

| 页面 | 路径 | 说明 |
|------|------|------|
| **会议室管理** | `/hr/meeting/meeting-room` | 一个页面：会议室列表（查询）+ 新增/编辑（弹窗）+ 删除。权限：hr:meeting-room:query/create/update/delete。 |
| **会议室预订** | `/hr/meeting/booking` | 合并页面：**Tab「会议室」**— 日期选择（周视图）、预订状态图例（已预定/审核中/我的预定）、会议室列表（含 8:00–23:00 时间轴、可容纳人数、「立即预定」按钮）；**Tab「我的预约」**— 本人预约列表、取消。不展示公司名称、无标签等行。 |

### 3.3 路由与组件

- **会议室管理**：`views/hr/meetingRoom/index.vue`（列表）+ `MeetingRoomForm.vue`（弹窗）。
- **会议室预订**：`views/hr/meeting/index.vue`（唯一入口：会议室 Tab + 我的预约 Tab，按截图风格设计，无公司名称、无标签行）。

### 3.4 页面功能与人机交互

- **会议室管理**：表格（编号、名称、位置、容量、设备、状态、排序、创建时间、操作）；搜索（名称、位置、状态）；新增/编辑/删除。
- **会议室预订**（合并页）：
  - **Tab「会议室」**：顶部月年 + 周日历选择；图例（已预定灰、审核中橙、我的预定主题色）；会议室卡片（名称、可容纳人数、时间轴占用条、立即预定按钮）；点击立即预定打开弹窗（主题、日期、时间、备注），提交成功后刷新时间轴与我的预约。
  - **Tab「我的预约」**：表格（会议室、主题、开始/结束时间、状态、取消操作）；分页。

### 3.5 Web 端：会议室预订状态与时间展示

- **会议室列表/管理页**：在会议室列表中或行展开处，支持展示「当前/所选日期」该会议室的预订状态与时间。可调用 `GET /meeting-booking/list-by-room?roomId=&date=`（date 默认当天），展示该会议室当日每条预约的 **开始时间、结束时间、状态（已预约/已签到/已结束）、会议主题**（可选预约人），便于管理员一眼看到占用情况。
- **会议室预订页**：选择会议室和日期后，在时间选择前/旁展示该会议室该日期的 **已占用时段**（开始～结束时间 + 主题或状态），来源同上接口或 `available-slots`；选时控件上可禁用已占用时段，减少提交冲突。
- **预约记录页**：列表/日历中每条记录明确展示 **会议室名、开始时间、结束时间、状态**，与 2.3 接口字段一致即可。

### 3.6 前端 API

- **会议室**：`src/api/hr/meetingRoom/index.ts`，封装 getPage、getSimpleList、get、create、update、delete（请求路径与后端约定一致，如 `/meeting/room/*` 或 `/meeting-room/*`）。
- **预约记录**：`src/api/hr/meetingBooking/index.ts`，封装 getPage、get、create、update、cancel（路径 `/meeting-booking/*`），与后端 2.3 一致。

---

## 4. App 端（yudao-ui-admin-app）

**设计原则**：与 Web 端保持统一风格，合并预订会议与预约记录为一页，**不展示公司名称、无标签** 等行。

### 4.1 入口

- 工作台「会议室」→ 进入会议室模块（如 `router.push('/meeting')` 或 `/meeting-room`）。

### 4.2 页面结构（与 Web 端类似风格）

1. **会议室预订（合并页）** `app/meeting/index.tsx`  
   - Tab「会议室」：顶部日期选择（月年 + 周日历）；预订状态图例（已预定/审核中/我的预定）；会议室列表（名称、可容纳人数、8:00–23:00 时间轴、立即预定按钮）。  
   - Tab「我的预约」：本人预约列表，支持取消、改签。  
   - 调用 `GET /meeting-room/simple-list`、`GET /meeting-booking/list-by-room` 展示时间轴；调用 `GET /meeting-booking/my-page` 展示我的预约。  
   - **不展示**：公司名称、无标签 等行。

2. **预订弹窗/页** `app/meeting/book.tsx` 或弹窗内嵌  
   - 参数：`roomId`（从列表进入带 room）。  
   - 选择日期、开始/结束时间；会议主题、备注。  
   - 调用 `list-by-room` 展示已占用时段，时间选择器禁用已占用时段。  
   - 提交 `POST /meeting-booking/create`，成功后刷新会议室 Tab 与我的预约 Tab。

### 4.3 导航与返回

- 会议室列表顶部：返回键 → 返回工作台（与申请/统计一致：`router.replace('/(tabs)/workbench')`）。
- 我的预约、预订页：返回键 → 上一页或会议室列表。

### 4.4 接口封装

- `src/services/meeting/room.ts`：simple-list、get（若 App 需详情）。
- `src/services/meeting/booking.ts`：my-page、get、create、update、cancel、available-slots、**list-by-room**（按会议室+日期查预订列表，用于展示当前会议室预订状态与开始/结束时间）。

---

## 5. 实现顺序建议

1. **后端**：建表、会议室 CRUD、预约 create/update/cancel、**预订冲突设计（2.4）**（创建/更新时冲突校验、重复预约展开校验）、my-page、simple-list、available-slots（可选）、**list-by-room**（按会议室+日期返回预订列表，供 Web/App 展示状态与时间）。  
2. **Web**：hr 下会议室管理（API + 列表 + 表单 + 路由），**会议室列表/预订页展示当前会议室预订状态与开始结束时间（3.5）**，预约记录与会议室预订页时间选择与已占用时段联动；菜单 SQL 在 yudao-cloud 执行。  
3. **App**：会议室列表（含今日预订状态与时间）、预订页（选日后展示该会议室该日已占时段与时间）、我的预约（列表展示开始/结束时间与状态），工作台「会议室」跳转。

---

## 6. 已修复的问题

### ✅ 后端时间序列化问题（已修复）

**原问题**：创建会议预约时，`start_time` 和 `end_time` 字段存储为 Unix 纪元时间（`1970-01-01 08:00:00`）。

**根本原因**：**infra 模块**的 VO 类缺少 `@JsonFormat` 注解，导致 JSON 序列化/反序列化失败。

**修复方案**：在 infra 模块的 VO 类中添加 `@JsonFormat` 注解

**修复详情**：见 [BACKEND_FIX_INFRA.md](./BACKEND_FIX_INFRA.md)

**关键修复点**：
- ✅ `MeetingBookingSaveReqVO` - 添加 `@JsonFormat` 注解（Request）
- ✅ `MeetingBookingRespVO` - 添加 `@JsonFormat` 注解（Response）
- ✅ `MeetingBookingListByRoomRespVO` - 添加 `@JsonFormat` 注解（Response）
- ✅ DO 实体类已经正确使用 `LocalDateTime` 类型（无需修改）

**正确的后端模块**：`yudao-module-**infra**`（不是 system 模块）

**验证步骤**：
1. 重启 infra 模块服务：`/Users/ray/Documents/yudao-cloud`
2. 确保 SQL 已执行：`sql/mysql/meeting_room.sql`
3. 测试创建预约，查看数据库 `start_time` 和 `end_time` 字段
4. 前端"我的预约" tab 应显示正确时间

---

## 7. App端实现

### 7.1 已实现功能

✅ **App端页面**：`src/views/hr/meeting/app.vue`

**主要特性**：
- 标准App导航栏（带返回按钮）
- 移动端优化布局
- 触摸友好的交互设计
- 响应式日期选择器
- 会议室时间轴展示
- 我的预约列表
- 移动端适配的弹窗

**路由配置**：
- 路径：`/hr/meeting/app`
- 组件：`HrMeetingApp`
- 图标：`ep:mobile`

### 7.2 设计特点

1. **导航栏统一**：使用标准的44px高度导航栏，左侧返回按钮，居中标题
2. **布局适配**：
   - 12px外边距
   - 圆角卡片设计（12px圆角）
   - 触摸友好的按钮大小（最小44px高度）
3. **交互优化**：
   - 点击时间段显示详情弹窗
   - 移动端分页控件
   - 下拉刷新支持
4. **视觉一致**：
   - 主题色：#409eff（Element Plus默认蓝色）
   - 卡片阴影：`0 2px 4px rgba(0, 0, 0, 0.05)`
   - 圆角统一：12px（大卡片）、8px（小元素）

---

## 8. 可选扩展

- 预约审批：预约记录增加审批状态，关联 BPM 或简单审批字段。  
- 签到/抢占：预约状态增加「已签到」；开始后 N 分钟未签到可释放或被抢占（后端定时或接口）。  
- 日历视图：Web/App 预约列表支持按日/周日历展示。
- App端下拉刷新：集成移动端下拉刷新组件
- App端推送通知：会议开始前推送提醒
