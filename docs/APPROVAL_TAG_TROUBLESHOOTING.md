# 审批标识不显示问题排查指南

## 问题现象

在会议室预订页面，需要审批的会议室（如"审批会议室A"）名称右侧没有显示橙色"审核"标签。

## 排查步骤

### 步骤1：检查数据库字段

在MySQL客户端中执行：

```sql
-- 1. 检查 need_approval 字段是否存在
DESC meeting_room;

-- 应该看到：
-- | need_approval | bit(1) | NO   |     | b'0'    |       |

-- 2. 检查具体会议室的数据
SELECT id, name, need_approval, status 
FROM meeting_room 
WHERE name = '审批会议室A' 
AND deleted = 0;

-- 预期结果：need_approval 应该是 1
```

**如果 `need_approval` 字段不存在**：
- 执行 `sql/mysql/ADD_APPROVAL_FIELD.sql`

**如果 `need_approval` 值是 0（而不是 1）**：
- 需要手动设置：
  ```sql
  UPDATE meeting_room 
  SET need_approval = b'1' 
  WHERE name = '审批会议室A' 
  AND deleted = 0;
  ```

### 步骤2：检查后端API返回数据

在浏览器中：

1. 打开会议室预订页面
2. 按 `F12` 打开开发者工具
3. 切换到 **Network（网络）** 标签
4. 刷新页面
5. 找到 `/meeting-room/page` 或 `/meeting-room/list` 请求
6. 查看 **Response（响应）** 数据

**预期数据格式**：
```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "id": 1,
        "name": "审批会议室A",
        "capacity": 10,
        "equipment": "",
        "needApproval": true,  // ← 关键字段，应该是 true
        "status": 0
      }
    ]
  }
}
```

**问题判断**：
- ❌ 如果 `needApproval` 字段**不存在** → 后端未更新，需要更新后端代码
- ❌ 如果 `needApproval` 值是 `false` → 数据库数据问题，参考步骤1
- ✅ 如果 `needApproval` 值是 `true` → 后端正常，继续步骤3

### 步骤3：检查前端类型定义

确认文件已更新：

**文件**：`src/api/hr/meetingRoom/index.ts`

```typescript
export interface MeetingRoomVO {
  id?: number
  name: string
  location?: string
  capacity?: number
  equipment?: string
  needApproval?: boolean  // ← 必须有这一行
  status: number
  sort?: number
  remark?: string
  createTime?: string
}
```

**如果没有 `needApproval` 字段**：
- 文件可能没有保存或更新
- 重新编辑文件，添加此字段

### 步骤4：检查前端渲染代码

**文件**：`src/views/hr/meeting/index.vue`

确认有这段代码：

```vue
<span class="room-name">
  {{ room.name }}
  <el-tag v-if="room.needApproval" type="warning" size="small" class="ml-2">审核</el-tag>
</span>
```

**检查点**：
- ✅ `v-if="room.needApproval"` 条件正确
- ✅ 标签文字是"审核"
- ✅ 类型是 `type="warning"`（橙色）

### 步骤5：清除缓存并重启

#### 前端服务重启

```bash
# 停止当前服务（Ctrl + C）
# 重新启动
npm run dev
```

#### 浏览器缓存清除

**方法1：硬刷新**
- Windows: `Ctrl + Shift + R` 或 `Ctrl + F5`
- Mac: `Cmd + Shift + R`

**方法2：无痕模式**
- 在无痕窗口中打开页面测试

**方法3：手动清除**
- Chrome/Edge: `F12` → `Application` → `Clear storage` → `Clear site data`

### 步骤6：在浏览器控制台调试

在浏览器开发者工具的 **Console（控制台）** 中执行：

```javascript
// 查看会议室数据
console.log($vm.$data.roomList)

// 或者在代码中添加调试
// 找到加载会议室的函数，添加：
console.log('会议室数据:', roomList)
console.log('审批会议室A的needApproval:', roomList.find(r => r.name === '审批会议室A')?.needApproval)
```

**预期输出**：
```javascript
{
  id: 1,
  name: "审批会议室A",
  needApproval: true,  // ← 应该是 true
  status: 0
}
```

## 常见原因和解决方案

### 原因1：数据库字段未添加或值错误

**症状**：
- 数据库中 `need_approval` 字段不存在
- 或者 `need_approval` 值是 0（应该是 1）

