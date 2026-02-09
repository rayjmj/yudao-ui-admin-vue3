# 打卡（考勤）模块完整设计方案

> 完全对齐企业微信打卡功能，覆盖 App 端 + Web 管理端 + 后端 API + 数据库设计。

---

## 一、功能全景（对齐企业微信）

```
打卡模块
├── App 端（员工使用）
│   ├── 上下班打卡（固定班制 / 弹性班制）
│   ├── 外出打卡（位置 + 备注 + 照片）
│   ├── 补卡申请（走 BPM 审批）
│   ├── 我的考勤统计（日/周/月、正常/异常明细）
│   └── 团队考勤统计（仅管理者可见）
│
├── Web 管理端（HR / 管理员使用）
│   ├── 考勤规则管理（上下班规则、打卡地点/WiFi、适用人员）
│   ├── 排班管理（固定排班 / 自定义排班 / 轮班表）
│   ├── 考勤组管理（按部门/人员分组，绑定规则）
│   ├── 打卡记录查询（全员、筛选日期/部门/人员/状态）
│   ├── 考勤统计报表（日报/月报，导出 Excel）
│   ├── 异常处理（补卡审批、考勤确认、申诉）
│   ├── 外出打卡管理（外出规则、可见范围）
│   └── 防作弊设置（虚拟定位检测、照片打卡等）
│
└── 后端（yudao-cloud 扩展）
    ├── attendance 模块（新增）
    ├── 与 system/user、system/dept 关联
    └── 与 BPM 审批联动（补卡/外出审批）
```

---

## 二、数据库设计

### 2.1 考勤组表 `bpm_attendance_group`

管理「谁用什么规则打卡」，类似企业微信的「考勤规则」。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `name` | varchar(100) | 考勤组名称（如「总部考勤」「销售外勤」） |
| `type` | tinyint | 打卡类型：1=固定班制，2=弹性班制，3=自由打卡 |
| `member_user_ids` | varchar(4096) | 适用员工 ID 列表（JSON 数组） |
| `member_dept_ids` | varchar(4096) | 适用部门 ID 列表（JSON 数组） |
| `leader_user_ids` | varchar(4096) | 考勤负责人 ID 列表（可查看团队统计） |
| `status` | tinyint | 状态：0=开启，1=关闭 |
| `remark` | varchar(500) | 备注 |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.2 班次配置表 `bpm_attendance_shift`

定义每个班次的上下班时间。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `group_id` | bigint | 所属考勤组 |
| `name` | varchar(100) | 班次名称（如「早班」「晚班」「弹性班」） |
| `check_in_time` | time | 上班打卡时间（如 09:00） |
| `check_in_start` | time | 最早可打卡时间（如 07:00） |
| `check_in_end` | time | 上班打卡截止时间（如 09:30，之后算迟到） |
| `check_out_time` | time | 下班打卡时间（如 18:00） |
| `check_out_start` | time | 最早可下班打卡时间（如 17:30） |
| `check_out_end` | time | 最晚下班打卡时间（如 23:59） |
| `late_minutes` | int | 迟到容忍分钟数（默认 0） |
| `early_minutes` | int | 早退容忍分钟数（默认 0） |
| `flexible_minutes` | int | 弹性时间（分钟），仅弹性班制有效 |
| `work_hours` | decimal(4,1) | 工作时长（小时），弹性班制按此判断 |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.3 排班表 `bpm_attendance_schedule`

某考勤组/某员工某天用哪个班次。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `group_id` | bigint | 考勤组 ID |
| `user_id` | bigint | 员工 ID |
| `schedule_date` | date | 排班日期 |
| `shift_id` | bigint | 班次 ID（0=休息） |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.4 打卡地点表 `bpm_attendance_location`

允许打卡的地理围栏。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `group_id` | bigint | 考勤组 ID |
| `name` | varchar(200) | 地点名称（如「公司总部」） |
| `address` | varchar(500) | 详细地址 |
| `latitude` | decimal(10,7) | 纬度 |
| `longitude` | decimal(10,7) | 经度 |
| `radius` | int | 允许打卡半径（米），默认 300 |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.5 打卡 WiFi 表 `bpm_attendance_wifi`

