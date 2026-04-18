<template>
  <el-drawer
    v-model="drawerVisible"
    :title="drawerTitle"
    size="860px"
    :close-on-click-modal="false"
  >
    <div class="schema-drawer">
      <!-- 左侧：表列表 -->
      <div class="table-list-panel" v-loading="tableLoading">
        <el-input
          v-model="searchKey"
          placeholder="搜索表名或备注"
          clearable
          class="search-input"
          :prefix-icon="Search"
        />
        <el-scrollbar class="table-scrollbar">
          <div
            v-for="table in filteredTables"
            :key="table.id"
            class="table-item"
            :class="{ 'table-item--active': selectedTableId === table.id }"
            @click="handleSelectTable(table)"
          >
            <Icon icon="ep:grid" class="table-icon" />
            <div class="table-info">
              <span class="table-name">{{ table.tableName }}</span>
              <span v-if="table.tableComment" class="table-comment">{{ table.tableComment }}</span>
            </div>
          </div>
          <el-empty v-if="!tableLoading && filteredTables.length === 0" description="暂无表" :image-size="60" />
        </el-scrollbar>
        <div class="table-count">
          共 {{ tableList.length }} 张表
          <template v-if="searchKey">，匹配 {{ filteredTables.length }} 张</template>
        </div>
      </div>

      <!-- 右侧：字段列表 -->
      <div class="field-list-panel">
        <template v-if="selectedTableId">
          <div class="field-header">
            <span class="field-title">
              <Icon icon="ep:grid" class="mr-4px" />
              {{ selectedTableName }}
            </span>
            <el-tag size="small" effect="plain">{{ fieldList.length }} 个字段</el-tag>
          </div>
          <el-table
            v-loading="fieldLoading"
            :data="fieldList"
            border
            size="small"
            max-height="calc(100vh - 220px)"
            class="field-table"
          >
            <el-table-column type="index" label="#" width="50" align="center" />
            <el-table-column label="字段名" prop="fieldName" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">
                <div class="field-name-cell">
                  <Icon v-if="row.isPrimaryKey" icon="ep:key" class="pk-icon" />
                  <span :class="{ 'is-pk': row.isPrimaryKey }">{{ row.fieldName }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="类型" prop="fieldType" width="130">
              <template #default="{ row }">
                <el-tag size="small" type="info" effect="plain">{{ row.fieldType }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="备注" prop="fieldComment" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.fieldComment || '-' }}
              </template>
            </el-table-column>
            <el-table-column label="可空" prop="nullable" width="70" align="center">
              <template #default="{ row }">
                <el-tag v-if="row.nullable" size="small" type="success">是</el-tag>
                <el-tag v-else size="small" type="danger">否</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <el-empty v-else description="请选择左侧的表查看字段" :image-size="100" class="field-empty" />
      </div>
    </div>
  </el-drawer>
</template>
<script lang="ts" setup>
import { Search } from '@element-plus/icons-vue'
import { DatasourceApi, type TableMetaVO, type FieldMetaVO } from '@/api/databi/datasource'

defineOptions({ name: 'DatabiDatasourceSchemaDrawer' })

const drawerVisible = ref(false)
const drawerTitle = ref('表结构浏览')
const datasourceId = ref<number>()
const tableList = ref<TableMetaVO[]>([])
const fieldList = ref<FieldMetaVO[]>([])
const selectedTableId = ref<number>()
const selectedTableName = ref('')
const searchKey = ref('')
const tableLoading = ref(false)
const fieldLoading = ref(false)

/** 过滤表列表 */
const filteredTables = computed(() => {
  if (!searchKey.value) return tableList.value
  const key = searchKey.value.toLowerCase()
  return tableList.value.filter(
    (t) =>
      t.tableName.toLowerCase().includes(key) ||
      (t.tableComment || '').toLowerCase().includes(key)
  )
})

/** 打开抽屉 */
const open = async (dsId: number, datasourceName?: string) => {
  datasourceId.value = dsId
  drawerVisible.value = true
  drawerTitle.value = datasourceName ? `表结构浏览 — ${datasourceName}` : '表结构浏览'
  // 重置状态
  selectedTableId.value = undefined
  selectedTableName.value = ''
  fieldList.value = []
  searchKey.value = ''
  // 加载表列表
  tableLoading.value = true
  try {
    tableList.value = await DatasourceApi.getTables(dsId)
  } finally {
    tableLoading.value = false
  }
}
defineExpose({ open })

/** 选择表，加载字段 */
const handleSelectTable = async (table: TableMetaVO) => {
  if (selectedTableId.value === table.id) return
  selectedTableId.value = table.id
  selectedTableName.value = table.tableName
  fieldLoading.value = true
  try {
    fieldList.value = await DatasourceApi.getFields(datasourceId.value!, table.tableName)
  } finally {
    fieldLoading.value = false
  }
}
</script>
<style scoped lang="scss">
.schema-drawer {
  display: flex;
  height: 100%;
  gap: 0;
}

// ========== 左侧表列表面板 ==========
.table-list-panel {
  display: flex;
  flex-direction: column;
  flex: 0 0 260px;
  border-right: 1px solid var(--el-border-color-lighter);
  padding-right: 16px;
}

.search-input {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.table-scrollbar {
  flex: 1;
  min-height: 0;
}

.table-count {
  flex-shrink: 0;
  padding-top: 8px;
  font-size: 12px;
  color: #909399;
  border-top: 1px solid var(--el-border-color-lighter);
}

.table-item {
  display: flex;
  align-items: flex-start;
  padding: 8px 12px;
  margin-bottom: 2px;
  font-size: 13px;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--el-fill-color-light);
  }

  &--active {
    background-color: var(--el-color-primary-light-9);
    color: var(--el-color-primary);

    .table-icon {
      color: var(--el-color-primary);
    }

    .table-comment {
      color: var(--el-color-primary-light-3);
    }
  }
}

.table-icon {
  margin-right: 8px;
  margin-top: 2px;
  color: #909399;
  flex-shrink: 0;
}

.table-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.table-name {
  font-weight: 500;
  word-break: break-all;
  line-height: 1.4;
}

.table-comment {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ========== 右侧字段列表面板 ==========
.field-list-panel {
  flex: 1;
  min-width: 0;
  padding-left: 16px;
}

.field-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.field-title {
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.field-table {
  :deep(.el-table__header th) {
    background-color: #fafafa;
  }
}

.field-name-cell {
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 13px;

  .is-pk {
    font-weight: 600;
    color: var(--el-color-warning-dark-2);
  }
}

.pk-icon {
  color: var(--el-color-warning);
  font-size: 14px;
  flex-shrink: 0;
}

.field-empty {
  margin-top: 120px;
}

.mr-4px {
  margin-right: 4px;
}
</style>
