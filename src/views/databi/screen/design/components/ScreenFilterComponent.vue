<template>
  <div class="screen-filter-comp">
    <div class="filter-label" v-if="placeholder">
      {{ placeholder }}
    </div>
    <el-select
      v-if="filterType === 'select'"
      v-model="selectValue"
      :placeholder="placeholder || '请选择'"
      class="filter-control"
      clearable
      @change="handleChange"
    >
      <el-option
        v-for="opt in normalizedOptions"
        :key="opt.value"
        :label="opt.label"
        :value="opt.value"
      />
    </el-select>
    <el-date-picker
      v-else-if="filterType === 'date'"
      v-model="dateValue"
      type="date"
      :placeholder="placeholder || '请选择日期'"
      class="filter-control"
      value-format="YYYY-MM-DD"
      @change="handleChange"
    />
    <el-date-picker
      v-else-if="filterType === 'dateRange'"
      v-model="dateRangeValue"
      type="daterange"
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      class="filter-control filter-control--range"
      value-format="YYYY-MM-DD"
      @change="handleChange"
    />
    <el-select
      v-else
      v-model="selectValue"
      :placeholder="placeholder || '请选择'"
      class="filter-control"
      clearable
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'ScreenFilterComponent' })

const props = defineProps<{
  component: any
}>()

const emit = defineEmits<{
  (e: 'filter-change', value: any): void
}>()

const filterType = computed<string>(() => props.component?.config?.filterType || 'select')
const placeholder = computed<string>(() => props.component?.config?.placeholder || '')
const rawOptions = computed<any[]>(() => props.component?.config?.options || [])

const normalizedOptions = computed(() => {
  return rawOptions.value.map((o: any) => {
    if (typeof o === 'string') return { label: o, value: o }
    return o
  })
})

const selectValue = ref<any>(null)
const dateValue = ref<string>('')
const dateRangeValue = ref<[string, string] | null>(null)

const handleChange = () => {
  let val: any
  if (filterType.value === 'select') val = selectValue.value
  else if (filterType.value === 'date') val = dateValue.value
  else if (filterType.value === 'dateRange') val = dateRangeValue.value
  emit('filter-change', val)
}
</script>

<style scoped lang="scss">
.screen-filter-comp {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px;
  box-sizing: border-box;
  color: #fff;
}

.filter-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  white-space: nowrap;
  flex-shrink: 0;
}

.filter-control {
  flex: 1;
  min-width: 0;

  :deep(.el-input__wrapper) {
    background: rgba(255, 255, 255, 0.08) !important;
    border: 1px solid rgba(255, 255, 255, 0.2) !important;
    box-shadow: none !important;

    .el-input__inner {
      color: #fff !important;

      &::placeholder {
        color: rgba(255, 255, 255, 0.4);
      }
    }

    .el-input__suffix {
      color: rgba(255, 255, 255, 0.5);
    }
  }

  :deep(.el-range-input) {
    color: #fff !important;
    background: transparent;

    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }

  :deep(.el-range-separator) {
    color: rgba(255, 255, 255, 0.5);
  }
}

.filter-control--range {
  :deep(.el-input__wrapper) {
    padding: 0 8px;
  }
}
</style>