允许打卡的 WiFi（企业微信支持 WiFi 打卡）。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `group_id` | bigint | 考勤组 ID |
| `wifi_name` | varchar(200) | WiFi 名称（SSID） |
| `mac_address` | varchar(100) | WiFi MAC 地址（BSSID） |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.6 打卡记录表 `bpm_attendance_record`（核心表）

每次打卡一条记录。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `user_id` | bigint | 打卡员工 ID |
| `group_id` | bigint | 考勤组 ID |
| `shift_id` | bigint | 对应班次 ID |
| `attendance_date` | date | 考勤日期 |
| `type` | tinyint | 打卡类型：1=上班，2=下班，3=外出，4=外出返回 |
| `check_time` | datetime | 实际打卡时间 |
| `status` | tinyint | 打卡状态：0=正常，1=迟到，2=早退，3=缺卡，4=补卡，5=外勤 |
| `latitude` | decimal(10,7) | 打卡纬度 |
| `longitude` | decimal(10,7) | 打卡经度 |
| `address` | varchar(500) | 打卡地址（反地理编码） |
| `location_result` | tinyint | 定位结果：0=范围内，1=范围外，2=无法定位 |
| `wifi_name` | varchar(200) | 打卡时连接的 WiFi |
| `wifi_mac` | varchar(100) | WiFi MAC |
| `device_id` | varchar(200) | 设备标识（防作弊用） |
| `photo_url` | varchar(500) | 拍照打卡图片 URL |
| `remark` | varchar(500) | 备注（外出打卡必填） |
| `source` | tinyint | 来源：0=手动打卡，1=考勤机，2=补卡，3=系统自动 |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.7 每日考勤汇总表 `bpm_attendance_daily`

每人每天一条汇总记录，便于统计。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `user_id` | bigint | 员工 ID |
| `group_id` | bigint | 考勤组 ID |
| `shift_id` | bigint | 班次 ID |
| `attendance_date` | date | 日期 |
| `check_in_time` | datetime | 实际上班打卡时间 |
| `check_in_status` | tinyint | 上班状态：0=正常，1=迟到，3=缺卡，4=补卡 |
| `check_out_time` | datetime | 实际下班打卡时间 |
| `check_out_status` | tinyint | 下班状态：0=正常，2=早退，3=缺卡，4=补卡 |
| `work_hours` | decimal(4,1) | 实际工作时长（小时） |
| `overtime_hours` | decimal(4,1) | 加班时长 |
| `outside_count` | int | 外出打卡次数 |
| `result` | tinyint | 当日结果：0=正常，1=异常（有迟到/早退/缺卡），2=休息，3=请假，4=出差 |
| `confirmed` | bit | 是否已确认（HR 月底确认） |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.8 补卡申请表 `bpm_attendance_correction`

走 BPM 审批的补卡。

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `user_id` | bigint | 申请人 |
| `attendance_date` | date | 补卡日期 |
| `type` | tinyint | 补卡类型：1=上班补卡，2=下班补卡 |
| `correction_time` | datetime | 补卡时间（声称的打卡时间） |
| `reason` | varchar(500) | 补卡原因 |
| `status` | tinyint | 审批状态：0=审批中，1=已通过，2=已拒绝，3=已撤销 |
| `process_instance_id` | varchar(64) | BPM 流程实例 ID |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

### 2.9 防作弊配置表 `bpm_attendance_anti_cheat`

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint | 主键 |
| `group_id` | bigint | 考勤组 ID |
| `require_photo` | bit | 是否要求拍照打卡 |
| `detect_mock_location` | bit | 是否检测虚拟定位 |
| `allow_pc_check` | bit | 是否允许 PC 端打卡 |
| `limit_device` | bit | 是否限制打卡设备数 |
| `max_device_count` | int | 最大设备数 |
| `creator` | varchar(64) | 创建者 |
| `create_time` | datetime | 创建时间 |
| `updater` | varchar(64) | 更新者 |
| `update_time` | datetime | 更新时间 |
| `deleted` | bit | 逻辑删除 |
| `tenant_id` | bigint | 租户 ID |

