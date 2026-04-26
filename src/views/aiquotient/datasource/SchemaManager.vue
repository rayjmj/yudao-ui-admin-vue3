<template>
  <Dialog v-model="dialogVisible" title="表结构管理" width="860" :close-on-click-modal="false">
    <div v-loading="loading" class="schema-manager">
      <!-- 顶部统计 + 操作 -->
      <div class="schema-header">
        <div class="schema-stats">
          <span>共 <b>{{ tableList.length }}</b> 张表</span>
          <el-divider direction="vertical" />
          <span>已启用 <b class="text-primary">{{ checkedCount }}</b> 张</span>
          <el-divider direction="vertical" />
          <span>已禁用 <b class="text-danger">{{ tableList.length - checkedCount }}</b> 张</span>
        </div>
        <div class="schema-actions">
          <el-input
            v-model="searchKey"
            placeholder="搜索表名或备注"
            clearable
            class="!w-200px"
            :prefix-icon="Search"
          />
          <el-button type="primary" plain size="small" @click="handleCheckAll(true)">全部启用</el-button>
          <el-button type="warning" plain size="small" @click="handleCheckAll(false)">全部禁用</el-button>
        </div>
      </div>

      <!-- 表列表 -->
      <el-table
        :data="filteredTables"
        row-key="id"
        max-height="480"
        border
        size="small"
        @expand-change="handleExpandChange"
      >
        <el-table-column type="expand">
          <template #default="{ row }">
            <div v-loading="row._fieldsLoading" class="field-panel">
              <div v-if="row._fields && row._fields.length > 0" class="field-list">
                <div v-for="field in row._fields" :key="field.id" class="field-item">
                  <el-checkbox
                    :model-value="field.checked"
                    @change="(val: boolean) => handleFieldCheckedChange(field, val)"
                  />
                  <span class="field-name">{{ field.fieldName }}</span>
                  <el-tag size="small" type="info" class="field-type">{{ field.fieldType }}</el-tag>
                  <span class="field-comment">{{ field.customComment || field.fieldComment || '' }}</span>
                  <!-- 枚举值编辑 -->
                  <el-tooltip content="配置枚举值说明，帮助 AI 理解字段含义" placement="top">
                    <el-popover
                      placement="bottom"
                      width="300"
                      trigger="click"
                    >
                      <template #reference>
                        <el-tag
                          size="small"
                          :type="field.enumValues ? 'success' : 'info'"
                          class="cursor-pointer ml-4px"
                        >
                          {{ field.enumValues ? '枚举✓' : '枚举' }}
                        </el-tag>
                      </template>
                      <div>
                        <div class="text-13px text-gray-500 mb-8px">枚举值说明（如：0=启用,1=禁用）</div>
                        <el-input
                          :model-value="field.enumValues || ''"
                          type="textarea"
                          :rows="3"
                          placeholder="0=启用,1=禁用 或 male=男,female=女"
                          @change="(val: string) => handleEnumValuesChange(field, val)"
                        />
                      </div>
                    </el-popover>
                  </el-tooltip>
                </div>
              </div>
              <el-empty v-else description="暂无字段" :image-size="40" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="启用" width="60" align="center">
          <template #default="{ row }">
            <el-checkbox
              :model-value="row.checked"
              @change="(val: boolean) => handleTableCheckedChange(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="表名" prop="tableName" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <span :class="{ 'text-disabled': !row.checked }">{{ row.tableName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="原始注释" prop="tableComment" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="text-muted">{{ row.tableComment || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="自定义备注" min-width="200">
          <template #default="{ row }">
            <div class="comment-cell">
              <template v-if="editingCommentId === row.id">
                <el-input
                  v-model="editingCommentValue"
                  size="small"
                  placeholder="输入自定义备注"
                  @keyup.enter="saveComment(row)"
                  @blur="saveComment(row)"
                  ref="commentInputRef"
                />
              </template>
              <template v-else>
                <span
                  class="comment-text"
                  @click="startEditComment(row)"
                >
                  {{ row.customComment || '点击编辑' }}
                </span>
                <el-icon class="comment-edit-icon" @click="startEditComment(row)"><Edit /></el-icon>
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { Search, Edit } from '@element-plus/icons-vue'
import { AqDatasourceApi, AqTableVO, AqFieldVO } from '@/api/aiquotient/datasource'

defineOptions({ name: 'SchemaManager' })

const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const datasourceId = ref<number>()
const tableList = ref<(AqTableVO & { _fields?: AqFieldVO[]; _fieldsLoading?: boolean; _fieldsLoaded?: boolean })[]>([])
const searchKey = ref('')

// 编辑备注状态
const editingCommentId = ref<number>()
const editingCommentValue = ref('')
const commentInputRef = ref()

