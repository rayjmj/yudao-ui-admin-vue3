<!-- 通用：按关键字远程分页拉取（每页 20 条）+ 选中项按 ID 补全，用于替代「一次加载数百条」的下拉 -->
<template>
  <el-select
    :model-value="modelValue"
    :disabled="disabled"
    filterable
    remote
    clearable
    reserve-keyword
    :loading="loading"
    :remote-method="onRemoteSearch"
    :placeholder="placeholder"
    class="!w-full"
    @update:model-value="emit('update:modelValue', $event)"
    @visible-change="onVisibleChange"
  >
    <el-option
      v-for="row in safeOptions"
      :key="String(row[valueKey])"
      :label="labelFormatter(row)"
      :value="row[valueKey]"
    />
  </el-select>
</template>

<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'GenericRemoteIdSelect' })

const props = withDefaults(
  defineProps<{
    modelValue?: number
    placeholder?: string
    /** 将输入框关键字转为接口查询参数（空串表示仅分页，由后端决定默认排序） */
    buildParams: (keyword: string) => Record<string, any>
    loadPage: (params: any) => Promise<{ list?: any[] }>
    loadOne?: (id: number) => Promise<any>
    labelFormatter: (row: any) => string
    valueKey?: string
    disabled?: boolean
  }>(),
  { valueKey: 'id', placeholder: '输入关键字搜索', disabled: false }
)

const emit = defineEmits<{
  (e: 'update:modelValue', v: number | undefined): void
}>()

const loading = ref(false)
const options = ref<any[]>([])

const safeOptions = computed(() => options.value.filter((r) => r != null))

const fetchByKeyword = async (keyword: string) => {
  loading.value = true
  try {
    const data = await props.loadPage({
      pageNo: 1,
      pageSize: 20,
      ...props.buildParams(keyword)
    })
    options.value = (data.list || []).filter((r) => r != null)
  } finally {
    loading.value = false
  }
}

const onRemoteSearch = useDebounceFn((query: string) => {
  fetchByKeyword(query)
}, 300)

const ensureSelected = async () => {
  const id = props.modelValue
  if (id == null || !props.loadOne) return
  const key = props.valueKey
  if (options.value.some((r) => r != null && r[key] === id)) return
  try {
    const row = await props.loadOne(id)
    if (row == null) return
    options.value = [
      row,
      ...options.value.filter((r) => r != null && r[key] !== row[key])
    ]
  } catch {
    // ignore
  }
}

watch(
  () => props.modelValue,
  () => {
    ensureSelected()
  },
  { immediate: true }
)

const onVisibleChange = (visible: boolean) => {
  if (visible) {
    ensureSelected()
    if (options.value.length === 0) {
      fetchByKeyword('')
    }
  }
}
</script>