---

## 三、后端 API 设计

### 3.1 考勤组管理（Web 管理端用）

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/attendance/group/page` | 分页查询考勤组 | `attendance:group:query` |
| GET | `/attendance/group/get?id=` | 获取考勤组详情 | `attendance:group:query` |
| POST | `/attendance/group/create` | 创建考勤组 | `attendance:group:create` |
| PUT | `/attendance/group/update` | 更新考勤组 | `attendance:group:update` |
| DELETE | `/attendance/group/delete?id=` | 删除考勤组 | `attendance:group:delete` |
| GET | `/attendance/group/simple-list` | 精简列表（下拉用） | `attendance:group:query` |

### 3.2 班次管理（Web 管理端用）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/attendance/shift/list?groupId=` | 查询某考勤组的班次列表 |
| POST | `/attendance/shift/create` | 创建班次 |
| PUT | `/attendance/shift/update` | 更新班次 |
| DELETE | `/attendance/shift/delete?id=` | 删除班次 |

### 3.3 排班管理（Web 管理端用）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/attendance/schedule/list` | 查询排班（按日期范围+部门/人员） |
| POST | `/attendance/schedule/batch-create` | 批量创建/更新排班 |
| DELETE | `/attendance/schedule/delete?id=` | 删除排班 |

### 3.4 打卡地点 / WiFi（Web 管理端用）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/attendance/location/list?groupId=` | 查询地点列表 |
| POST | `/attendance/location/create` | 创建地点 |
| PUT | `/attendance/location/update` | 更新地点 |
| DELETE | `/attendance/location/delete?id=` | 删除地点 |
| GET | `/attendance/wifi/list?groupId=` | 查询 WiFi 列表 |
| POST | `/attendance/wifi/create` | 创建 WiFi |
| DELETE | `/attendance/wifi/delete?id=` | 删除 WiFi |

### 3.5 打卡接口（App 端核心）

| 方法 | 路径 | 说明 |
|------|------|------|
| **POST** | **`/attendance/record/check-in`** | **打卡**（上班/下班/外出，带经纬度、WiFi、照片等） |
| GET | `/attendance/record/today` | 获取今日打卡状态（上班是否已打/下班是否已打/当前班次信息） |
| GET | `/attendance/record/my-page` | 我的打卡记录分页（按日期范围） |
| GET | `/attendance/record/page` | 管理员查看全员记录（Web 用） |
| GET | `/attendance/record/export` | 导出打卡记录（Excel） |

### 3.6 考勤统计（App + Web 共用）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/attendance/daily/my-stat` | 我的考勤统计（按月，返回每日汇总） |
| GET | `/attendance/daily/team-stat` | 团队考勤统计（管理者用，按月+部门） |
| GET | `/attendance/daily/page` | 每日考勤汇总分页（Web 管理端用） |
| GET | `/attendance/daily/monthly-report` | 月度考勤报表（导出） |
| PUT | `/attendance/daily/confirm` | 考勤确认（HR 确认某人某月） |

### 3.7 补卡申请（App 发起，走 BPM）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/attendance/correction/create` | 发起补卡申请（自动创建 BPM 流程实例） |
| GET | `/attendance/correction/my-page` | 我的补卡申请列表 |
| GET | `/attendance/correction/page` | 管理端补卡申请列表 |

**排查：App「最近补卡申请」有数据、Web 管理端列表没有**

- 数据来源：同表 `bpm_attendance_correction`，App 用 `my-page`（当前用户），Web 用 `page`（管理端分页）。
- 可能原因：① **租户不一致**：App 与 Web 登录的 `tenant_id` 不同，后端按租户过滤导致 Web 查不到；② **数据权限**：后端 `page` 只返回当前管理员有权限的部门/用户；③ **请求参数**：Web 传了空数组等导致后端误过滤。前端已改为仅传有值的查询条件。
- 建议：在后端核对补卡记录的 `tenant_id` 与 Web 登录租户是否一致；确认 `page` 接口在无筛选时按租户返回该租户下全部补卡记录。

