# 会议室审批功能实施指南

## 快速开始

本指南帮助您快速部署会议室审批功能。

## 📋 前置检查

- [ ] 确认已备份数据库
- [ ] 确认有数据库修改权限
- [ ] 确认前端代码已更新

## 🚀 部署步骤

### 步骤1：备份数据库（重要！）

```sql
-- 备份会议室表
CREATE TABLE meeting_room_backup_20260212 AS 
SELECT * FROM meeting_room WHERE deleted = 0;

-- 验证备份
SELECT COUNT(*) FROM meeting_room_backup_20260212;
```

### 步骤2：执行数据库变更

#### 方式A：使用专用SQL文件（推荐）

```bash
cd /path/to/yudao-ui-admin-vue3
mysql -u your_username -p your_database < sql/mysql/ADD_APPROVAL_FIELD.sql
```

#### 方式B：手动执行SQL

**步骤1：检查字段是否已存在**

```sql
SELECT COLUMN_NAME 
FROM information_schema.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
  AND TABLE_NAME = 'meeting_room' 
  AND COLUMN_NAME = 'need_approval';
```

如果返回空结果，说明字段不存在，继续下一步。

**步骤2：添加字段**

```sql
-- 直接添加字段
ALTER TABLE `meeting_room` 
ADD COLUMN `need_approval` bit(1) NOT NULL DEFAULT b'0' 
COMMENT '是否需要审批（0=否 1=是）' AFTER `equipment`;
```

**如果提示字段已存在**，说明已经执行过，跳过此步骤。

**步骤3：验证字段**

```sql
DESC meeting_room;
```

### 步骤3：验证数据库变更

```sql
-- 查看表结构
DESC meeting_room;

-- 应该看到 need_approval 字段，类型为 bit(1)，默认值为 b'0'

-- 查看现有数据
SELECT id, name, need_approval FROM meeting_room;

-- 所有现有会议室的 need_approval 应该都是 0（否）
```

### 步骤4：更新前端代码

前端代码已经更新，确认以下文件：

1. **MeetingRoomForm.vue** - 表单添加了"需要审批"选项
2. **index.vue** - 预订页面显示审批标识

如果使用 Git：
```bash
git pull origin main
# 或者从特定分支拉取
```

### 步骤5：重启前端服务

```bash
# 开发环境
npm run dev

# 或生产环境
npm run build
```

### 步骤6：清除浏览器缓存

- **硬刷新**：`Ctrl + F5`（Windows）或 `Cmd + Shift + R`（Mac）
- **或清除缓存**：浏览器设置 → 清除缓存和Cookie

## ✅ 功能测试

### 测试1：创建不需要审批的会议室

1. 登录系统
2. 进入 **HR系统 > 会议室 > 会议室管理**
3. 点击 **新增** 按钮
4. 填写表单：
   - 名称：测试会议室A
   - 容量：10
   - **需要审批：选择"否"**（默认）
   - 状态：开启
5. 点击 **确定** 保存

**预期结果**：
- ✅ 保存成功
- ✅ 数据库中 `need_approval` 字段为 0

### 测试2：创建需要审批的会议室

1. 点击 **新增** 按钮
2. 填写表单：
   - 名称：董事会议室
   - 容量：20
   - **需要审批：选择"是"**
   - 状态：开启
3. 点击 **确定** 保存

**预期结果**：
- ✅ 保存成功
- ✅ 数据库中 `need_approval` 字段为 1

### 测试3：编辑会议室审批状态

1. 在会议室列表中，点击某个会议室的 **编辑** 按钮
2. 修改"需要审批"选项
3. 保存

**预期结果**：
- ✅ 修改成功
- ✅ 数据库中值已更新

### 测试4：预订页面显示

1. 进入 **HR系统 > 会议室 > 会议室预订**
2. 查看会议室列表

**预期结果**：
- ✅ **测试会议室A**：名称后**无标识**
- ✅ **董事会议室**：名称后显示 **橙色"需审批"标签**

### 测试5：标签样式

检查"需审批"标签：
- ✅ 颜色：橙色（warning）
- ✅ 尺寸：小号（small）
- ✅ 位置：会议室名称右侧
- ✅ 间距：与名称有适当间隔

## 🔧 常见问题

### Q1: 字段添加失败？

**错误信息**：`Duplicate column name 'need_approval'`

**原因**：字段已存在

