<template>
  <Dialog :title="t('hr.resume.batchPoolDialog.title')" v-model="dialogVisible" width="500px">
    <el-form label-width="100px">
      <el-form-item :label="t('hr.resume.batchPoolDialog.selectedResumes')">
        <el-tag type="info">{{ ids.length }} {{ t('hr.resume.copies') }}</el-tag>
      </el-form-item>
      <el-form-item :label="t('hr.resume.batchPoolDialog.poolGroup')">
        <el-tree-select
v-model="selectedPoolId" :data="poolTree"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          check-strictly node-key="id" :placeholder="t('hr.resume.batchPoolDialog.poolPlaceholder')" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ResumeApi } from '@/api/hr/resume'
import { TalentPoolApi, TalentPoolVO } from '@/api/hr/talentPool'

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const ids = ref<number[]>([])
const selectedPoolId = ref<number>()
const poolTree = ref<TalentPoolVO[]>([])

const open = async (resumeIds: number[]) => {
  dialogVisible.value = true
  ids.value = resumeIds
  selectedPoolId.value = undefined
  try {
    poolTree.value = await TalentPoolApi.getTree()
  } catch {}
}
defineExpose({ open })

const handleSubmit = async () => {
  if (!selectedPoolId.value) {
    message.warning(t('hr.resume.batchPoolDialog.selectPool'))
    return
  }
  loading.value = true
  try {
    await ResumeApi.moveToTalentPool({ ids: ids.value, talentPoolId: selectedPoolId.value })
    message.success(t('hr.resume.batchPoolDialog.success'))
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