### 3.8 防作弊配置（Web 管理端用）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/attendance/anti-cheat/get?groupId=` | 获取防作弊配置 |
| PUT | `/attendance/anti-cheat/update` | 更新防作弊配置 |

---

## 四、字典常量（扩展 `DICT_TYPE`）

```typescript
// src/utils/dict.ts 新增
ATTENDANCE_GROUP_TYPE: 'attendance_group_type',       // 考勤组类型：固定班制/弹性班制/自由打卡
ATTENDANCE_CHECK_TYPE: 'attendance_check_type',       // 打卡类型：上班/下班/外出/外出返回
ATTENDANCE_CHECK_STATUS: 'attendance_check_status',   // 打卡状态：正常/迟到/早退/缺卡/补卡/外勤
ATTENDANCE_DAILY_RESULT: 'attendance_daily_result',   // 当日结果：正常/异常/休息/请假/出差
ATTENDANCE_CORRECTION_STATUS: 'attendance_correction_status', // 补卡状态：审批中/已通过/已拒绝/已撤销
ATTENDANCE_LOCATION_RESULT: 'attendance_location_result',     // 定位结果：范围内/范围外/无法定位
ATTENDANCE_RECORD_SOURCE: 'attendance_record_source',         // 来源：手动/考勤机/补卡/系统
```

---

## 五、Web 管理端页面设计

### 5.1 页面清单

```
src/views/attendance/                  ← 新增模块目录
├── group/                             ← 考勤组管理
│   ├── index.vue                      ← 考勤组列表
│   └── GroupForm.vue                  ← 创建/编辑考勤组（含班次、地点、WiFi、防作弊配置）
├── shift/                             ← 班次管理（内嵌在考勤组表单中或独立页）
│   └── ShiftForm.vue
├── schedule/                          ← 排班管理
│   └── index.vue                      ← 排班日历视图（按周/月，拖拽排班）
├── record/                            ← 打卡记录
│   └── index.vue                      ← 全员打卡记录列表（筛选日期/部门/人员/状态，导出）
├── daily/                             ← 每日考勤汇总
│   └── index.vue                      ← 汇总列表（日期/员工/上班状态/下班状态/工时/确认状态）
├── report/                            ← 考勤报表
│   └── index.vue                      ← 月度报表（表格+图表，导出 Excel）
├── correction/                        ← 补卡管理
│   └── index.vue                      ← 补卡申请列表（关联 BPM 状态）
└── config/                            ← 全局考勤设置
    └── index.vue                      ← 全局开关（是否启用打卡、默认规则等）
```

### 5.2 API 文件

```
src/api/attendance/
├── group/index.ts                     ← 考勤组 CRUD + simple-list
├── shift/index.ts                     ← 班次 CRUD
├── schedule/index.ts                  ← 排班 CRUD + 批量
├── location/index.ts                  ← 打卡地点 CRUD
├── wifi/index.ts                      ← 打卡 WiFi CRUD
├── record/index.ts                    ← 打卡记录（check-in、today、my-page、page、export）
├── daily/index.ts                     ← 每日汇总（my-stat、team-stat、page、confirm、export）
├── correction/index.ts                ← 补卡申请（create、my-page、page）
└── antiCheat/index.ts                 ← 防作弊配置（get、update）
```

### 5.3 各页面功能详述

#### 考勤组管理 `group/index.vue`

```
┌─────────────────────────────────────────────────┐
│ 考勤组管理                          [+ 新建考勤组] │
├─────────────────────────────────────────────────┤
│ 名称          类型        适用人数   状态   操作  │
│ 总部考勤      固定班制      156     启用   编辑│删 │
│ 销售外勤      弹性班制       32     启用   编辑│删 │
│ 实习生考勤    自由打卡       8      启用   编辑│删 │
└─────────────────────────────────────────────────┘
```

