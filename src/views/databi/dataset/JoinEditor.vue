<template>
  <div class="join-editor">
    <!-- Left: table list -->
    <div class="join-sidebar">
      <div class="join-sidebar-header">可用表</div>
      <div v-if="tablesLoading" class="join-sidebar-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
      </div>
      <div v-else class="join-sidebar-list">
        <div
          v-for="table in availableTables"
          :key="table.tableName"
          class="join-sidebar-item"
          :class="{ 'is-added': isTableAdded(table.tableName) }"
          @click="addTable(table)"
        >
          <el-icon class="join-sidebar-item-icon"><Grid /></el-icon>
          <span class="join-sidebar-item-name" :title="table.tableName">{{ table.tableName }}</span>
          <span v-if="table.tableComment" class="join-sidebar-item-comment">{{ table.tableComment }}</span>
          <el-icon v-if="!isTableAdded(table.tableName)" class="join-sidebar-item-add"><Plus /></el-icon>
          <el-tag v-else size="small" type="success" class="join-sidebar-item-added-tag">已添加</el-tag>
        </div>
        <div v-if="!tablesLoading && availableTables.length === 0" class="join-sidebar-empty">
          暂无表数据
        </div>
      </div>
    </div>

    <!-- Right: JOIN builder -->
    <div class="join-main">
      <!-- Empty state -->
      <div v-if="localConfig.tables.length === 0" class="join-main-empty">
        <el-icon class="join-main-empty-icon"><Connection /></el-icon>
        <p>从左侧选择表添加到 JOIN 区域</p>
      </div>

      <!-- Table cards -->
      <div v-else class="join-canvas">
        <div v-for="(tableItem, tIdx) in localConfig.tables" :key="tableItem.name" class="join-table-card">
          <div class="join-table-card-header">
            <span class="join-table-card-name">{{ tableItem.name }}</span>
            <div class="join-table-card-actions">
              <el-input
                v-model="tableItem.alias"
                size="small"
                placeholder="别名"
                class="join-alias-input"
                @change="emitChange"
              />
              <el-button
                link
                type="danger"
                size="small"
                @click="removeTable(tIdx)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
          <div class="join-table-card-fields">
            <div v-if="tableFields[tableItem.name]" class="join-field-list">
              <div
                v-for="field in tableFields[tableItem.name]"
                :key="field.fieldName"
                class="join-field-item"
              >
                <span class="join-field-name">{{ field.fieldName }}</span>
                <span class="join-field-type">{{ field.fieldType }}</span>
              </div>
            </div>
            <div v-else class="join-field-loading">
              <el-icon class="is-loading"><Loading /></el-icon> 加载字段...
            </div>
          </div>
        </div>
      </div>

      <!-- JOIN conditions -->
      <div v-if="localConfig.tables.length >= 2" class="join-conditions-section">
        <div class="join-conditions-header">
          <span>JOIN 条件</span>
          <el-button size="small" type="primary" @click="addJoin">
            <el-icon><Plus /></el-icon> 添加 JOIN
          </el-button>
        </div>

        <div
          v-for="(join, jIdx) in localConfig.joins"
          :key="jIdx"
          class="join-condition-row"
        >
          <el-select v-model="join.type" size="small" class="join-type-select" @change="emitChange">
            <el-option label="LEFT JOIN" value="LEFT"/>
            <el-option label="INNER JOIN" value="INNER"/>
            <el-option label="RIGHT JOIN" value="RIGHT"/>
            <el-option label="FULL JOIN" value="FULL"/>
          </el-select>

          <el-select v-model="join.leftTable" size="small" class="join-table-select" placeholder="左表" @change="emitChange">
            <el-option
              v-for="t in localConfig.tables"
              :key="t.name"
              :label="t.alias || t.name"
              :value="t.name"
            />
          </el-select>

          <span class="join-on-label">ON</span>

          <el-select v-model="join.rightTable" size="small" class="join-table-select" placeholder="右表" @change="emitChange">
            <el-option
              v-for="t in localConfig.tables"
              :key="t.name"
              :label="t.alias || t.name"
              :value="t.name"
            />
          </el-select>

          <div class="join-conditions-list">
            <div
              v-for="(cond, cIdx) in join.conditions"
              :key="cIdx"
              class="join-cond-item"
            >
              <el-select v-model="cond.leftField" size="small" class="join-field-select" placeholder="左字段" @change="emitChange">
                <el-option
                  v-for="f in tableFields[join.leftTable] || []"
                  :key="f.fieldName"
                  :label="f.fieldName"
                  :value="f.fieldName"
                />
              </el-select>
              <span class="join-eq-label">=</span>
              <el-select v-model="cond.rightField" size="small" class="join-field-select" placeholder="右字段" @change="emitChange">
                <el-option
                  v-for="f in tableFields[join.rightTable] || []"
                  :key="f.fieldName"
                  :label="f.fieldName"
                  :value="f.fieldName"
                />
              </el-select>
              <el-button link type="danger" size="small" @click="removeCondition(jIdx, cIdx)">
                <el-icon><Minus /></el-icon>
              </el-button>
            </div>
            <el-button size="small" link type="primary" @click="addCondition(jIdx)">
              <el-icon><Plus /></el-icon> 添加条件
            </el-button>
          </div>

          <el-button link type="danger" class="join-remove-btn" @click="removeJoin(jIdx)">
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { DatasourceApi, type FieldMetaVO, type TableMetaVO } from '@/api/databi/datasource'

