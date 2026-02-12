# 会议室审批功能

## 功能概述

在会议室管理中添加"需要审批"选项，允许管理员设置某个会议室是否需要审批才能预订。带审批标识的会议室在预订页面会显示明确标识。

## 功能需求

1. **会议室管理页面**：在新建/编辑会议室时，添加"需要审批"选项，默认为"否"
2. **会议室预订页面**：在会议室名称右侧显示"需审批"标识（如果该会议室需要审批）

## 数据库变更

### 1. 修改表结构

在 `meeting_room` 表中添加 `need_approval` 字段：

```sql
-- 新表创建时包含此字段
CREATE TABLE IF NOT EXISTS `meeting_room` (
  ...
  `need_approval` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否需要审批（0=否 1=是）',
  ...
);

-- 已存在的表添加字段
ALTER TABLE `meeting_room` 
ADD COLUMN IF NOT EXISTS `need_approval` bit(1) NOT NULL DEFAULT b'0' 
COMMENT '是否需要审批（0=否 1=是）' AFTER `equipment`;
```

### 字段说明

- **字段名**：`need_approval`
- **类型**：`bit(1)` 
- **默认值**：`b'0'`（否）
- **说明**：
  - `0` = 否，不需要审批，可直接预订
  - `1` = 是，需要审批，预订后需等待审批通过
- **位置**：在 `equipment` 字段之后

## 前端实现

### 1. 会议室管理页面

**文件**：`src/views/hr/meetingRoom/MeetingRoomForm.vue`

#### 表单字段添加

```vue
<el-form-item label="需要审批" prop="needApproval">
  <el-radio-group v-model="formData.needApproval">
    <el-radio :value="false">否</el-radio>
    <el-radio :value="true">是</el-radio>
  </el-radio-group>
  <div class="text-xs text-gray-400 mt-1">开启后，预订此会议室需要审批</div>
</el-form-item>
```

#### 数据模型

```typescript
const formData = ref<MeetingRoomVO>({
  id: undefined,
  name: '',
  location: '',
  capacity: 10,
  equipment: '',
  needApproval: false,  // 新增字段，默认为 false
  status: CommonStatusEnum.ENABLE,
  sort: 0,
  remark: ''
})
```

#### 功能说明

- **默认值**：`false`（否，不需要审批）
- **显示位置**：在"设备"字段之后，"状态"字段之前
- **提示文字**：开启后，预订此会议室需要审批

### 2. 会议室预订页面

**文件**：`src/views/hr/meeting/index.vue`

#### 显示审批标识

```vue
<div class="room-head">
  <span class="room-name">
    {{ room.name }}
    <el-tag v-if="room.needApproval" type="warning" size="small" class="ml-2">
      需审批
    </el-tag>
  </span>
  <span class="room-status">
    <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="room.status" />
  </span>
  <!-- ... -->
</div>
```

#### 功能说明

- **显示条件**：当 `room.needApproval` 为 `true` 时显示
- **标识样式**：橙色警告标签（`type="warning"`）
- **标识文字**：需审批
- **显示位置**：会议室名称右侧

## 使用场景

### 场景1：普通会议室（不需要审批）

1. 管理员创建会议室，"需要审批"选择"否"（默认）
2. 用户在预订页面看到该会议室，名称后**无标识**
3. 用户点击"立即预定"，**直接预订成功**

### 场景2：需要审批的会议室

1. 管理员创建会议室（如：董事会议室），"需要审批"选择"是"
2. 用户在预订页面看到该会议室，名称后显示 **"需审批"** 橙色标签
3. 用户点击"立即预定"，预订后状态为**"审核中"**
4. 管理员在后台审批通过后，预订状态变为**"已预约"**

## 业务流程

### 不需要审批的会议室

```
用户预订 → 立即成功（状态：已预约）→ 可以使用
```

### 需要审批的会议室

```
用户预订 → 提交申请（状态：审核中）→ 管理员审批 → 审批通过（状态：已预约）→ 可以使用
                                            ↓
                                        审批拒绝 → 预订失败（状态：已取消）
```

## 视觉设计

### 会议室管理页面

**新增会议室表单**：
```
┌─────────────────────────────────────┐
│ 新增会议室                           │
├─────────────────────────────────────┤
│ 名称*   [_____________________]     │
│ 位置    [_____________________]     │
│ 容量    [10] 人                     │
│ 设备    [_____________________]     │
│                                     │
│ 需要审批 ○ 否  ○ 是                │
│         开启后，预订此会议室需要审批 │
│                                     │
│ 状态*   ● 开启  ○ 关闭              │
│ 排序    [0]                         │
│ 备注    [_____________________]     │
│                                     │
│           [确定]  [取消]            │
└─────────────────────────────────────┘
```

### 会议室预订页面