点击「新建/编辑」打开 `GroupForm.vue`，步骤式表单：
- **Step 1 - 基本信息**：名称、类型（固定/弹性/自由）、适用部门/人员（多选）、负责人
- **Step 2 - 班次设置**：配置上下班时间、迟到/早退容忍、弹性分钟数（可添加多个班次）
- **Step 3 - 打卡方式**：地点打卡（地图选点+半径）、WiFi 打卡（SSID+MAC）
- **Step 4 - 排班**：工作日选择（周一~周日勾选）或自定义排班日历
- **Step 5 - 防作弊**：拍照打卡、虚拟定位检测、限制设备数、是否允许 PC 打卡

#### 排班管理 `schedule/index.vue`

```
┌─────────────────────────────────────────────────┐
│ 排班管理    考勤组：[总部考勤 ▾]   [< 2026年2月 >] │
├─────────────────────────────────────────────────┤
│ 员工      周一   周二   周三   周四   周五   周六   周日 │
│ 张三      早班   早班   早班   早班   早班   休息   休息 │
│ 李四      早班   早班   早班   早班   早班   休息   休息 │
│ 王五      晚班   晚班   晚班   晚班   晚班   休息   休息 │
└─────────────────────────────────────────────────┘
点击单元格可修改班次，支持拖拽批量排班
```

#### 打卡记录 `record/index.vue`

```
┌────────────────────────────────────────────────────────────┐
│ 打卡记录    日期：[2026-02-06] 部门：[全部 ▾] 状态：[全部 ▾] │
│             [搜索]  [导出Excel]                              │
├────────────────────────────────────────────────────────────┤
│ 员工   部门      日期        类型   时间     状态   地点     │
│ 张三   研发部   2026-02-06   上班   08:55   正常   公司总部  │
│ 张三   研发部   2026-02-06   下班   18:05   正常   公司总部  │
│ 李四   销售部   2026-02-06   上班   09:15   迟到   公司总部  │
│ 李四   销售部   2026-02-06   外出   10:30   外勤   客户A    │
└────────────────────────────────────────────────────────────┘
```

#### 考勤报表 `report/index.vue`

```
┌──────────────────────────────────────────────────────────────────┐
│ 月度考勤报表    月份：[2026年2月 ▾]  部门：[全部 ▾]  [导出Excel]   │
├──────────────────────────────────────────────────────────────────┤
│ 员工   部门     应出勤  实出勤  正常  迟到  早退  缺卡  请假  加班  │
│ 张三   研发部     22     22    22    0     0    0    0   5.0h │
│ 李四   销售部     22     21    19    2     0    1    0   0    │
│ 王五   市场部     22     20    20    0     0    0    2   0    │
├──────────────────────────────────────────────────────────────────┤
│ 合计              66     63    61    2     0    1    2   5.0h │
└──────────────────────────────────────────────────────────────────┘
上方可加图表：出勤率趋势、异常分布饼图等
```

### 5.4 路由配置（菜单）

```
考勤管理（attendance）                   ← 一级菜单
├── 考勤组管理    /attendance/group       ← 二级菜单
├── 排班管理      /attendance/schedule
├── 打卡记录      /attendance/record
├── 考勤汇总      /attendance/daily
├── 考勤报表      /attendance/report
├── 补卡管理      /attendance/correction
└── 考勤设置      /attendance/config
```

---

## 六、App 端页面设计

### 6.1 页面结构

