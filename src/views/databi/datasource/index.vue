<template>
  <div class="ds-container">
    <!-- 左侧数据源列表 -->
    <div class="ds-left">
      <div class="ds-left__header">
        <span class="ds-left__title">数据源</span>
        <el-button
          type="primary"
          size="small"
          @click="openForm('create')"
          v-hasPermi="['databi:datasource:create']"
        >
          <Icon icon="ep:plus" class="mr-4px" /> 新增
        </el-button>
      </div>
      <div class="ds-left__search">
        <el-input
          v-model="searchText"
          placeholder="搜索数据源"
          prefix-icon="Search"
          clearable
          size="small"
        />
      </div>
      <el-scrollbar class="ds-left__list">
        <div v-for="group in filteredGroups" :key="group.type" class="ds-group">
          <div class="ds-group__header" @click="toggleGroup(group.type)">
            <Icon :icon="groupExpanded[group.type] ? 'ep:arrow-down' : 'ep:arrow-right'" class="mr-4px" />
            <span
              class="ds-group__dot"
              :style="{ backgroundColor: typeColorMap[group.type] || '#999' }"
            ></span>
            <span class="ds-group__name">{{ typeLabels[group.type] || group.type }}</span>
            <span class="ds-group__count">{{ group.items.length }}</span>
          </div>
          <div v-show="groupExpanded[group.type]" class="ds-group__items">
            <div
              v-for="item in group.items"
              :key="item.id"
              class="ds-item"
              :class="{ 'ds-item--active': selectedId === item.id }"
              @click="selectDatasource(item)"
            >
              <span class="ds-item__name" :title="item.name">{{ item.name }}</span>
              <el-tag
                v-if="item.status === 1"
                size="small"
                type="danger"
                class="ds-item__badge"
              >
                禁用
              </el-tag>
            </div>
          </div>
        </div>
        <el-empty
          v-if="filteredGroups.length === 0"
          :image-size="64"
          description="暂无数据源"
          class="mt-40px"
        />
      </el-scrollbar>
    </div>

    <!-- 右侧详情面板 -->
    <div class="ds-right">
      <template v-if="selectedDs">
        <!-- 详情头部 -->
        <div class="ds-detail__header">
          <div class="ds-detail__info">
            <div class="ds-detail__name-row">
              <el-tag
                :color="typeColorMap[selectedDs.type]"
                effect="dark"
                size="small"
                class="type-tag mr-8px"
              >
                {{ typeLabels[selectedDs.type] || selectedDs.type }}
              </el-tag>
              <h3 class="ds-detail__name">{{ selectedDs.name }}</h3>
              <el-tag
                :type="selectedDs.status === 0 ? 'success' : 'danger'"
                size="small"
                class="ml-8px"
              >
                {{ selectedDs.status === 0 ? '启用' : '禁用' }}
              </el-tag>
            </div>
            <div class="ds-detail__meta">
              <span class="ds-detail__addr">
                <Icon icon="ep:location" class="mr-4px" />
                {{ selectedDs.host }}:{{ selectedDs.port }} / {{ selectedDs.dbName }}
              </span>
              <span v-if="selectedDs.sshEnabled" class="ds-detail__ssh">
                <Icon icon="ep:lock" class="mr-4px" /> SSH 隧道
              </span>
            </div>
          </div>
          <div class="ds-detail__actions">
            <el-button size="small" @click="handleTestConnection(selectedDs.id)">
              <Icon icon="ep:connection" class="mr-4px" /> 测试连接
            </el-button>
            <el-button size="small" @click="handleSyncSchema(selectedDs.id)">
              <Icon icon="ep:refresh" class="mr-4px" /> 同步结构
            </el-button>
            <el-button
              size="small"
              type="primary"
              @click="openForm('update', selectedDs.id)"
              v-hasPermi="['databi:datasource:update']"
            >
              <Icon icon="ep:edit" class="mr-4px" /> 编辑
            </el-button>
            <el-button
              size="small"
              type="danger"
              plain
              @click="handleDelete(selectedDs.id)"
              v-hasPermi="['databi:datasource:delete']"
            >
              <Icon icon="ep:delete" class="mr-4px" /> 删除
            </el-button>
          </div>
        </div>

        <!-- 详情 Tabs -->
        <el-tabs v-model="detailTab" class="ds-detail__tabs">
          <el-tab-pane label="连接信息" name="info">
            <div class="ds-info-grid">
              <div class="ds-info-item">
                <span class="ds-info-label">主机地址</span>
                <span class="ds-info-value mono">{{ selectedDs.host }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">端口号</span>
                <span class="ds-info-value mono">{{ selectedDs.port }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">数据库名</span>
                <span class="ds-info-value mono">{{ selectedDs.dbName }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">用户名</span>
                <span class="ds-info-value mono">{{ selectedDs.username }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">额外参数</span>
                <span class="ds-info-value mono">{{ selectedDs.extraParams || '-' }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">连接池(最小/最大)</span>
                <span class="ds-info-value">{{ selectedDs.poolMin ?? '-' }} / {{ selectedDs.poolMax ?? '-' }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">最后同步时间</span>
                <span class="ds-info-value">{{ formatDate(selectedDs.lastSyncTime) || '-' }}</span>
              </div>
              <div class="ds-info-item">
                <span class="ds-info-label">创建时间</span>
                <span class="ds-info-value">{{ formatDate(selectedDs.createTime) }}</span>
              </div>
              <div v-if="selectedDs.description" class="ds-info-item ds-info-item--full">
                <span class="ds-info-label">描述</span>
                <span class="ds-info-value">{{ selectedDs.description }}</span>
              </div>
            </div>
            <template v-if="selectedDs.sshEnabled">
              <el-divider content-position="left">SSH 隧道</el-divider>
              <div class="ds-info-grid">
                <div class="ds-info-item">
                  <span class="ds-info-label">SSH 主机</span>
                  <span class="ds-info-value mono">{{ selectedDs.sshHost }}</span>
                </div>
                <div class="ds-info-item">
                  <span class="ds-info-label">SSH 端口</span>
                  <span class="ds-info-value mono">{{ selectedDs.sshPort }}</span>
                </div>
                <div class="ds-info-item">
                  <span class="ds-info-label">SSH 用户名</span>
                  <span class="ds-info-value mono">{{ selectedDs.sshUsername }}</span>
                </div>
              </div>
            </template>
          </el-tab-pane>
          <el-tab-pane label="表结构" name="tables">
            <div v-loading="tablesLoading">
              <el-input
                v-model="tableSearch"
                placeholder="搜索表名"
                prefix-icon="Search"
                clearable
                size="small"
                class="mb-12px"
                style="width: 300px"
              />
              <el-table :data="filteredTables" max-height="500" size="small">
                <el-table-column label="表名" prop="tableName" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    <el-button link type="primary" @click="handleViewFields(row)">
                      <Icon icon="ep:grid" class="mr-4px" />{{ row.tableName }}
                    </el-button>
                  </template>
                </el-table-column>
                <el-table-column label="注释" prop="tableComment" min-width="200" show-overflow-tooltip />
              </el-table>
              <el-empty v-if="!tablesLoading && tables.length === 0" description="暂无表数据，请先同步结构" />
            </div>
          </el-tab-pane>
          <el-tab-pane v-if="selectedTable" :label="`字段: ${selectedTable.tableName}`" name="fields">
            <el-table :data="fieldList" max-height="500" size="small" v-loading="fieldsLoading">
              <el-table-column label="字段名" prop="fieldName" min-width="160" show-overflow-tooltip>
                <template #default="{ row }">
                  <span class="mono">{{ row.fieldName }}</span>
                  <el-tag v-if="row.isPrimaryKey" size="small" type="warning" class="ml-4px">PK</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="类型" prop="fieldType" width="140">
                <template #default="{ row }">
                  <span class="mono text-gray-500">{{ row.fieldType }}</span>
                </template>
              </el-table-column>
              <el-table-column label="可空" prop="nullable" width="70" align="center">
                <template #default="{ row }">
                  <Icon v-if="row.nullable" icon="ep:check" class="text-green-500" />
                  <Icon v-else icon="ep:close" class="text-red-400" />
                </template>
              </el-table-column>
              <el-table-column label="注释" prop="fieldComment" min-width="200" show-overflow-tooltip />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </template>

      <!-- 未选择数据源 -->
      <div v-else class="ds-empty">
        <Icon icon="ep:coin" :size="64" class="ds-empty__icon" />
        <p class="ds-empty__text">请从左侧选择一个数据源查看详情</p>
        <el-button type="primary" @click="openForm('create')" v-hasPermi="['databi:datasource:create']">
          <Icon icon="ep:plus" class="mr-4px" /> 新增数据源
        </el-button>
      </div>
    </div>

    <!-- 表单弹窗 -->
    <DatasourceForm ref="formRef" @success="handleFormSuccess" />
  </div>
</template>
<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import { DatasourceApi } from '@/api/databi/datasource'
import DatasourceForm from './DatasourceForm.vue'

defineOptions({ name: 'DatabiDatasource' })

const message = useMessage()

// ===== 数据源列表 =====
const allList = ref<any[]>([])
const searchText = ref('')
const selectedId = ref<number | null>(null)
const loading = ref(false)

const typeLabels: Record<string, string> = {
  mysql: 'MySQL', postgresql: 'PostgreSQL', oracle: 'Oracle',
  clickhouse: 'ClickHouse', sqlserver: 'SQLServer', dm: '达梦', doris: 'Doris'
}

const typeColorMap: Record<string, string> = {
  mysql: '#00758F', postgresql: '#336791', oracle: '#F80000',
  clickhouse: '#FFCC01', sqlserver: '#CC2927', dm: '#0072C6', doris: '#00A98F'
}

const groupExpanded = reactive<Record<string, boolean>>({})

interface DsGroup {
  type: string
  items: any[]
}

/** 按类型分组 */
const filteredGroups = computed<DsGroup[]>(() => {
  const keyword = searchText.value.toLowerCase()
  const groups: Record<string, any[]> = {}
  allList.value.forEach((ds) => {
    if (keyword && !ds.name.toLowerCase().includes(keyword)) return
    if (!groups[ds.type]) groups[ds.type] = []
    groups[ds.type].push(ds)
  })
  return Object.entries(groups).map(([type, items]) => ({ type, items }))
})

const toggleGroup = (type: string) => {
  groupExpanded[type] = !groupExpanded[type]
}

/** 选中数据源 */
const selectedDs = computed(() => {
  if (!selectedId.value) return null
  return allList.value.find((ds) => ds.id === selectedId.value) || null
})

const selectDatasource = (item: any) => {
  selectedId.value = item.id
  detailTab.value = 'info'
  selectedTable.value = null
  loadTables()
}

/** 加载列表 */
const loadList = async () => {
  loading.value = true
  try {
    const data = await DatasourceApi.getDatasourcePage({ pageNo: 1, pageSize: 200 })
    allList.value = data.list || []
    // 默认展开所有分组
    allList.value.forEach((ds) => {
      if (groupExpanded[ds.type] === undefined) groupExpanded[ds.type] = true
    })
  } finally {
    loading.value = false
  }
}

// ===== 右侧详情 =====
const detailTab = ref('info')
const tables = ref<any[]>([])
const tablesLoading = ref(false)
const tableSearch = ref('')
const selectedTable = ref<any>(null)
const fieldList = ref<any[]>([])
const fieldsLoading = ref(false)

const filteredTables = computed(() => {
  if (!tableSearch.value) return tables.value
  const kw = tableSearch.value.toLowerCase()
  return tables.value.filter(
    (t: any) => t.tableName.toLowerCase().includes(kw) || (t.tableComment || '').toLowerCase().includes(kw)
  )
})

const loadTables = async () => {
  if (!selectedId.value) return
  tablesLoading.value = true
  try {
    tables.value = await DatasourceApi.getTables(selectedId.value)
  } catch {
    tables.value = []
  } finally {
    tablesLoading.value = false
  }
}

const handleViewFields = async (tableRow: any) => {
  selectedTable.value = tableRow
  detailTab.value = 'fields'
  fieldsLoading.value = true
  try {
    fieldList.value = await DatasourceApi.getFields(selectedId.value!, tableRow.tableName)
  } catch {
    fieldList.value = []
  } finally {
    fieldsLoading.value = false
  }
}

// ===== 操作 =====
const formRef = ref()

const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleFormSuccess = () => {
  loadList()
}

const handleTestConnection = async (id: number) => {
  try {
    await DatasourceApi.testConnection(id)
    message.success('连接成功')
  } catch (e: any) {
    message.error('连接失败: ' + (e.message || ''))
  }
}

const handleSyncSchema = async (id: number) => {
  try {
    await message.confirm('确认同步该数据源的表结构？')
    await DatasourceApi.syncSchema(id)
    message.success('同步成功')
    await loadTables()
  } catch {}
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DatasourceApi.deleteDatasource(id)
    message.success('删除成功')
    if (selectedId.value === id) {
      selectedId.value = null
    }
    await loadList()
  } catch {}
}

onMounted(() => {
  loadList()
})
</script>
<style scoped lang="scss">
.ds-container {
  display: flex;
  height: calc(100vh - 84px);
  background: var(--el-bg-color);
}

// ===== 左侧面板 =====
.ds-left {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color-overlay);
}

.ds-left__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.ds-left__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.ds-left__search {
  padding: 8px 12px;
}

.ds-left__list {
  flex: 1;
}

.ds-group__header {
  display: flex;
  align-items: center;
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 500;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  user-select: none;

  &:hover {
    background: var(--el-fill-color-light);
  }
}

.ds-group__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
  flex-shrink: 0;
}

.ds-group__name {
  flex: 1;
}

.ds-group__count {
  font-size: 11px;
  color: var(--el-text-color-placeholder);
  background: var(--el-fill-color);
  border-radius: 8px;
  padding: 0 6px;
  min-width: 18px;
  text-align: center;
}

.ds-item {
  display: flex;
  align-items: center;
  padding: 8px 16px 8px 36px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: var(--el-fill-color-light);
  }

  &--active {
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
    font-weight: 500;

    &:hover {
      background: var(--el-color-primary-light-8);
    }
  }
}

.ds-item__name {
  flex: 1;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ds-item__badge {
  flex-shrink: 0;
  margin-left: 6px;
}

// ===== 右侧详情 =====
.ds-right {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.ds-detail__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color-overlay);
  flex-shrink: 0;
}

.ds-detail__info {
  flex: 1;
  min-width: 0;
}

.ds-detail__name-row {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}

.ds-detail__name {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: var(--el-text-color-primary);
}

.ds-detail__meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.ds-detail__addr {
  display: flex;
  align-items: center;
  font-family: 'SFMono-Regular', Consolas, monospace;
}

.ds-detail__ssh {
  display: flex;
  align-items: center;
  color: var(--el-color-success);
}

.ds-detail__actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.ds-detail__tabs {
  flex: 1;
  overflow: auto;
  padding: 0 24px;

  :deep(.el-tabs__header) {
    margin-bottom: 16px;
  }
}

// ===== 信息网格 =====
.ds-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 24px;
  padding-bottom: 16px;
}

.ds-info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;

  &--full {
    grid-column: span 2;
  }
}

.ds-info-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.ds-info-value {
  font-size: 13px;
  color: var(--el-text-color-primary);
}

// ===== 空状态 =====
.ds-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
}

.ds-empty__icon {
  color: var(--el-text-color-placeholder);
  opacity: 0.3;
}

.ds-empty__text {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

// ===== 工具类 =====
.type-tag {
  border: none;
}

.mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
}
</style>