**不需要审批的会议室**：
```
┌──────────────────────────────────────┐
│ 会议室A                   [立即预定] │
│ 👤 可容纳 10 人                      │
│ ▓▓░░░░░░░░░░░░░░░░░░░░░              │
│ 8:00   13:00   18:00   23:00         │
└──────────────────────────────────────┘
```

**需要审批的会议室**：
```
┌──────────────────────────────────────┐
│ 董事会议室 [需审批]       [立即预定] │
│ 👤 可容纳 20 人                      │
│ ░░░░░░░░░░░░░░░░░░░░░░░              │
│ 8:00   13:00   18:00   23:00         │
└──────────────────────────────────────┘
```

## 数据库迁移

### 执行步骤

1. **备份数据**
   ```sql
   CREATE TABLE meeting_room_backup_20260212 AS 
   SELECT * FROM meeting_room WHERE deleted = 0;
   ```

2. **执行SQL脚本**
   ```bash
   mysql -u username -p database < sql/mysql/meeting_room.sql
   ```
   
   或手动执行：
   ```sql
   ALTER TABLE `meeting_room` 
   ADD COLUMN IF NOT EXISTS `need_approval` bit(1) NOT NULL DEFAULT b'0' 
   COMMENT '是否需要审批（0=否 1=是）' AFTER `equipment`;
   ```

3. **验证字段**
   ```sql
   DESC meeting_room;
   ```

4. **验证数据**
   ```sql
   SELECT id, name, need_approval FROM meeting_room;
   ```

### 兼容性

- 新字段有默认值 `b'0'`，不影响现有数据
- 现有会议室自动设置为"不需要审批"
- 可以逐步修改需要审批的会议室

## API 接口影响

### 后端 VO 类型

需要在 `MeetingRoomVO` 中添加 `needApproval` 字段：

```java
// MeetingRoomVO.java
@Data
public class MeetingRoomVO {
    private Long id;
    private String name;
    private String location;
    private Integer capacity;
    private String equipment;
    private Boolean needApproval;  // 新增
    private Integer status;
    private Integer sort;
    private String remark;
    // ... getter/setter
}
```

### 前端 TypeScript 类型

需要在类型定义中添加：

```typescript
// src/api/hr/meetingRoom/types.ts
export interface MeetingRoomVO {
  id?: number
  name: string
  location?: string
  capacity?: number
  equipment?: string
  needApproval?: boolean  // 新增
  status: number
  sort?: number
  remark?: string
}
```

## 测试要点

### 功能测试

- [ ] 新建会议室，"需要审批"默认为"否"
- [ ] 新建会议室，可以选择"是"或"否"
- [ ] 编辑会议室，可以修改"需要审批"选项
- [ ] 保存后，数据库中 `need_approval` 字段正确更新
- [ ] 预订页面，不需要审批的会议室名称后无标识
- [ ] 预订页面，需要审批的会议室名称后显示"需审批"标签
- [ ] 标签样式正确（橙色，小尺寸）

### 业务测试

- [ ] 不需要审批的会议室，预订后直接成功
- [ ] 需要审批的会议室，预订后状态为"审核中"
- [ ] 需要审批的会议室，审批通过后状态变为"已预约"

### 兼容性测试

- [ ] 旧数据（没有 `need_approval` 字段）升级后正常显示
- [ ] 数据迁移后，现有会议室默认为"不需要审批"
- [ ] API 接口向前兼容，不影响现有功能

## 后续扩展

### 可能的功能扩展

1. **审批流程配置**
   - 一级审批（部门主管）
   - 二级审批（总经理）
   - 自动审批规则

2. **审批通知**
   - 邮件通知审批人
   - 站内消息提醒
   - 审批结果通知预订人

3. **审批记录**
   - 审批历史查询
   - 审批人和审批时间
   - 审批意见记录

4. **灵活审批规则**
   - 按时间段设置（工作日需审批，周末不需要）
   - 按人员设置（普通员工需审批，高管不需要）
   - 按预订时长设置（超过2小时需审批）

## 修改文件清单

### SQL脚本
- ✏️ `sql/mysql/meeting_room.sql` - 添加 `need_approval` 字段

### 前端页面
- ✏️ `src/views/hr/meetingRoom/MeetingRoomForm.vue` - 添加"需要审批"表单项
- ✏️ `src/views/hr/meeting/index.vue` - 显示审批标识

### 文档
- 📝 `docs/MEETING_ROOM_APPROVAL_FEATURE.md` - 本文档

## 注意事项

1. **数据库字段类型**：使用 `bit(1)` 而非 `tinyint`，与其他布尔字段保持一致
2. **默认值**：确保默认值为 `b'0'`（否），避免影响现有会议室
3. **显示样式**：使用 `type="warning"` 的橙色标签，醒目但不突兀
4. **用户体验**：标签显示在名称右侧，与状态标签分开，避免混淆

---

**更新时间**: 2026-02-12  
**功能类型**: 新增功能  
**影响范围**: 会议室管理、会议室预订