```
工作台「打卡」入口
├── 打卡首页（上下班打卡）
│   ├── 今日班次信息（上班 09:00 / 下班 18:00）
│   ├── 当前定位状态（已进入打卡范围 / 不在范围内）
│   ├── 打卡按钮（大圆按钮，显示当前时间）
│   ├── 今日打卡记录（上班 08:55 正常 ✓ / 下班 --:-- 未打卡）
│   └── 底部入口：外出打卡 | 补卡 | 统计
│
├── 外出打卡页
│   ├── 地图定位（当前位置）
│   ├── 备注输入（必填）
│   ├── 拍照（可选/必选取决于防作弊配置）
│   └── 确认打卡按钮
│
├── 补卡申请页
│   ├── 选择补卡日期
│   ├── 选择类型（上班/下班）
│   ├── 填写补卡时间
│   ├── 填写原因
│   └── 提交（走 BPM 审批）
│
├── 我的统计页
│   ├── 月份切换（< 2026年2月 >）
│   ├── 日历视图（每天标记：绿=正常，红=异常，灰=休息）
│   ├── 统计卡片：出勤 X 天 | 迟到 X 次 | 早退 X 次 | 缺卡 X 次
│   └── 异常明细列表（点击可发起补卡）
│
└── 团队统计页（仅管理者）
    ├── 今日团队概览（应到/实到/迟到/未打卡）
    ├── 成员列表（每人当日状态）
    └── 月度汇总（同 Web 报表简化版）
```

### 6.2 打卡首页交互流程

```
用户进入打卡页
    │
    ▼
调用 GET /attendance/record/today
    │
    ├── 返回：今日班次、已打卡记录、当前应打类型（上班/下班）
    │
    ▼
获取当前定位（经纬度）
    │
    ├── 与考勤地点围栏比对
    │   ├── 在范围内 → 显示「已进入打卡范围」✓ 绿色
    │   └── 不在范围 → 显示「不在打卡范围内」⚠ 橙色（仍可外勤打卡）
    │
    ▼
用户点击打卡按钮
    │
    ▼
调用 POST /attendance/record/check-in
    Body: { type: 1/2, latitude, longitude, address, wifiName, wifiMac, deviceId, photoUrl? }
    │
    ├── 成功 → 显示打卡成功动画 + 更新记录
    └── 失败 → 提示错误（如「虚拟定位」「不在打卡时间范围」等）
```

### 6.3 App 端文件结构（RN / Expo Router）

```
app/attendance/                        ← 打卡模块
├── _layout.tsx                        ← Stack 布局
├── index.tsx                          ← 打卡首页（上下班打卡主界面）
├── outside.tsx                        ← 外出打卡
├── correction.tsx                     ← 补卡申请
├── my-stat.tsx                        ← 我的统计
└── team-stat.tsx                      ← 团队统计

src/services/attendance/               ← 考勤 API 服务
├── record.ts                          ← 打卡记录（check-in、today、my-page）
├── daily.ts                           ← 统计（my-stat、team-stat）
└── correction.ts                      ← 补卡（create、my-page）
```

### 6.4 打卡首页 UI 描述（对齐企业微信）

```
┌─────────────────────────────┐
│ ‹        打卡               │  NavBar
├─────────────────────────────┤
│                             │
│   ☁ 晴 25°    公司总部       │  天气 + 定位
│                             │
│   上班 09:00               │  今日班次
│   ✓ 08:55 已打卡 正常       │  上班记录
│                             │
│   下班 18:00               │  今日班次
│   ○ 未打卡                 │  下班记录
│                             │
│      ┌─────────────┐       │
│      │             │       │
│      │   18:23     │       │  打卡大按钮（圆形，蓝/绿色）
│      │   下班打卡    │       │  显示当前时间 + 打卡类型
│      │             │       │
│      └─────────────┘       │
│                             │
│   📍 已进入打卡范围         │  定位状态
│                             │
├─────────────────────────────┤
│  外出打卡  |  补卡  |  统计  │  底部快捷入口
└─────────────────────────────┘
```

---

## 七、与现有模块的集成点

### 7.1 与 BPM 审批联动

| 场景 | 说明 |
|------|------|
| **补卡申请** | 发起补卡 → 自动创建 BPM 流程实例 → 审批通过 → 回调更新打卡记录 status=4（补卡）+ 更新 daily 汇总 |
| **外出审批** | 可选：外出打卡前需发起外出审批（走 BPM）→ 通过后才允许外出打卡 |
| **加班审批** | 可选：下班后超过 N 小时自动计入加班，或需发起加班审批 |

