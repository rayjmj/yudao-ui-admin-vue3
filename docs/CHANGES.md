# 项目变更记录

## 2026-02-12 - 会议室审批功能

### 变更类型
✨ 新增功能 (New Feature)

### 功能概述

在会议室管理中添加"需要审批"选项，允许管理员设置某些会议室（如董事会议室、贵宾室等）需要审批后才能预订。

### 主要功能

1. **会议室管理**
   - 新建/编辑会议室时，可以设置"需要审批"选项
   - 默认值为"否"（不需要审批）
   - 提供说明文字："开启后，预订此会议室需要审批"

2. **会议室预订**
   - 需要审批的会议室在名称右侧显示橙色"需审批"标签
   - 视觉上清晰区分普通会议室和需审批会议室

### 数据库变更

新增字段：`need_approval` bit(1) NOT NULL DEFAULT b'0'

```sql
ALTER TABLE `meeting_room` 
ADD COLUMN IF NOT EXISTS `need_approval` bit(1) NOT NULL DEFAULT b'0' 
COMMENT '是否需要审批（0=否 1=是）' AFTER `equipment`;
```

### 业务流程

**不需要审批的会议室**：
```
用户预订 → 立即成功（状态：已预约）
```

**需要审批的会议室**：
```
用户预订 → 提交申请（状态：审核中）→ 管理员审批
         ↓                          ↓
    等待审批                   审批通过/拒绝
```

### 视觉效果

**会议室预订页面**：
- 普通会议室：`会议室A`
- 需审批会议室：`董事会议室 [需审批]`（橙色标签）

### 修改文件

- ✏️ `sql/mysql/meeting_room.sql` - 数据库表结构
- ✏️ `src/views/hr/meetingRoom/MeetingRoomForm.vue` - 表单添加审批选项
- ✏️ `src/views/hr/meeting/index.vue` - 显示审批标识
- 📝 `docs/MEETING_ROOM_APPROVAL_FEATURE.md` - 详细功能文档

### 执行步骤

1. **备份数据库**
   ```sql
   CREATE TABLE meeting_room_backup AS SELECT * FROM meeting_room;
   ```

2. **执行SQL**
   ```bash
   mysql -u username -p database < sql/mysql/meeting_room.sql
   ```

3. **重启前端服务**
   - 清除缓存
   - 刷新页面

### 测试要点

- [ ] 新建会议室，"需要审批"默认为"否"
- [ ] 可以选择"是"或"否"
- [ ] 保存后数据正确
- [ ] 预订页面正确显示标识
- [ ] 标签样式正确（橙色）

### 用户体验提升

- ✅ **灵活配置**：管理员可以按需设置哪些会议室需要审批
- ✅ **清晰标识**：用户在预订时能清楚看到是否需要审批
- ✅ **默认友好**：默认不需要审批，不影响现有使用习惯
- ✅ **向后兼容**：旧数据自动设置为"不需要审批"

---

## 2026-02-12 - 会议室菜单结构调整

### 变更类型
🔄 菜单重构 (Menu Restructure)

### 变更内容

#### 菜单结构调整
将会议室相关菜单重新组织为更清晰的三级结构：

**调整前**：
```
HR系统
├── 考勤管理
├── 会议室管理
└── 会议室预订
```

**调整后**：
```
HR系统
├── 考勤管理
└── 会议室（新增二级目录）
    ├── 会议室管理
    └── 会议室预订
```

#### SQL 修改

1. **新增"会议室"二级目录菜单**
   - 类型：目录（type=1）
   - 路径：`meeting`
   - 图标：`ep:calendar`
   - 挂载：HR系统下

2. **调整子菜单父级关系**
   - 会议室管理：parent_id 改为会议室目录ID
   - 会议室预订：parent_id 改为会议室目录ID
   - 路径简化为相对路径

3. **路径映射关系**
   | 菜单 | 完整路径 |
   |------|---------|
   | 会议室（目录） | /hr/meeting |
   | 会议室管理 | /hr/meeting/meeting-room |
   | 会议室预订 | /hr/meeting/booking |

### 前端路由

前端路由无需修改，已经符合新的菜单结构：
- `path: 'meeting/meeting-room'` → `/hr/meeting/meeting-room`
- `path: 'meeting/booking'` → `/hr/meeting/booking`

### 修改文件

- ✏️ `sql/mysql/meeting_room.sql` - 菜单SQL脚本
- 📝 `docs/MEETING_MENU_RESTRUCTURE.md` - 详细变更文档

### 执行步骤

1. **备份数据**
   ```sql
   CREATE TABLE system_menu_backup_20260212 AS SELECT * FROM system_menu WHERE deleted = 0;
   ```

2. **清理旧数据**（如果之前执行过旧版SQL）
   ```sql
   DELETE FROM system_menu WHERE path IN ('meeting/meeting-room', 'meeting/booking') AND deleted = 0;
   ```

3. **执行新SQL**
   ```bash
   mysql -u username -p database < sql/mysql/meeting_room.sql
   ```

4. **刷新前端**
   - 清除浏览器缓存
   - 重新登录
   - 检查菜单结构

### 验证清单

- [ ] "HR系统" 下能看到 "会议室" 目录菜单
- [ ] 展开 "会议室" 显示 "会议室管理" 和 "会议室预订"
- [ ] 页面跳转正常
- [ ] 面包屑导航正确
- [ ] 按钮权限正常

### 用户体验提升

- ✅ **层级清晰**：会议室相关功能集中在二级目录下
- ✅ **易于扩展**：未来可在"会议室"下添加更多子功能
- ✅ **符合习惯**：与其他模块的菜单结构保持一致

### 注意事项

1. 执行SQL后需要重新分配角色菜单权限
2. 多环境（开发/测试/生产）都需要执行
3. 如有自定义字段，请在SQL中补充

---

## 历史记录

更早的变更记录请查看各功能模块的设计文档：
- `docs/MEETING_ROOM_DESIGN.md` - 会议室功能设计
- `docs/MEETING_ROOM_APP.md` - 会议室App端设计
