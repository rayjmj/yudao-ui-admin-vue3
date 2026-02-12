# 会议室菜单更新指南

## 快速开始

本指南帮助您快速完成会议室菜单结构的更新。

## 📋 更新前检查

- [ ] 确认已备份数据库
- [ ] 确认有数据库管理权限
- [ ] 确认HR系统一级菜单已存在（path='/hr'）

## 🚀 执行步骤

### 步骤1：备份数据（重要！）

连接数据库，执行备份命令：

```sql
-- 备份当前菜单表
CREATE TABLE system_menu_backup_20260212 AS 
SELECT * FROM system_menu WHERE deleted = 0;

-- 验证备份
SELECT COUNT(*) FROM system_menu_backup_20260212;
```

### 步骤2：清理旧数据（可选）

如果之前已经执行过旧版的会议室菜单SQL，需要先清理：

```sql
-- 获取HR系统菜单ID
SET @hr_parent_id = (SELECT id FROM system_menu WHERE path = '/hr' AND parent_id = 0 AND deleted = 0 LIMIT 1);

-- 删除旧的会议室菜单（如果存在）
DELETE FROM system_menu 
WHERE path IN ('meeting/meeting-room', 'meeting/booking') 
  AND parent_id = @hr_parent_id 
  AND deleted = 0;

-- 删除相关按钮权限
DELETE FROM system_menu 
WHERE permission LIKE 'hr:meeting-%' 
  AND type = 3 
  AND deleted = 0;
```

### 步骤3：执行新的菜单SQL

#### 方式A：使用命令行

```bash
# 进入项目目录
cd /path/to/yudao-ui-admin-vue3

# 执行SQL脚本
mysql -u your_username -p your_database < sql/mysql/meeting_room.sql
```

#### 方式B：使用数据库客户端

1. 打开 `sql/mysql/meeting_room.sql` 文件
2. 复制从 "3. 菜单 SQL" 开始的所有SQL语句
3. 在数据库客户端中执行

### 步骤4：验证菜单数据

```sql
-- 验证会议室目录菜单
SELECT id, name, type, path, parent_id 
FROM system_menu 
WHERE path = 'meeting' AND deleted = 0;

-- 验证会议室管理菜单
SELECT id, name, type, path, parent_id 
FROM system_menu 
WHERE path = 'meeting-room' AND deleted = 0;

-- 验证会议室预订菜单
SELECT id, name, type, path, parent_id 
FROM system_menu 
WHERE path = 'booking' AND deleted = 0;
```

### 步骤5：更新角色权限

登录系统后台：

1. 进入 **系统管理** > **角色管理**
2. 选择需要更新的角色（如：管理员、HR专员）
3. 点击 **菜单权限**
4. 勾选新的菜单结构：
   ```
   ☑ HR系统
     ☑ 会议室
       ☑ 会议室管理
       ☑ 会议室预订
   ```
5. 保存

### 步骤6：刷新前端

**选项A：清除缓存**
- Chrome/Edge: `Ctrl + Shift + Delete`（Windows）或 `Cmd + Shift + Delete`（Mac）
- 勾选 "缓存的图片和文件"
- 点击 "清除数据"

**选项B：硬刷新**
- Windows: `Ctrl + F5`
- Mac: `Cmd + Shift + R`

**选项C：退出重新登录**
1. 点击右上角头像
2. 选择 "退出登录"
3. 重新登录

## ✅ 验证清单

更新完成后，请逐项检查：

### 菜单显示
- [ ] 侧边栏中 "HR系统" 下能看到 "会议室" 菜单
- [ ] "会议室" 有向下箭头图标，可以展开
- [ ] 展开 "会议室" 后显示 "会议室管理" 和 "会议室预订"
- [ ] 菜单图标正确显示（日历图标）

### 页面跳转
- [ ] 点击 "会议室管理" 能打开页面
- [ ] 点击 "会议室预订" 能打开页面
- [ ] 页面内容加载正常
- [ ] 没有404错误

### 面包屑导航
- [ ] 会议室管理页面：`HR系统 > 会议室 > 会议室管理`
- [ ] 会议室预订页面：`HR系统 > 会议室 > 会议室预订`

### 功能测试
- [ ] 会议室管理：可以查看、新增、编辑、删除会议室
- [ ] 会议室预订：可以查看、预订会议室
- [ ] 按钮权限正常（根据角色显示/隐藏）

## 🔧 常见问题

### Q1: 看不到新菜单？

**原因**：缓存未清除或权限未分配

**解决**：
1. 清除浏览器缓存
2. 退出重新登录
3. 检查角色菜单权限

### Q2: 点击菜单报404错误？

**原因**：前端路由未更新或路径配置错误

**解决**：
1. 检查 `src/router/modules/remaining.ts` 路由配置
2. 确认路径：`meeting/meeting-room` 和 `meeting/booking`
3. 重启前端开发服务器

### Q3: 子菜单没有挂载到"会议室"下？

**原因**：SQL中的 parent_id 关系错误

**解决**：
```sql
-- 检查parent_id关系
SELECT m1.name as parent_name, m2.name as child_name, m2.path
FROM system_menu m1
JOIN system_menu m2 ON m2.parent_id = m1.id
WHERE m1.path = 'meeting' AND m1.deleted = 0 AND m2.deleted = 0;
```

### Q4: 多个环境如何同步？

**方案**：
1. 在开发环境测试成功后
2. 将 `meeting_room.sql` 提交到版本控制
3. 在测试/生产环境执行相同的SQL脚本
4. 更新各环境的角色权限

## 🔙 回滚方案

如果更新后出现问题，可以快速回滚：

```sql
-- 1. 删除新增的菜单
DELETE FROM system_menu 
WHERE path = 'meeting' 
  AND type = 1 
  AND deleted = 0;

-- 2. 从备份恢复旧菜单
INSERT INTO system_menu 
SELECT * FROM system_menu_backup_20260212 
WHERE path IN ('meeting/meeting-room', 'meeting/booking');

-- 3. 清除缓存，重新登录
```

## 📞 技术支持

如遇到问题，请提供以下信息：

1. **数据库查询结果**：
   ```sql
   SELECT id, name, type, path, parent_id 
   FROM system_menu 
   WHERE path LIKE '%meeting%' AND deleted = 0;
   ```

2. **错误截图**：浏览器控制台错误信息

3. **环境信息**：
   - 数据库版本
   - 前端框架版本
   - 浏览器版本

## 📚 相关文档

- [会议室菜单结构调整详细文档](./MEETING_MENU_RESTRUCTURE.md)
- [会议室功能设计文档](./MEETING_ROOM_DESIGN.md)
- [项目变更记录](./CHANGES.md)

---

**文档版本**: 1.0  
**更新时间**: 2026-02-12  
**适用版本**: yudao-ui-admin-vue3
