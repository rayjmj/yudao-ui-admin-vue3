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
<style lang="scss" scoped>
.aq-table-wrapper {
  overflow: hidden;
  border-radius: 10px;
  transition: all 0.3s;
}

/* 表格样式覆盖 */
.aq-data-table {
  :deep(.el-table__header-wrapper th) {
    font-size: 12px !important;
    font-weight: 600 !important;
    letter-spacing: 0.2px;
  }

  :deep(.el-table__body td) {
    font-size: 12.5px !important;
  }

  :deep(.el-table__body-wrapper::-webkit-scrollbar) {
    width: 5px;
    height: 5px;
  }

  :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
    background: rgb(0 0 0 / 10%);
    border-radius: 3px;
  }
}

/* 底部统计 */
.aq-table-footer {
  display: flex;
  padding: 8px 14px;
  justify-content: flex-end;
}

.aq-table-count {
  display: inline-flex;
  font-size: 11.5px;
  font-weight: 500;
  color: #94a3b8;
  align-items: center;
}

/* 错误状态 */
.aq-table-error {
  display: flex;
  padding: 24px;
  font-size: 13px;
  color: #94a3b8;
  flex-direction: column;
  align-items: center;
}

/* ===== Light theme ===== */
.aq-table-light {
  border: 1px solid rgb(0 0 0 / 5%);

  .aq-data-table :deep(.el-table__header-wrapper th) {
    color: #475569 !important;
    background: linear-gradient(135deg, #f8fafc, #f1f5f9) !important;
  }

  .aq-table-footer {
    background: rgb(248 250 252 / 80%);
    border-top: 1px solid rgb(0 0 0 / 4%);
  }
}

/* ===== Dark theme ===== */
.aq-table-dark {
  border: 1px solid rgb(255 255 255 / 6%);

  .aq-data-table {
    :deep(.el-table__header-wrapper th) {
      color: #94a3b8 !important;
      background: rgb(30 41 59 / 80%) !important;
    }

    :deep(.el-table),
    :deep(.el-table tr),
    :deep(.el-table td.el-table__cell),
    :deep(.el-table th.el-table__cell) {
      color: #cbd5e1 !important;
      background: rgb(30 41 59 / 40%) !important;
      border-color: rgb(255 255 255 / 4%) !important;
    }

    :deep(.el-table--striped .el-table__body tr.el-table__row--striped td.el-table__cell) {
      background: rgb(30 41 59 / 60%) !important;
    }

    :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
      background: rgb(255 255 255 / 8%);
    }
  }

  .aq-table-footer {
    background: rgb(30 41 59 / 60%);
    border-top: 1px solid rgb(255 255 255 / 4%);
  }
}
</style>
