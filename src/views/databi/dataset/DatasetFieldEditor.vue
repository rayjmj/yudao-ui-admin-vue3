<template>
  <Dialog v-model="dialogVisible" title="字段管理" width="960" :close-on-click-modal="false">
    <div class="field-editor-toolbar">
      <el-button type="primary" plain size="small" @click="handleAddComputedField">
        <Icon icon="ep:plus" class="mr-5px" /> 添加计算字段
      </el-button>
      <el-button type="success" plain size="small" @click="handleSyncFields" :loading="syncLoading">
        <Icon icon="ep:refresh" class="mr-5px" /> 同步字段
      </el-button>
    </div>
    <el-table v-loading="loading" :data="fieldList" border size="small" max-height="500" row-key="id">
      <el-table-column label="序号" width="60" align="center">
        <template #default="{ $index }">{{ $index + 1 }}</template>
      </el-table-column>
      <el-table-column label="原始名称" prop="originName" min-width="140" show-overflow-tooltip />
      <el-table-column label="别名" min-width="140">
        <template #default="{ row }">
          <el-input v-model="row.alias" size="small" placeholder="字段别名" />
        </template>
      </el-table-column>
      <el-table-column label="字段类型" width="130">
        <template #default="{ row }">
          <el-select v-model="row.fieldType" size="small" class="!w-full">
            <el-option label="字符串" value="STRING" />
            <el-option label="整数" value="INTEGER" />
            <el-option label="小数" value="DECIMAL" />
            <el-option label="日期" value="DATE" />
            <el-option label="时间" value="DATETIME" />
            <el-option label="布尔" value="BOOLEAN" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="角色" width="120">
        <template #default="{ row }">
          <el-select v-model="row.role" size="small" class="!w-full">
            <el-option label="维度" value="dimension" />
            <el-option label="度量" value="metric" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="计算字段" width="80" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.isComputed" size="small" type="warning">是</el-tag>
          <span v-else class="text-muted">否</span>
        </template>
      </el-table-column>
      <el-table-column label="计算表达式" min-width="180">
        <template #default="{ row }">
          <el-input
            v-if="row.isComputed"
            v-model="row.computedExpr"
            size="small"
            placeholder="如: COALESCE(price * qty, 0)"
          />
          <span v-else class="text-muted">-</span>
        </template>
      </el-table-column>
      <el-table-column label="排序" width="80" align="center">
        <template #default="{ row }">
          <el-input-number v-model="row.ordinal" size="small" :min="0" :max="999" controls-position="right" class="!w-full" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="70" align="center">
        <template #default="{ row, $index }">
          <el-button v-if="row.isComputed" link type="danger" size="small" @click="handleRemoveField($index)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button :loading="saveLoading" type="primary" @click="handleSave">保存字段</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DatasetApi, DatasetFieldVO } from '@/api/databi/dataset'

defineOptions({ name: 'DatabiDatasetFieldEditor' })

const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const saveLoading = ref(false)
const syncLoading = ref(false)
const datasetId = ref<number>()
const fieldList = ref<DatasetFieldVO[]>([])

const open = async (id: number) => {
  datasetId.value = id
  dialogVisible.value = true
  await loadFields()
}
defineExpose({ open })

const emit = defineEmits(['success'])

const loadFields = async () => {
  loading.value = true
  try {
    fieldList.value = await DatasetApi.getDatasetFieldList(datasetId.value!)
  } finally {
    loading.value = false
  }
}

const handleAddComputedField = () => {
  const maxOrdinal = fieldList.value.reduce((max, f) => Math.max(max, f.ordinal || 0), 0)
  fieldList.value.push({
    datasetId: datasetId.value!,
    originName: '',
    alias: '',
    fieldType: 'STRING',
    role: 'dimension',
    isComputed: true,
    computedExpr: '',
    ordinal: maxOrdinal + 1
  })
}

const handleRemoveField = (index: number) => {
  fieldList.value.splice(index, 1)
}

const handleSyncFields = async () => {
  syncLoading.value = true
  try {
    await DatasetApi.syncDatasetFields(datasetId.value!)
    message.success('同步成功')
    await loadFields()
  } finally {
    syncLoading.value = false
  }
}

const handleSave = async () => {
  // Validate computed fields have originName
  for (const field of fieldList.value) {
    if (field.isComputed && !field.originName) {
      message.warning('计算字段的原始名称不能为空')
      return
    }
  }
  saveLoading.value = true
  try {
    await DatasetApi.saveDatasetFieldBatch(datasetId.value!, fieldList.value)
    message.success('保存成功')
    dialogVisible.value = false
    emit('success')
  } finally {
    saveLoading.value = false
  }
}
</script>
<style scoped lang="scss">
.field-editor-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.text-muted {
  color: #c0c4cc;
  font-size: 12px;
}
</style>
