<template>
  <div class="filter-widget">
    <div v-if="label" class="filter-label">{{ label }}</div>
    <div class="filter-control">
      <!-- 下拉选择 -->
      <template v-if="filterType === 'select'">
        <el-select
          v-model="value"
          clearable
          filterable
          :placeholder="placeholder"
          class="w-full"
          @change="handleChange"
        >
          <el-option
            v-for="opt in selectOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </template>

      <!-- 日期 -->
      <template v-else-if="filterType === 'date'">
        <el-date-picker
          v-model="value"
          type="date"
          :placeholder="placeholder"
          value-format="YYYY-MM-DD"
          class="w-full"
          @change="handleChange"
        />
      </template>

      <!-- 日期范围 -->
      <template v-else-if="filterType === 'dateRange'">
        <el-date-picker
          v-model="value"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="w-full"
          @change="handleChange"
        />
      </template>

      <!-- 数值范围 -->
      <template v-else-if="filterType === 'number'">
        <el-input-number
          v-model="value"
          :placeholder="placeholder"
          controls-position="right"
          class="w-full"
          @change="handleChange"
        />
      </template>

      <!-- 输入框（默认） -->
      <template v-else>
        <el-input
          v-model="value"
          clearable
          :placeholder="placeholder"
          class="w-full"
          @change="handleChange"
          @keyup.enter="handleChange"
        />
      </template>

      <!-- 重置按钮 -->
      <el-button
        v-if="hasValue"
        link
        type="info"
        class="reset-btn"
        @click="handleReset"
      >
        <Icon icon="ep:refresh" :size="14" />
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ widget: any }>()
const emit = defineEmits(['filterChange'])

const config = computed(() => props.widget?.config || {})

const filterType = computed(() => config.value.filterType || config.value.type || 'input')
const label = computed(() => config.value.label || props.widget?.title || '')
const placeholder = computed(() => config.value.placeholder || '请输入')
const field = computed(() => config.value.field || config.value.fieldId || '')

const selectOptions = computed(() => {
  const opts = config.value.options || []
  return opts.map((opt: any) => {
    if (typeof opt === 'string') return { label: opt, value: opt }
    return { label: opt.label || opt.value, value: opt.value ?? opt.label }
  })
})

const value = ref<any>('')

const hasValue = computed(() => {
  const v = value.value
  if (v === '' || v === null || v === undefined) return false
  if (Array.isArray(v) && v.length === 0) return false
  return true
})

const handleChange = () => {
  const val = value.value
  if (val === null || val === undefined || val === '') {
    emit('filterChange', { field: field.value, operator: 'eq', values: [] })
    return
  }
  const values = Array.isArray(val) ? val : [val]
  emit('filterChange', {
    field: field.value,
    operator: config.value.operator || 'eq',
    values
  })
}

const handleReset = () => {
  value.value = filterType.value === 'dateRange' ? [] : ''
  handleChange()
}
</script>

<style scoped lang="scss">
.filter-widget {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 4px 8px;
}

.filter-label {
  font-size: 12px;
  color: #606266;
  margin-bottom: 4px;
  font-weight: 500;
  line-height: 1.2;
}

.filter-control {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
}

.reset-btn {
  flex-shrink: 0;
  padding: 4px;
}
</style>