/** 打开弹窗 */
const open = async (dsId: number) => {
  datasourceId.value = dsId
  dialogVisible.value = true
  searchKey.value = ''
  await loadTables()
}
defineExpose({ open })

/** 加载表列表 */
const loadTables = async () => {
  loading.value = true
  try {
    const data = await AqDatasourceApi.getTableList(datasourceId.value!)
    tableList.value = data.map((t: AqTableVO) => ({
      ...t,
      _fields: undefined,
      _fieldsLoading: false,
      _fieldsLoaded: false
    }))
  } finally {
    loading.value = false
  }
}

/** 已启用表数量 */
const checkedCount = computed(() => tableList.value.filter((t) => t.checked).length)

/** 过滤后的表列表 */
const filteredTables = computed(() => {
  if (!searchKey.value) return tableList.value
  const key = searchKey.value.toLowerCase()
  return tableList.value.filter(
    (t) =>
      t.tableName.toLowerCase().includes(key) ||
      (t.tableComment || '').toLowerCase().includes(key) ||
      (t.customComment || '').toLowerCase().includes(key)
  )
})

/** 展开行时加载字段 */
const handleExpandChange = async (row: any, expandedRows: any[]) => {
  if (!expandedRows.includes(row)) return // 收起操作
  if (row._fieldsLoaded) return
  row._fieldsLoading = true
  try {
    row._fields = await AqDatasourceApi.getFieldList(row.id)
    row._fieldsLoaded = true
  } finally {
    row._fieldsLoading = false
  }
}

/** 单个表勾选变化 */
const handleTableCheckedChange = async (row: any, val: boolean) => {
  try {
    await AqDatasourceApi.updateTableChecked({
      datasourceId: datasourceId.value!,
      tables: [{ id: row.id, checked: val }]
    })
    row.checked = val
  } catch {
    message.error('更新失败')
  }
}

/** 全部启用/禁用 */
const handleCheckAll = async (checked: boolean) => {
  const tables = tableList.value.map((t) => ({ id: t.id, checked }))
  try {
    await AqDatasourceApi.updateTableChecked({
      datasourceId: datasourceId.value!,
      tables
    })
    tableList.value.forEach((t) => (t.checked = checked))
    message.success(checked ? '已全部启用' : '已全部禁用')
  } catch {
    message.error('更新失败')
  }
}

/** 字段勾选变化 */
const handleFieldCheckedChange = async (field: AqFieldVO, val: boolean) => {
  try {
    await AqDatasourceApi.updateFieldChecked(field.id, val)
    field.checked = val
  } catch {
    message.error('更新失败')
  }
}

/** 枚举值保存 */
const handleEnumValuesChange = async (field: any, val: string) => {
  try {
    await AqDatasourceApi.updateFieldEnumValues(field.id, val)
    field.enumValues = val
    message.success('枚举值已保存')
  } catch {
    message.error('保存失败')
  }
}

/** 开始编辑备注 */
const startEditComment = (row: any) => {
  editingCommentId.value = row.id
  editingCommentValue.value = row.customComment || ''
  nextTick(() => {
    commentInputRef.value?.focus()
  })
}

/** 保存备注 */
const saveComment = async (row: any) => {
  if (editingCommentId.value !== row.id) return
  try {
    await AqDatasourceApi.updateComment({
      id: row.id,
      type: 'table',
      customComment: editingCommentValue.value
    })
    row.customComment = editingCommentValue.value
  } catch {
    message.error('保存失败')
  }
  editingCommentId.value = undefined
}
</script>
<style scoped>
.schema-manager {
  min-height: 300px;
}

.schema-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.schema-stats {
  font-size: 14px;
  color: #606266;
}

.schema-stats b {
  font-weight: 600;
}

.schema-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.text-primary {
  color: #409eff;
}

.text-danger {
  color: #f56c6c;
}

.text-disabled {
  color: #c0c4cc;
  text-decoration: line-through;
}

.text-muted {
  color: #909399;
}

/* 字段面板 */
.field-panel {
  padding: 12px 20px;
  background: #fafafa;
}

.field-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
}

.field-item {
  display: flex;
  padding: 4px 8px;
  font-size: 13px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  align-items: center;
  gap: 6px;
}

.field-name {
  font-weight: 500;
  color: #303133;
}

.field-type {
  font-size: 11px !important;
}

.field-comment {
  max-width: 160px;
  overflow: hidden;
  font-size: 12px;
  color: #909399;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 备注编辑 */
.comment-cell {
  display: flex;
  align-items: center;
  gap: 4px;
}

.comment-text {
  font-size: 13px;
  color: #909399;
  cursor: pointer;
}

.comment-text:hover {
  color: #409eff;
}

.comment-edit-icon {
  font-size: 14px;
  color: #c0c4cc;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}

.comment-cell:hover .comment-edit-icon {
  color: #409eff;
  opacity: 1;
}
</style>