**解决**：
```sql
-- 检查字段是否存在
SELECT COLUMN_NAME, DATA_TYPE, COLUMN_DEFAULT 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'meeting_room' AND COLUMN_NAME = 'need_approval';

-- 如果已存在，跳过此步骤
```

### Q2: 前端看不到"需要审批"选项？

**可能原因**：
1. 前端代码未更新
2. 浏览器缓存未清除
3. 前端服务未重启

**解决步骤**：
1. 确认文件已更新：`src/views/hr/meetingRoom/MeetingRoomForm.vue`
2. 清除浏览器缓存
3. 重启前端服务：`npm run dev`
4. 硬刷新页面：`Ctrl + F5`

### Q3: 保存时报错？

**错误信息**：`Unknown column 'need_approval'`

**原因**：后端 VO 类型未更新

**解决**：需要后端同步更新 `MeetingRoomVO` 类：

```java
@Data
public class MeetingRoomVO {
    // ... 其他字段
    private Boolean needApproval;  // 新增
    // ...
}
```

### Q4: 预订页面看不到标识？

**可能原因**：
1. API 返回的数据中没有 `needApproval` 字段
2. 前端代码未更新

**解决**：
1. 打开浏览器开发者工具（F12）
2. 查看网络请求，检查 API 返回数据
3. 确认 `needApproval` 字段存在
4. 如果不存在，需要后端更新 API

### Q5: 旧数据如何处理？

**问题**：已有的会议室需要设置为需要审批

**解决**：
```sql
-- 批量设置特定会议室需要审批
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE name IN ('董事会议室', '贵宾室', 'VIP会议室') 
AND deleted = 0;

-- 验证修改
SELECT id, name, need_approval 
FROM meeting_room 
WHERE need_approval = b'1';
```

## 🔙 回滚方案

如果需要回滚此功能：

```sql
-- 1. 删除 need_approval 字段
ALTER TABLE meeting_room DROP COLUMN need_approval;

-- 2. 验证字段已删除
DESC meeting_room;

-- 3. 恢复前端代码
git revert <commit_id>
```

## 📊 数据迁移示例

### 场景：将特定会议室设置为需要审批

```sql
-- 设置所有容量大于20人的会议室需要审批
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE capacity > 20 
AND deleted = 0;

-- 设置特定名称的会议室需要审批
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE name LIKE '%董事%' 
   OR name LIKE '%贵宾%' 
   OR name LIKE '%VIP%'
AND deleted = 0;

-- 验证修改
SELECT name, capacity, need_approval 
FROM meeting_room 
WHERE need_approval = b'1';
```

## 📝 验证清单

部署完成后，请逐项检查：

### 数据库
- [ ] `need_approval` 字段已添加
- [ ] 字段类型为 `bit(1)`
- [ ] 默认值为 `b'0'`
- [ ] 现有数据的 `need_approval` 都是 0

### 会议室管理页面
- [ ] 新增表单有"需要审批"选项
- [ ] 默认选中"否"
- [ ] 可以选择"是"或"否"
- [ ] 保存成功
- [ ] 编辑时可以修改

### 会议室预订页面
- [ ] 不需要审批的会议室无标识
- [ ] 需要审批的会议室有"需审批"标签
- [ ] 标签颜色正确（橙色）
- [ ] 标签位置正确（名称右侧）

### 功能测试
- [ ] 创建不需要审批的会议室
- [ ] 创建需要审批的会议室
- [ ] 编辑审批状态
- [ ] 标识正确显示

## 📚 相关文档

- [会议室审批功能详细文档](./MEETING_ROOM_APPROVAL_FEATURE.md)
- [项目变更记录](./CHANGES.md)
- [会议室功能设计](./MEETING_ROOM_DESIGN.md)

## 💡 最佳实践

### 审批规则建议

1. **按容量设置**：
   - 小会议室（≤10人）：不需要审批
   - 中会议室（11-20人）：不需要审批
   - 大会议室（>20人）：需要审批

2. **按重要性设置**：
   - 普通会议室：不需要审批
   - 董事会议室/VIP会议室：需要审批
   - 多功能厅：需要审批

3. **按设备设置**：
   - 基础设备（投影、白板）：不需要审批
   - 高级设备（视频会议、直播设备）：需要审批

### 用户沟通

部署后建议：
1. 发布功能说明，告知用户哪些会议室需要审批
2. 说明审批流程和时效
3. 提供紧急预订联系方式

---

**文档版本**: 1.0  
**更新时间**: 2026-02-12  
**适用版本**: yudao-ui-admin-vue3