defineOptions({ name: 'DatabiJoinEditor' })

interface JoinCondition {
  leftField: string
  rightField: string
}

interface JoinConfig {
  leftTable: string
  rightTable: string
  type: string
  conditions: JoinCondition[]
}

interface TableItem {
  name: string
  alias: string
}

interface JoinEditorConfig {
  tables: TableItem[]
  joins: JoinConfig[]
}

const props = defineProps<{
  modelValue?: any
  datasourceId?: number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: any]
}>()

const availableTables = ref<TableMetaVO[]>([])
const tablesLoading = ref(false)
const tableFields = reactive<Record<string, FieldMetaVO[]>>({})

const defaultConfig = (): JoinEditorConfig => ({ tables: [], joins: [] })

const localConfig = reactive<JoinEditorConfig>(
  props.modelValue
    ? JSON.parse(JSON.stringify(props.modelValue))
    : defaultConfig()
)

watch(
  () => props.modelValue,
  (val) => {
    if (!val) return
    const parsed: JoinEditorConfig = JSON.parse(JSON.stringify(val))
    localConfig.tables = parsed.tables || []
    localConfig.joins = parsed.joins || []
  }
)

watch(
  () => props.datasourceId,
  (id) => {
    if (id) loadTables(id)
  },
  { immediate: true }
)

async function loadTables(id: number) {
  tablesLoading.value = true
  try {
    availableTables.value = (await DatasourceApi.getTables(id)) as TableMetaVO[]
  } catch (_) {
    availableTables.value = []
  } finally {
    tablesLoading.value = false
  }
}

async function loadFields(tableName: string) {
  if (!props.datasourceId || tableFields[tableName]) return
  try {
    const fields = (await DatasourceApi.getFields(props.datasourceId, tableName)) as FieldMetaVO[]
    tableFields[tableName] = fields
  } catch (_) {
    tableFields[tableName] = []
  }
}

function isTableAdded(tableName: string) {
  return localConfig.tables.some((t) => t.name === tableName)
}

function addTable(table: TableMetaVO) {
  if (isTableAdded(table.tableName)) return
  localConfig.tables.push({ name: table.tableName, alias: '' })
  loadFields(table.tableName)
  emitChange()
}

function removeTable(idx: number) {
  const removed = localConfig.tables[idx]
  localConfig.tables.splice(idx, 1)
  // Remove joins that reference this table
  for (let i = localConfig.joins.length - 1; i >= 0; i--) {
    const j = localConfig.joins[i]
    if (j.leftTable === removed.name || j.rightTable === removed.name) {
      localConfig.joins.splice(i, 1)
    }
  }
  emitChange()
}

