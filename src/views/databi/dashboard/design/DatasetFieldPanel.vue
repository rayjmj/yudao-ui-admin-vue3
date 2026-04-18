<template>
  <div class="ybi-dataset-field-panel">
    <!-- Header -->
    <div class="ybi-dataset-field-panel__header">
      <span class="ybi-dataset-field-panel__title">数据集</span>
    </div>

    <!-- Dataset selector -->
    <div class="ybi-dataset-field-panel__selector">
      <el-select
        v-model="datasetId"
        filterable
        placeholder="请选择数据集"
        size="default"
        class="ybi-dataset-field-panel__select"
        @change="handleDatasetChange"
      >
        <el-option
          v-for="ds in datasetList"
          :key="ds.id"
          :label="ds.name"
          :value="ds.id"
        />
      </el-select>
      <el-button
        link
        class="ybi-dataset-field-panel__edit-btn"
        :disabled="!datasetId"
        @click="handleEditDataset"
      >
        <Icon icon="ep:edit-pen" />
      </el-button>
    </div>

    <!-- Field header -->
    <div class="ybi-dataset-field-panel__field-header">
      <span class="ybi-dataset-field-panel__field-title">字段</span>
      <el-button
        link
        class="ybi-dataset-field-panel__refresh-btn"
        :disabled="!datasetId"
        :loading="loading"
        @click="loadFields"
      >
        <Icon icon="ep:refresh" />
      </el-button>
    </div>

    <!-- Search -->
    <div class="ybi-dataset-field-panel__search">
      <el-input
        v-model="fieldSearch"
        placeholder="搜索字段"
        clearable
        size="small"
      >
        <template #prefix>
          <Icon icon="ep:search" />
        </template>
      </el-input>
    </div>

    <!-- Field list -->
    <div v-loading="loading" class="ybi-dataset-field-panel__list">
      <!-- Empty state -->
      <div v-if="!datasetId && !loading" class="ybi-dataset-field-panel__empty">
        <Icon icon="ep:folder-opened" class="ybi-dataset-field-panel__empty-icon" />
        <span class="ybi-dataset-field-panel__empty-text">请先选择数据集</span>
      </div>

      <template v-else-if="!loading">
        <!-- No results -->
        <div
          v-if="dimensionFields.length === 0 && metricFields.length === 0"
          class="ybi-dataset-field-panel__empty"
        >
          <span class="ybi-dataset-field-panel__empty-text">暂无匹配字段</span>
        </div>

        <!-- Dimension group -->
        <div v-if="dimensionFields.length > 0" class="ybi-field-group">
          <div class="ybi-field-group__header">
            <span class="ybi-field-group__title">维度</span>
            <span class="ybi-field-group__badge ybi-field-group__badge--dimension">
              {{ dimensionFields.length }}
            </span>
          </div>
          <div
            v-for="field in dimensionFields"
            :key="field.id || field.originName"
            class="ybi-field-item"
            @click="emit('addDimension', field)"
          >
            <span
              class="ybi-field-badge"
              :class="getFieldBadgeClass(field.fieldType, field.isComputed)"
            >
              {{ getFieldBadgeText(field.fieldType, field.isComputed) }}
            </span>
            <span class="ybi-field-item__name" :title="field.alias || field.originName">
              {{ field.alias || field.originName }}
            </span>
            <span class="ybi-field-item__action">
              <Icon icon="ep:plus" />
            </span>
          </div>
        </div>

        <!-- Metric group -->
        <div v-if="metricFields.length > 0" class="ybi-field-group">
          <div class="ybi-field-group__header">
            <span class="ybi-field-group__title">指标</span>
            <span class="ybi-field-group__badge ybi-field-group__badge--metric">
              {{ metricFields.length }}
            </span>
          </div>
          <div
            v-for="field in metricFields"
            :key="field.id || field.originName"
            class="ybi-field-item"
            @click="emit('addMetric', field)"
          >
            <span
              class="ybi-field-badge"
              :class="getFieldBadgeClass(field.fieldType, field.isComputed)"
            >
              {{ getFieldBadgeText(field.fieldType, field.isComputed) }}
            </span>
            <span class="ybi-field-item__name" :title="field.alias || field.originName">
              {{ field.alias || field.originName }}
            </span>
            <span class="ybi-field-item__action">
              <Icon icon="ep:plus" />
            </span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { DatasetApi, type DatasetFieldVO } from '@/api/databi/dataset'
import { getFieldBadgeText, getFieldBadgeClass } from '@/views/databi/components/chartTypeData'

defineOptions({ name: 'DatasetFieldPanel' })

const props = defineProps<{
  initialDatasetId: number | null
}>()

const emit = defineEmits<{
  addDimension: [field: DatasetFieldVO]
  addMetric: [field: DatasetFieldVO]
  datasetChange: [id: number]
  editDataset: [id: number]
}>()

const loading = ref(false)
const datasetId = ref<number | null>(props.initialDatasetId)
const datasetList = ref<Array<{ id: number; name: string }>>([])
const allFields = ref<DatasetFieldVO[]>([])
const fieldSearch = ref('')

