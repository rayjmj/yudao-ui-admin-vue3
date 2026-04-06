<!-- 医师远程搜索下拉（按姓名分页，避免一次加载全量） -->
<template>
  <el-select
    :model-value="modelValue"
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
    <el-option v-for="d in options" :key="d.id" :label="`${d.name}（#${d.id}）`" :value="d.id" />
  </el-select>
</template>

<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core'
import { DoctorApi, type DoctorVO } from '@/api/crm/doctor'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'RemoteDoctorSelect' })

const props = withDefaults(
  defineProps<{
    modelValue?: number
    placeholder?: string
  }>(),
  { placeholder: '输入姓名搜索医师' }
)

const emit = defineEmits<{
  (e: 'update:modelValue', v: number | undefined): void
}>()

const loading = ref(false)
const options = ref<DoctorVO[]>([])

const fetchByName = async (name: string) => {
  loading.value = true
  try {
    const data = await DoctorApi.getPage({ pageNo: 1, pageSize: 20, name: name || undefined })
    options.value = data.list || []
  } finally {
    loading.value = false
  }
}

const onRemoteSearch = useDebounceFn((query: string) => {
  fetchByName(query.trim())
}, 300)

/** 已选 ID 不在列表中时补全（编辑场景） */
const ensureSelectedDoctor = async () => {
  const id = props.modelValue
  if (id == null) return
  if (options.value.some((d) => d.id === id)) return
  try {
    const doc = await DoctorApi.get(id)
    options.value = [doc, ...options.value.filter((d) => d.id !== doc.id)]
  } catch {
    // ignore
  }
}

const onVisibleChange = (visible: boolean) => {
  if (visible) {
    ensureSelectedDoctor()
    if (options.value.length === 0) {
      fetchByName('')
    }
  }
}

watch(
  () => props.modelValue,
  () => {
    ensureSelectedDoctor()
  },
  { immediate: true }
)
</script>
