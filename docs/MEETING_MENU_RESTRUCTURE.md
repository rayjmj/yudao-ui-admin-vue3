# 会议室菜单结构调整

## 调整说明

将会议室相关菜单重新组织为三级结构，使菜单层级更加清晰。

## 菜单结构变化

### 调整前

```
HR系统
├── 考勤管理
├── 会议室管理
└── 会议室预订
```

### 调整后

```
HR系统
├── 考勤管理
└── 会议室（新增二级目录）
    ├── 会议室管理
    └── 会议室预订
```

## SQL 修改内容

### 1. 新增"会议室"二级目录菜单

```sql
-- 会议室（二级目录菜单）
INSERT INTO system_menu (name, permission, type, sort, parent_id, path, icon, component, status, create_time, update_time, creator, updater, deleted)
VALUES ('会议室', '', 1, 15, @hr_parent_id, 'meeting', 'ep:calendar', '', 0, NOW(), NOW(), '1', '1', 0);
```

**关键字段说明**：
- `name`: '会议室'
- `type`: 1（目录类型）
- `path`: 'meeting'
- `icon`: 'ep:calendar'
- `parent_id`: @hr_parent_id（挂载在HR系统下）
- `sort`: 15（排序在考勤管理之后）

### 2. 调整"会议室管理"和"会议室预订"的父级

```sql
-- 获取会议室二级菜单 ID
SET @meeting_parent_id = (SELECT id FROM system_menu WHERE path = 'meeting' AND parent_id = @hr_parent_id AND deleted = 0 LIMIT 1);

-- 会议室管理（挂载到会议室二级菜单下）
INSERT INTO system_menu (name, permission, type, sort, parent_id, path, icon, component, status, create_time, update_time, creator, updater, deleted)
VALUES ('会议室管理', 'hr:meeting-room:query', 2, 10, @meeting_parent_id, 'meeting-room', 'ep:office-building', 'hr/meetingRoom/index', 0, NOW(), NOW(), '1', '1', 0);

-- 会议室预订（挂载到会议室二级菜单下）
INSERT INTO system_menu (name, permission, type, sort, parent_id, path, icon, component, status, create_time, update_time, creator, updater, deleted)
VALUES ('会议室预订', 'hr:meeting-booking:query', 2, 20, @meeting_parent_id, 'booking', 'ep:calendar', 'hr/meeting/index', 0, NOW(), NOW(), '1', '1', 0);
```

**关键变更**：
- `parent_id`: 从 `@hr_parent_id` 改为 `@meeting_parent_id`
- `path`: 简化为相对路径（'meeting-room' 和 'booking'）

## 路径对应关系

| 菜单项 | parent_id | path | 完整路径 |
|--------|-----------|------|----------|
| HR系统 | 0 | '/hr' | /hr |
| 会议室（目录） | @hr_parent_id | 'meeting' | /hr/meeting |
| 会议室管理 | @meeting_parent_id | 'meeting-room' | /hr/meeting/meeting-room |
| 会议室预订 | @meeting_parent_id | 'booking' | /hr/meeting/booking |

## 前端路由配置

前端路由配置无需修改，已经符合新的菜单结构：

```typescript
// src/router/modules/remaining.ts
{
  path: '/hr',
  component: Layout,
  name: 'Hr',
  children: [
    {
      path: 'meeting/meeting-room',  // 对应 /hr/meeting/meeting-room
      component: () => import('@/views/hr/meetingRoom/index.vue'),
      name: 'HrMeetingRoom',
      meta: {
        title: '会议室管理',
        activeMenu: '/hr/meeting'  // 高亮会议室父菜单
      }
    },
    {
      path: 'meeting/booking',  // 对应 /hr/meeting/booking
      component: () => import('@/views/hr/meeting/index.vue'),
      name: 'HrMeetingBooking',
      meta: {
        title: '会议室预订',
        activeMenu: '/hr/meeting'  // 高亮会议室父菜单
      }
    }
  ]
}
```

## 菜单类型说明

系统菜单有三种类型（`type` 字段）：

| type | 类型 | 说明 | 示例 |
|------|------|------|------|
| 1 | 目录 | 可展开的菜单组，无对应页面 | 会议室 |
| 2 | 菜单 | 可点击的菜单项，有对应页面 | 会议室管理、会议室预订 |
| 3 | 按钮 | 页面内的操作按钮权限 | 新增、修改、删除、查询 |

## 执行步骤

### 1. 备份现有数据（重要！）

```sql
-- 备份菜单表
CREATE TABLE system_menu_backup_20260212 AS SELECT * FROM system_menu WHERE deleted = 0;
```

### 2. 清理旧数据（如果之前已执行过旧版SQL）

```sql
-- 删除旧的会议室相关菜单（如果存在）
DELETE FROM system_menu WHERE path IN ('meeting/meeting-room', 'meeting/booking') AND deleted = 0;
DELETE FROM system_menu WHERE permission LIKE 'hr:meeting-%' AND type = 3 AND deleted = 0;
```

### 3. 执行新的SQL脚本

```bash
mysql -u your_username -p your_database < meeting_room.sql
```

或在数据库客户端中直接执行 `meeting_room.sql` 文件中的菜单相关SQL（从3.1开始）。

### 4. 刷新前端菜单缓存

登录系统后：
1. 清除浏览器缓存
2. 退出登录
3. 重新登录
4. 检查菜单结构是否正确

## 验证清单

执行完毕后，请验证以下内容：

- [ ] 侧边栏中 "HR系统" 下能看到 "会议室" 菜单
- [ ] 点击 "会议室" 能展开，显示 "会议室管理" 和 "会议室预订"
- [ ] 点击 "会议室管理" 能正常打开页面
- [ ] 点击 "会议室预订" 能正常打开页面
- [ ] 面包屑导航正确显示：HR系统 > 会议室 > 会议室管理（或会议室预订）
- [ ] 按钮权限正常（新增、修改、删除、查询等）

## 注意事项

1. **权限问题**：如果用户看不到菜单，需要在"系统管理 > 角色管理"中重新分配菜单权限。

2. **路由缓存**：Vue Router 可能缓存了路由信息，刷新页面或清除缓存后生效。

3. **数据库字段**：如果项目的 `system_menu` 表有其他必填字段（如 `tenant_id`），请在SQL中补充。

4. **多环境部署**：开发、测试、生产环境都需要执行相同的SQL脚本。

## 回滚方案

如果需要回滚到旧的菜单结构：

```sql
-- 1. 删除新增的会议室目录菜单
DELETE FROM system_menu WHERE path = 'meeting' AND parent_id = @hr_parent_id AND type = 1 AND deleted = 0;

-- 2. 恢复旧的菜单结构（从备份表）
-- 根据实际备份表名调整
INSERT INTO system_menu SELECT * FROM system_menu_backup_20260212 WHERE path IN ('meeting/meeting-room', 'meeting/booking');
```

## 相关文件

- **SQL脚本**：`sql/mysql/meeting_room.sql`
- **前端路由**：`src/router/modules/remaining.ts`
- **页面组件**：
  - `src/views/hr/meetingRoom/index.vue`（会议室管理）
  - `src/views/hr/meeting/index.vue`（会议室预订）

---

**更新时间**: 2026-02-12  
**修改类型**: 菜单结构调整  
**影响范围**: HR系统 > 会议室相关菜单