function addJoin() {
  const tables = localConfig.tables
  localConfig.joins.push({
    type: 'LEFT',
    leftTable: tables[0]?.name || '',
    rightTable: tables[1]?.name || '',
    conditions: [{ leftField: '', rightField: '' }]
  })
  emitChange()
}

function removeJoin(idx: number) {
  localConfig.joins.splice(idx, 1)
  emitChange()
}

function addCondition(joinIdx: number) {
  localConfig.joins[joinIdx].conditions.push({ leftField: '', rightField: '' })
  emitChange()
}

function removeCondition(joinIdx: number, condIdx: number) {
  localConfig.joins[joinIdx].conditions.splice(condIdx, 1)
  emitChange()
}

function emitChange() {
  emit('update:modelValue', JSON.parse(JSON.stringify(localConfig)))
}

onMounted(() => {
  // Load fields for already-added tables
  for (const t of localConfig.tables) {
    loadFields(t.name)
  }
})
</script>

<style scoped lang="scss">
.join-editor {
  display: flex;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  overflow: hidden;
  min-height: 400px;
  background: #fff;
}

.join-sidebar {
  width: 200px;
  flex-shrink: 0;
  border-right: 1px solid #ebeef5;
  background: #fafafa;
  display: flex;
  flex-direction: column;
}

.join-sidebar-header {
  padding: 10px 12px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
  background: #f5f7fa;
}

.join-sidebar-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #909399;
}

.join-sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0;
}

.join-sidebar-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  cursor: pointer;
  font-size: 12px;
  color: #606266;
  transition: background 0.15s;

  &:hover {
    background: #ecf5ff;
    color: #409eff;
  }

  &.is-added {
    opacity: 0.6;
    cursor: default;
    pointer-events: none;
  }
}

.join-sidebar-item-icon {
  color: #909399;
  flex-shrink: 0;
}

.join-sidebar-item-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.join-sidebar-item-comment {
  font-size: 11px;
  color: #c0c4cc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 60px;
}

.join-sidebar-item-add {
  color: #409eff;
  flex-shrink: 0;
}

.join-sidebar-item-added-tag {
  flex-shrink: 0;
}

.join-sidebar-empty {
  padding: 20px 12px;
  text-align: center;
  color: #c0c4cc;
  font-size: 12px;
}

.join-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 16px;
  gap: 16px;
}

.join-main-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  gap: 12px;
}

.join-main-empty-icon {
  font-size: 48px;
}

.join-canvas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.join-table-card {
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  overflow: hidden;
  min-width: 180px;
  max-width: 240px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.join-table-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: #409eff;
  color: #fff;
  gap: 6px;
}

.join-table-card-name {
  font-size: 12px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.join-table-card-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.join-alias-input {
  width: 70px;

  :deep(.el-input__inner) {
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
    border-color: rgba(255, 255, 255, 0.4);
    font-size: 11px;

    &::placeholder {
      color: rgba(255, 255, 255, 0.6);
    }
  }
}

.join-table-card-fields {
  padding: 4px 0;
  max-height: 180px;
  overflow-y: auto;
}

.join-field-list {
  display: flex;
  flex-direction: column;
}

.join-field-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 3px 10px;
  font-size: 11px;
  color: #606266;
  border-top: 1px solid #f5f7fa;

  &:first-child {
    border-top: none;
  }
}

.join-field-name {
  font-weight: 500;
}

.join-field-type {
  color: #c0c4cc;
  font-size: 10px;
}

.join-field-loading {
  padding: 8px 10px;
  font-size: 11px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 6px;
}

.join-conditions-section {
  border-top: 1px solid #ebeef5;
  padding-top: 12px;
}

.join-conditions-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.join-condition-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  margin-bottom: 8px;
  background: #fafafa;
}

.join-type-select {
  width: 120px;
}

.join-table-select {
  width: 130px;
}

.join-on-label {
  font-size: 12px;
  color: #909399;
  align-self: center;
  padding: 0 4px;
}

.join-conditions-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 300px;
}

.join-cond-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.join-field-select {
  width: 130px;
}

.join-eq-label {
  font-size: 13px;
  color: #606266;
  padding: 0 2px;
}

.join-remove-btn {
  align-self: flex-start;
  margin-top: 2px;
}
</style>
