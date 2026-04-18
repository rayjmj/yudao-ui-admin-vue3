<template>
  <Dialog v-model="dialogVisible" title="数据预览" width="900">
    <el-table v-loading="loading" :data="previewData" border size="small" max-height="500" empty-text="暂无数据">
      <el-table-column
        v-for="col in columns"
        :key="col"
        :label="col"
        :prop="col"
        min-width="140"
        show-overflow-tooltip
      />
    </el-table>
    <div v-if="previewData.length > 0" class="preview-footer">
      <span class="preview-count">共 {{ previewData.length }} 条（最多显示前 100 条）</span>
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DatasetApi } from '@/api/databi/dataset'

defineOptions({ name: 'DatabiDatasetPreview' })

const dialogVisible = ref(false)
const loading = ref(false)
const previewData = ref<Record<string, any>[]>([])
const columns = ref<string[]>([])

const open = async (datasetId: number) => {
  dialogVisible.value = true
  previewData.value = []
  columns.value = []
  loading.value = true
  try {
    const data = await DatasetApi.previewDataset(datasetId)
    if (data && data.rows && data.rows.length > 0) {
      previewData.value = data.rows
      columns.value = data.columns || Object.keys(data.rows[0])
    } else if (data && Array.isArray(data) && data.length > 0) {
      previewData.value = data
      columns.value = Object.keys(data[0])
    }
  } finally {
    loading.value = false
  }
}
defineExpose({ open })
</script>
<style scoped lang="scss">
.preview-footer {
  margin-top: 12px;
  text-align: right;
}

.preview-count {
  font-size: 13px;
  color: #909399;
}
</style>
