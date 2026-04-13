<template>
  <Dialog :title="t('hr.resume.batchTagDialog.title')" v-model="dialogVisible" width="500px">
    <el-form label-width="80px">
      <el-form-item :label="t('hr.resume.batchTagDialog.selectedResumes')">
        <el-tag type="info">{{ ids.length }} {{ t('hr.resume.copies') }}</el-tag>
      </el-form-item>
      <el-form-item :label="t('hr.resume.batchTagDialog.selectTag')">
        <el-select v-model="selectedTagIds" multiple filterable :placeholder="t('hr.resume.batchTagDialog.tagPlaceholder')" class="!w-full">
          <el-option v-for="tag in tagList" :key="tag.id" :label="tag.name" :value="tag.id">
            <span
class="inline-block w-12px h-12px rounded-full mr-6px align-middle"
              :style="{ backgroundColor: tag.color || '#409EFF' }" ></span>
            {{ tag.name }}
          </el-option>
        </el-select>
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
import { ResumeTagApi, TagVO } from '@/api/hr/resumeTag'

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const ids = ref<number[]>([])
const selectedTagIds = ref<number[]>([])
const tagList = ref<TagVO[]>([])

const open = async (resumeIds: number[]) => {
  dialogVisible.value = true
  ids.value = resumeIds
  selectedTagIds.value = []
  try {
    tagList.value = await ResumeTagApi.getList()
  } catch {}
}
defineExpose({ open })

const handleSubmit = async () => {
  if (selectedTagIds.value.length === 0) {
    message.warning(t('hr.resume.batchTagDialog.selectAtLeastOne'))
    return
  }
  loading.value = true
  try {
    await ResumeApi.batchTag({ ids: ids.value, tagIds: selectedTagIds.value })
    message.success(t('hr.resume.batchTagDialog.success'))
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
