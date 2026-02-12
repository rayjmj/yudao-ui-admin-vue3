# 审批标识不显示 - 快速修复

## 问题：审批会议室没有显示"审核"标签

## 🚀 快速诊断（3分钟）

### 第1步：执行诊断SQL

在MySQL客户端中执行：

```bash
mysql -u root -p your_database < sql/mysql/CHECK_AND_FIX_APPROVAL.sql
```

或手动复制粘贴执行这个查询：

```sql
-- 检查"审批会议室A"的数据
SELECT id, name, need_approval, status 
FROM meeting_room 
WHERE name = '审批会议室A' 
AND deleted = 0;
```

**结果判断**：

| need_approval 值 | 问题 | 解决方案 |
|-----------------|------|---------|
| 1 | 数据正确 | 继续第2步 |
| 0 | 数据错误 | 执行下面的修复SQL |
| 字段不存在 | 字段未添加 | 执行 `ADD_APPROVAL_FIELD.sql` |

**修复SQL（如果 need_approval = 0）**：
```sql
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE name = '审批会议室A' 
AND deleted = 0;
```

### 第2步：检查API返回数据

1. 浏览器打开会议室预订页面
2. 按 `F12` 打开开发者工具
3. 切换到 **Network** 标签
4. 刷新页面
5. 找到 `/meeting-room/page` 请求
6. 点击查看 **Response**

**查找这个字段**：
```json
{
  "name": "审批会议室A",
  "needApproval": true  // ← 必须有这个字段且值为 true
}
```

**如果没有 `needApproval` 字段**：
- 问题在后端，需要更新后端代码（见下方）

### 第3步：清除缓存并测试

```bash
# 1. 重启前端服务
# Ctrl + C 停止
npm run dev

# 2. 硬刷新浏览器
# Windows: Ctrl + Shift + R
# Mac: Cmd + Shift + R
```

## 🔧 最可能的问题和解决方案

### 问题1：数据库值是 0（最常见）

**原因**：字段添加成功了，但"审批会议室A"的值没有设置为 1

**快速修复**：
```sql
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE name = '审批会议室A' 
AND deleted = 0;

-- 验证
SELECT name, need_approval FROM meeting_room WHERE name = '审批会议室A';
-- 应该显示：审批会议室A | 1
```

### 问题2：后端未更新（第二常见）

**症状**：数据库有字段且值正确，但API返回数据没有 `needApproval`

**解决**：需要更新后端Java代码

**必须修改的文件**：
1. `MeetingRoomVO.java`（VO类）
2. `MeetingRoomDO.java`（实体类）

**代码示例**：
```java
// MeetingRoomVO.java
@Data
public class MeetingRoomVO {
    private Long id;
    private String name;
    private String location;
    private Integer capacity;
    private String equipment;
    private Boolean needApproval;  // ← 添加这一行
    private Integer status;
    private Integer sort;
    private String remark;
}

// MeetingRoomDO.java
@TableName("meeting_room")
@Data
public class MeetingRoomDO extends BaseDO {
    private Long id;
    private String name;
    private String location;
    private Integer capacity;
    private String equipment;
    @TableField("need_approval")  // ← 映射数据库字段
    private Boolean needApproval;  // ← 添加这一行
    private Integer status;
    private Integer sort;
    private String remark;
}
```

**重启后端服务后生效**。

### 问题3：浏览器缓存

**症状**：代码都改了，但页面没变化

**解决**：
```
1. Ctrl + Shift + R（硬刷新）
2. 或使用无痕模式打开
3. 或 F12 → Application → Clear site data
```

## 📋 完整修改文件清单

### 已完成（前端）
- ✅ `src/api/hr/meetingRoom/index.ts` - 添加 `needApproval?: boolean`
- ✅ `src/views/hr/meetingRoom/MeetingRoomForm.vue` - 添加表单选项
- ✅ `src/views/hr/meeting/index.vue` - 显示审批标签

### 需要完成（数据库）
- ⏳ 添加 `need_approval` 字段
- ⏳ 设置"审批会议室A"的值为 1

### 需要完成（后端 - 如果API无数据）
- ⏳ 更新 `MeetingRoomVO.java`
- ⏳ 更新 `MeetingRoomDO.java`
- ⏳ 重启后端服务

## 💡 快速测试

### 一键诊断命令

```sql
-- 复制粘贴到MySQL客户端，立即知道问题
SELECT 
  CASE 
    WHEN name = '审批会议室A' AND need_approval = b'1' THEN '✓ 数据正确，应该会显示标签'
    WHEN name = '审批会议室A' AND need_approval = b'0' THEN '✗ need_approval = 0，需要改为 1'
    ELSE '? 会议室不存在或数据异常'
  END AS diagnosis
FROM meeting_room 
WHERE name = '审批会议室A' 
AND deleted = 0
LIMIT 1;
```

**如果显示"需要改为 1"**，执行：
```sql
UPDATE meeting_room SET need_approval = b'1' WHERE name = '审批会议室A' AND deleted = 0;
```

刷新页面即可看到标签！

---

**紧急救助**: 如果仍然不显示，请在浏览器Console中执行：
```javascript
console.log('会议室数据:', document.querySelector('.room-list').__vue__?.roomList)
```
并将输出结果提供给开发人员。
