<template>
  <div>
    <!-- 添加跟进 -->
    <div class="mb-16px">
      <el-input
v-model="newContent" type="textarea" :rows="2" :placeholder="t('hr.resume.detail.followUpPlaceholder')"
        class="mb-8px" />
      <el-button
type="primary" size="small" :loading="addLoading" @click="handleAdd"
        :disabled="!newContent.trim()">{{ t('hr.resume.detail.addNote') }}</el-button>
    </div>
    <el-empty v-if="list.length === 0" :description="t('hr.resume.detail.noFollowUp')" />
    <!-- 时间线 -->
    <el-timeline v-else>
      <el-timeline-item
v-for="item in list" :key="item.id"
        :timestamp="item.createTime" placement="top"
        :type="getTimelineType(item.type)">
        <div class="flex items-start">
          <span class="mr-8px">{{ getTypeIcon(item.type) }}</span>
          <div class="flex-1">
            <div class="text-sm text-gray-500 mb-2px">{{ item.creatorName || item.creator }}</div>
            <div class="whitespace-pre-wrap">{{ item.content }}</div>
            <div v-if="item.type === 1 && item.oldStatus != null" class="text-xs text-gray-400 mt-2px">
              {{ t('hr.resume.detail.statusChange') }}: <dict-tag :type="DICT_TYPE.HR_RESUME_STATUS" :value="item.oldStatus" size="small" />
              <span class="mx-4px">&rarr;</span>
              <dict-tag :type="DICT_TYPE.HR_RESUME_STATUS" :value="item.newStatus" size="small" />
            </div>
          </div>
        </div>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { ResumeFollowUpApi, ResumeFollowUpVO } from '@/api/hr/resumeFollowUp'

const { t } = useI18n()
const props = defineProps<{ resumeId: number }>()
const message = useMessage()
const list = ref<ResumeFollowUpVO[]>([])
const newContent = ref('')
const addLoading = ref(false)

const fetchList = async () => {
  if (!props.resumeId) return
  try {
    list.value = await ResumeFollowUpApi.getListByResumeId(props.resumeId)
  } catch {}
}

const handleAdd = async () => {
  if (!newContent.value.trim()) return
  addLoading.value = true
  try {
    await ResumeFollowUpApi.create({
      resumeId: props.resumeId,
      type: 0, // 备注
      content: newContent.value.trim()
    })
    message.success(t('hr.resume.detail.addSuccess'))
    newContent.value = ''
    await fetchList()
  } finally {
    addLoading.value = false
  }
}

const getTimelineType = (type?: number) => {
  switch (type) {
    case 0: return 'primary'   // 备注
    case 1: return 'warning'   // 状态变更
    case 2: return 'success'   // 面试记录
    case 3: return 'info'      // 标签变更
    default: return 'primary'
  }
}

const getTypeIcon = (type?: number) => {
  switch (type) {
    case 0: return '\uD83D\uDCAC' // 备注
    case 1: return '\uD83D\uDD04' // 状态变更
    case 2: return '\uD83C\uDFA4' // 面试记录
    case 3: return '\uD83C\uDFF7\uFE0F' // 标签变更
    default: return '\uD83D\uDCAC'
  }
}

watch(() => props.resumeId, () => fetchList(), { immediate: true })
</script>