#### 7.1.1 审批通过后如何回写考勤（保证考勤汇总准确）

审批流程与考勤出勤记录、考勤汇总的联动，**在后端**通过「流程结束事件」触发考勤模块更新，保证汇总数据一致。

**通用机制：**

1. **监听时机**：BPM 流程实例状态变为「已通过」时（流程结束且审批通过）。
2. **识别业务类型**：根据流程定义 key 或表单业务类型（如 `leave` / `trip` / `overtime` / `correction`）分发到不同处理逻辑。
3. **回写目标**：
   - **打卡记录表** `bpm_attendance_record`：补卡通过时写入一条记录（`source=2` 补卡，`check_time` 为补卡时间）。
   - **每日考勤汇总表** `bpm_attendance_daily`：更新或生成该员工当日的 `bpm_attendance_daily`，使统计、报表、异常判定与审批结果一致。

**分场景回写规则：**

| 审批类型 | 流程通过后后端应执行的操作 | 考勤汇总体现 |
|----------|----------------------------|--------------|
| **请假** | 根据表单中的请假开始/结束日期，对该员工这些日期的 `bpm_attendance_daily` 记录：`result = 3`（请假）；若当日尚无 daily 记录则先插入再更新。 | 当日结果=请假，不计缺卡/旷工 |
| **出差** | 同请假，按出差开始/结束日期，将对应日期的 daily 的 `result = 4`（出差）。 | 当日结果=出差，不计缺卡 |
| **加班** | 根据表单加班日期与时长，更新对应日期的 `bpm_attendance_daily.overtime_hours`（累加或写入）。 | 月报/日报中加班时长准确 |
| **补卡** | ① 更新 `bpm_attendance_correction.status = 1`（已通过）；② 在 `bpm_attendance_record` 插入一条打卡记录（type=上班/下班，`source=2` 补卡，`check_time`=补卡时间）；③ 重算该员工该日的 daily：根据新的 record 更新 `check_in_time`/`check_out_time` 及 `check_in_status`/`check_out_status`（补卡处标 4），并重算 `work_hours`、`result`。 | 缺卡变为补卡，汇总中显示补卡、工时正确 |
| **外出** | 若采用「先审批后外出」：审批通过后可允许该员工在约定时段内外出打卡；可选：在 daily 的 `outside_count` 或外出明细中体现已审批。 | 外出记录与审批一致，统计不误判 |

**实现方式建议（后端）：**

- **方式 A**：BPM 流程实例状态变更时发送 MQ 消息（如「流程通过」+ 流程 key + 业务 key + 实例 id），考勤模块消费后根据业务类型查询流程表单数据，再执行上述表更新。
- **方式 B**：在 BPM 侧配置「流程监听器」或流程结束回调，流程通过时直接调用考勤模块提供的内部 API（如 `AttendanceBizService.onLeaveApproved(processInstanceId)`、`onCorrectionApproved(processInstanceId)`），由考勤模块查流程表单并写 record/daily、更新 correction 状态。
- **前端已配置**：Web 端「一键初始化考勤流程」生成的 BPMN 已在「审批」用户任务上配置**任务监听器**（event=complete，delegateExpression=`${bpmAttendanceApprovalTaskListener}`）。后端需实现并注册同名 Spring Bean（实现 Flowable `TaskListener`），在任务完成时根据流程定义 key（attendance_leave / attendance_trip / attendance_overtime / attendance_correction / attendance_outside）调用考勤回写逻辑。

**数据流小结：**

```
App/Web 发起请假/出差/加班/补卡
    → 创建 BPM 流程实例（表单含：申请人、日期范围、类型等）
    → 审批人审批通过
    → 流程引擎置实例状态为「已通过」并触发事件/消息
    → 考勤模块监听或消费事件
    → 根据流程 key + 表单数据更新 bpm_attendance_record / bpm_attendance_daily / bpm_attendance_correction
    → 考勤汇总、报表、我的统计、团队统计读取 daily/record，自然与审批结果一致
```