/** Filtered fields based on search keyword */
const filteredFields = computed(() => {
  if (!fieldSearch.value) return allFields.value
  const keyword = fieldSearch.value.toLowerCase()
  return allFields.value.filter((f) => {
    const name = (f.alias || f.originName || '').toLowerCase()
    return name.includes(keyword)
  })
})

/** Dimension fields */
const dimensionFields = computed(() =>
  filteredFields.value.filter((f) => f.role === 'dimension')
)

/** Metric fields */
const metricFields = computed(() =>
  filteredFields.value.filter((f) => f.role === 'metric')
)

/** Load dataset list */
const loadDatasets = async () => {
  try {
    const list = await DatasetApi.getDatasetList()
    datasetList.value = (list || []).map((item: any) => ({
      id: item.id,
      name: item.name
    }))
  } catch (e) {
    console.error('加载数据集列表失败', e)
    datasetList.value = []
  }
}

/** Load field list for current dataset */
const loadFields = async () => {
  if (!datasetId.value) {
    allFields.value = []
    return
  }
  loading.value = true
  try {
    allFields.value = await DatasetApi.getDatasetFieldList(datasetId.value)
  } catch (e) {
    console.error('加载字段列表失败', e)
    allFields.value = []
  } finally {
    loading.value = false
  }
}

/** Handle dataset selection change */
const handleDatasetChange = (id: number) => {
  fieldSearch.value = ''
  loadFields()
  emit('datasetChange', id)
}

/** Handle edit dataset click */
const handleEditDataset = () => {
  if (datasetId.value) {
    emit('editDataset', datasetId.value)
  }
}

/** Watch initialDatasetId prop changes */
watch(
  () => props.initialDatasetId,
  (val) => {
    if (val !== datasetId.value) {
      datasetId.value = val
      fieldSearch.value = ''
      loadFields()
    }
  }
)

onMounted(() => {
  loadDatasets()
  if (datasetId.value) {
    loadFields()
  }
})

defineExpose({ loadFields, loadDatasets })
</script>

<style lang="scss" scoped>
.ybi-dataset-field-panel {
  width: 240px;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-left: 1px solid #e5e6eb;
  background: #fff;
  overflow: hidden;

  &__header {
    padding: 16px 16px 8px;
    flex-shrink: 0;
  }

  &__title {
    font-size: 14px;
    font-weight: 600;
    color: #1f2329;
  }

  &__selector {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0 16px 12px;
    flex-shrink: 0;
  }

  &__select {
    flex: 1;
  }

  &__edit-btn {
    flex-shrink: 0;
    font-size: 16px;
    color: #646a73;

    &:hover:not(:disabled) {
      color: #3370ff;
    }
  }

  &__field-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px 8px;
    flex-shrink: 0;
    border-top: 1px solid #f0f0f0;
    padding-top: 12px;
  }

  &__field-title {
    font-size: 13px;
    font-weight: 600;
    color: #1f2329;
  }

  &__refresh-btn {
    font-size: 14px;
    color: #646a73;

    &:hover:not(:disabled) {
      color: #3370ff;
    }
  }

  &__search {
    padding: 0 16px 8px;
    flex-shrink: 0;
  }

  &__list {
    flex: 1;
    overflow-y: auto;
    padding: 0 16px 16px;
    min-height: 0;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 0;
    gap: 12px;
  }

  &__empty-icon {
    font-size: 40px;
    color: #c0c4cc;
  }

  &__empty-text {
    font-size: 13px;
    color: #646a73;
  }
}

.ybi-field-group {
  margin-bottom: 8px;

  &__header {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 0;
  }

  &__title {
    font-size: 12px;
    font-weight: 600;
    color: #646a73;
  }

  &__badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 9px;
    font-size: 11px;
    font-weight: 600;

    &--dimension {
      background: rgba(51, 112, 255, 0.1);
      color: #3370ff;
    }

    &--metric {
      background: rgba(0, 168, 112, 0.1);
      color: #00a870;
    }
  }
}

.ybi-field-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  margin-bottom: 2px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #1f2329;
  transition: background 0.15s;

  &:hover {
    background: #f2f3f5;

    .ybi-field-item__action {
      opacity: 1;
    }
  }

  &__name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  &__action {
    flex-shrink: 0;
    font-size: 14px;
    color: #646a73;
    opacity: 0;
    transition: opacity 0.15s;
    cursor: pointer;

    &:hover {
      color: #3370ff;
    }
  }
}

.ybi-field-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
  line-height: 1;
}

// Type badge color variants — matches getFieldBadgeClass() output
:deep(.field-badge--text),
.field-badge--text {
  background: #e8f3ff;
  color: #3370ff;
}

:deep(.field-badge--value),
.field-badge--value {
  background: #e8fff3;
  color: #00b42a;
}

:deep(.field-badge--time),
.field-badge--time {
  background: #fff7e8;
  color: #ff7d00;
}

:deep(.field-badge--bool),
.field-badge--bool {
  background: #f0e8ff;
  color: #722ed1;
}

:deep(.field-badge--computed),
.field-badge--computed {
  background: #ffe8f0;
  color: #f53f3f;
}
</style>
