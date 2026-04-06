<!-- 部门：远程关键字 + 精简列表切片，替代全量部门下拉 -->
<template>
  <GenericRemoteIdSelect
    v-model="model"
    :placeholder="placeholder"
    :build-params="(kw) => ({ name: kw || undefined })"
    :load-page="loadDeptSelectPage"
    :load-one="DeptApi.getDept"
    :label-formatter="(d) => d.name"
  />
</template>

<script setup lang="ts">
import * as DeptApi from '@/api/system/dept'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { loadDeptSelectPage } from '@/utils/systemRemoteSelect'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'GenericRemoteDeptIdSelect' })

const model = defineModel<number | undefined>()

const { placeholder } = withDefaults(
  defineProps<{
    placeholder?: string
  }>(),
  { placeholder: '输入部门名称搜索' }
)
</script>
