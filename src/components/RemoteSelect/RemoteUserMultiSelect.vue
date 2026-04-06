<!-- 多选用户：远程 + 已选 ID 补全 -->
<template>
  <el-select
    :model-value="modelValue"
    multiple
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
    <el-option v-for="u in mergedOptions" :key="u.id" :label="labelOf(u)" :value="u.id" />
  </el-select>
</template>

<script setup lang="ts">
import * as UserApi from '@/api/system/user'
import { useDebounceFn } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'RemoteUserMultiSelect' })

const props = withDefaults(
  defineProps<{
    modelValue?: number[]
    placeholder?: string
  }>(),
  { placeholder: '输入姓名、账号或手机号搜索' }
)

const emit = defineEmits<{
  (e: 'update:modelValue', v: number[] | undefined): void
}>()

const loading = ref(false)
const searchOptions = ref<UserApi.UserVO[]>([])
const selectedMap = ref<Map<number, UserApi.UserVO>>(new Map())

const labelOf = (u: UserApi.UserVO) => `${u.nickname}（${u.username} #${u.id}）`

const mergedOptions = computed(() => {
  const map = new Map<number, UserApi.UserVO>()
  for (const [id, u] of selectedMap.value) map.set(id, u)
  for (const u of searchOptions.value) map.set(u.id, u)
  return Array.from(map.values())
})

const fetchSearch = async (query: string) => {
  loading.value = true
  try {
    const data = await UserApi.getUserPage({
      pageNo: 1,
      pageSize: 20,
      keyword: query || undefined
    })
    searchOptions.value = data.list || []
  } finally {
    loading.value = false
  }
}

const onRemoteSearch = useDebounceFn((query: string) => {
  fetchSearch(query)
}, 300)

const syncSelectedDetails = async () => {
  const ids = props.modelValue || []
  const next = new Map(selectedMap.value)
  for (const id of next.keys()) {
    if (!ids.includes(id)) next.delete(id)
  }
  for (const id of ids) {
    if (!next.has(id)) {
      try {
        const u = await UserApi.getUser(id)
        next.set(id, u)
      } catch {
        /* ignore */
      }
    }
  }
  selectedMap.value = next
}

watch(
  () => props.modelValue,
  () => {
    syncSelectedDetails()
  },
  { deep: true, immediate: true }
)

const onVisibleChange = (visible: boolean) => {
  if (visible) {
    fetchSearch('')
    syncSelectedDetails()
  }
}
</script>