**解决**：
```sql
-- 添加字段
ALTER TABLE `meeting_room` 
ADD COLUMN `need_approval` bit(1) NOT NULL DEFAULT b'0' 
COMMENT '是否需要审批（0=否 1=是）' AFTER `equipment`;

-- 设置审批会议室A需要审批
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE name = '审批会议室A' 
AND deleted = 0;
```

### 原因2：后端VO未更新

**症状**：
- 数据库有字段，但API返回数据中没有 `needApproval`
- Network中看到的Response数据缺少此字段

**解决**：需要更新后端代码

**Java后端**：
```java
// MeetingRoomVO.java
@Data
public class MeetingRoomVO {
    private Long id;
    private String name;
    // ... 其他字段
    private Boolean needApproval;  // 新增这一行
    private Integer status;
    // ...
}

// MeetingRoomDO.java（实体类）
@TableName("meeting_room")
@Data
public class MeetingRoomDO {
    private Long id;
    private String name;
    // ... 其他字段
    @TableField("need_approval")
    private Boolean needApproval;  // 新增这一行
    private Integer status;
    // ...
}
```

重启后端服务后生效。

### 原因3：前端类型定义缺失

**症状**：
- TypeScript编译错误
- 或数据有但不显示

**解决**：确认 `src/api/hr/meetingRoom/index.ts` 已添加字段：

```typescript
export interface MeetingRoomVO {
  // ... 其他字段
  needApproval?: boolean  // 必须有这行
  // ...
}
```

### 原因4：浏览器缓存

**症状**：
- 代码已更新，但页面不变
- 刷新后仍看不到

**解决**：
1. 硬刷新：`Ctrl + Shift + R`（Windows）或 `Cmd + Shift + R`（Mac）
2. 清除站点数据：`F12` → `Application` → `Clear storage`
3. 使用无痕模式测试

### 原因5：条件判断问题

**可能的问题**：
- `needApproval` 字段类型不匹配
- 后端返回的是 `1/0` 而不是 `true/false`

**解决**：修改判断条件

```vue
<!-- 原来 -->
<el-tag v-if="room.needApproval" ...>审核</el-tag>

<!-- 改为更兼容的写法 -->
<el-tag v-if="room.needApproval === true || room.needApproval === 1" ...>审核</el-tag>
```

## 快速验证脚本

在浏览器Console中执行这个脚本进行快速诊断：

```javascript
// 获取当前页面的会议室数据
const checkApproval = () => {
  const roomList = document.querySelectorAll('.room-card');
  console.log('会议室总数:', roomList.length);
  
  // 检查每个会议室
  roomList.forEach((card, idx) => {
    const name = card.querySelector('.room-name')?.textContent?.trim();
    const hasTag = card.querySelector('.room-name .el-tag');
    console.log(`${idx + 1}. ${name} - 审批标签:`, hasTag ? '有' : '无');
  });
  
  console.log('\n请检查"审批会议室A"是否显示了橙色"审核"标签');
};

checkApproval();
```

## 最可能的问题

根据经验，最常见的问题是：

### 🔥 后端API未更新

**检查方法**：
1. 在会议室预订页面按 `F12`
2. 找到 `/meeting-room/page` 请求
3. 查看Response中是否有 `needApproval` 字段

**如果没有此字段**：
- 需要更新后端代码（Java VO类）
- 重启后端服务
- 重新测试

### 🔥 数据库值未设置

**检查方法**：
```sql
SELECT name, need_approval 
FROM meeting_room 
WHERE name = '审批会议室A';
```

**如果 `need_approval` 是 0**：
```sql
UPDATE meeting_room 
SET need_approval = b'1' 
WHERE name = '审批会议室A';
```

## 完整检查清单

- [ ] 数据库 `need_approval` 字段已添加
- [ ] "审批会议室A" 的 `need_approval` 值是 1
- [ ] 后端VO类已添加 `needApproval` 字段
- [ ] 后端服务已重启
- [ ] API返回数据包含 `needApproval: true`
- [ ] 前端类型定义已更新
- [ ] 前端渲染代码正确
- [ ] 前端服务已重启
- [ ] 浏览器缓存已清除
- [ ] 页面已硬刷新

## 需要帮助？

如果以上步骤都完成了但仍不显示，请提供：

1. **数据库查询结果**：
   ```sql
   SELECT id, name, need_approval FROM meeting_room WHERE name = '审批会议室A';
   ```

2. **API返回数据**：
   - F12 → Network → `/meeting-room/page` 的 Response

3. **浏览器控制台日志**：
   - 是否有错误信息

---

**文档版本**: 1.0  
**更新时间**: 2026-02-12