这样，**考勤汇总**（日报/月报、正常/异常、请假/出差/加班/补卡）才能与审批结果准确联动。

### 7.2 与用户/部门模块

| 说明 |
|------|
| 考勤组的 `member_user_ids` / `member_dept_ids` 关联 `system_users` / `system_dept` |
| 打卡记录的 `user_id` 关联 `system_users` |
| 考勤统计按部门汇总时用 `system_dept` 树形结构 |
| 新员工入职自动加入默认考勤组（可选） |

### 7.3 与请假/假期模块

| 说明 |
|------|
| 员工请假（BPM 审批通过）→ 当天 daily 的 result 标记为「请假」，不计缺卡 |
| 员工出差（BPM 审批通过）→ 当天 daily 的 result 标记为「出差」，不计缺卡 |
| 需监听 BPM 请假/出差流程结束事件，更新 daily 状态 |

---

## 八、实施阶段

| 阶段 | 内容 | 工时估算 |
|------|------|----------|
| **Phase 1 - 后端基础** | 数据库建表、考勤组/班次/地点/WiFi CRUD、打卡接口（check-in、today）、每日汇总定时任务 | 5~7 天 |
| **Phase 2 - App 打卡** | 打卡首页（定位+围栏判断+打卡按钮）、今日状态、打卡记录 | 3~5 天 |
| **Phase 3 - Web 管理** | 考勤组管理页（步骤式表单）、地点地图选点、排班日历 | 5~7 天 |
| **Phase 4 - 统计 & 报表** | 后端统计接口、App 我的统计/团队统计、Web 考勤报表+导出 | 3~5 天 |
| **Phase 5 - 补卡 & 审批** | 补卡申请（App + Web）、BPM 联动、请假/出差联动 | 3~4 天 |
| **Phase 6 - 外出 & 防作弊** | 外出打卡、防作弊配置、虚拟定位检测 | 2~3 天 |

**总计：约 21~31 天**（1 人全栈），可按优先级砍减。

---

## 九、打卡接口核心参数说明

### POST `/attendance/record/check-in` 请求体

```json
{
  "type": 1,                          // 1=上班 2=下班 3=外出 4=外出返回
  "latitude": 31.2304,                // 纬度
  "longitude": 121.4737,              // 经度
  "address": "上海市浦东新区xx路xx号",    // 反地理编码地址
  "wifiName": "Company-WiFi",         // 当前 WiFi SSID（可选）
  "wifiMac": "AA:BB:CC:DD:EE:FF",    // 当前 WiFi MAC（可选）
  "deviceId": "xxxx-xxxx",            // 设备标识
  "photoUrl": "https://...",          // 拍照 URL（防作弊开启时必填）
  "remark": "拜访客户"                 // 备注（外出打卡必填）
}
```

### POST `/attendance/record/check-in` 响应体

```json
{
  "code": 0,
  "data": {
    "id": 12345,
    "type": 1,
    "checkTime": "2026-02-06T08:55:00",
    "status": 0,                      // 0=正常
    "locationResult": 0,              // 0=范围内
    "message": "上班打卡成功"
  }
}
```

### GET `/attendance/record/today` 响应体

```json
{
  "code": 0,
  "data": {
    "group": { "id": 1, "name": "总部考勤", "type": 1 },
    "shift": {
      "id": 1, "name": "早班",
      "checkInTime": "09:00", "checkOutTime": "18:00"
    },
    "locations": [
      { "name": "公司总部", "latitude": 31.23, "longitude": 121.47, "radius": 300 }
    ],
    "records": [
      { "type": 1, "checkTime": "2026-02-06T08:55:00", "status": 0 }
    ],
    "nextAction": "check_out",         // check_in / check_out / done
    "requirePhoto": false,
    "detectMockLocation": true
  }
}
```

---

确认后可按 Phase 1→2→3 顺序开始开发，优先保证「后端建表 + App 打卡 + Web 考勤组管理」核心链路跑通。
