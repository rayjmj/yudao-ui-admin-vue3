<template>
  <div v-if="tableData" class="aq-table-wrapper" :class="isDark ? 'aq-table-dark' : 'aq-table-light'">
    <el-table
      :data="tableData.rows"
      :max-height="400"
      size="small"
      stripe
      class="aq-data-table"
    >
      <el-table-column
        v-for="(col, idx) in tableData.columns"
        :key="idx"
        :prop="String(idx)"
        :label="col"
        min-width="120"
        show-overflow-tooltip
        sortable
      />
    </el-table>
    <div class="aq-table-footer">
      <span class="aq-table-count">
        <Icon icon="ep:document" class="text-12px mr-4px" />
        共 {{ tableData.rows.length }} 条记录
      </span>
    </div>
  </div>
  <div v-else-if="parseError" class="aq-table-error">
    <Icon icon="ep:warning-filled" class="text-20px mb-6px" />
    <span>数据解析失败</span>
  </div>
</template>
<script lang="ts" setup>
defineOptions({ name: 'SqlResultTable' })

const props = defineProps<{
  data: string
  isDark?: boolean
}>()

const parseError = ref(false)

const tableData = computed(() => {
  if (!props.data) return null
  try {
    const parsed = JSON.parse(props.data)
    // columns 兼容两种格式：字符串数组 ["col1"] 或对象数组 [{name: "col1", type: "VARCHAR"}]
    const rawColumns = parsed.columns || []
    const columns: string[] = rawColumns.map((c: any) => (typeof c === 'string' ? c : c.name))
    // rows 兼容两种格式：二维数组 [[v1, v2]] 或对象数组 [{col1: v1, col2: v2}]
    const rawRows = parsed.rows || []
    const rows = rawRows.map((row: any) => {
      const obj: Record<string, any> = {}
      if (Array.isArray(row)) {
        columns.forEach((_, idx) => {
          obj[String(idx)] = row[idx]
        })
      } else {
        columns.forEach((col, idx) => {
          obj[String(idx)] = row[col]
        })
      }
      return obj
    })
    parseError.value = false
    return { columns, rows }
  } catch {
    parseError.value = true
    return null
  }
})
</script>
<style scoped>
.aq-table-wrapper {
  border-radius: 10px;
  overflow: hidden;
  transition: all 0.3s;
}
.aq-table-light {
  border: 1px solid rgba(0, 0, 0, 0.05);
}
.aq-table-dark {
  border: 1px solid rgba(255, 255, 255, 0.06);
}

/* 表格样式覆盖 */
.aq-data-table :deep(.el-table__header-wrapper th) {
  font-weight: 600 !important;
  font-size: 12px !important;
  letter-spacing: 0.2px;
}
.aq-table-light .aq-data-table :deep(.el-table__header-wrapper th) {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9) !important;
  color: #475569 !important;
}
.aq-table-dark .aq-data-table :deep(.el-table__header-wrapper th) {
  background: rgba(30, 41, 59, 0.8) !important;
  color: #94a3b8 !important;
}
.aq-data-table :deep(.el-table__body td) {
  font-size: 12.5px !important;
}
.aq-table-dark .aq-data-table :deep(.el-table),
.aq-table-dark .aq-data-table :deep(.el-table tr),
.aq-table-dark .aq-data-table :deep(.el-table td.el-table__cell),
.aq-table-dark .aq-data-table :deep(.el-table th.el-table__cell) {
  background: rgba(30, 41, 59, 0.4) !important;
  color: #cbd5e1 !important;
  border-color: rgba(255, 255, 255, 0.04) !important;
}
.aq-table-dark .aq-data-table :deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) {
  background: rgba(30, 41, 59, 0.6) !important;
}
.aq-data-table :deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 5px;
  height: 5px;
}
.aq-data-table :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}
.aq-table-dark .aq-data-table :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background: rgba(255, 255, 255, 0.08);
}

/* 底部统计 */
.aq-table-footer {
  padding: 8px 14px;
  display: flex;
  justify-content: flex-end;
}
.aq-table-light .aq-table-footer {
  background: rgba(248, 250, 252, 0.8);
  border-top: 1px solid rgba(0, 0, 0, 0.04);
}
.aq-table-dark .aq-table-footer {
  background: rgba(30, 41, 59, 0.6);
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}
.aq-table-count {
  display: inline-flex;
  align-items: center;
  font-size: 11.5px;
  color: #94a3b8;
  font-weight: 500;
}

/* 错误状态 */
.aq-table-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px;
  color: #94a3b8;
  font-size: 13px;
}
</style>
