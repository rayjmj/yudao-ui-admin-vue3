<template>
  <Dialog v-model="dialogVisible" :max-height="500" :scroll="true" title="消息详情">
    <el-descriptions :column="1" border>
      <el-descriptions-item label="发送人">
        {{ detailData.templateNickname }}
      </el-descriptions-item>
      <el-descriptions-item label="发送时间">
        {{ formatDate(detailData.createTime) }}
      </el-descriptions-item>
      <el-descriptions-item label="消息类型">
        <dict-tag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="detailData.templateType" />
      </el-descriptions-item>
      <el-descriptions-item label="是否已读">
        <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="detailData.readStatus" />
      </el-descriptions-item>
      <el-descriptions-item v-if="detailData.readStatus" label="阅读时间">
        {{ formatDate(detailData.readTime) }}
      </el-descriptions-item>
      <el-descriptions-item label="内容">
        {{ detailData.templateContent }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button v-if="bpmParams" type="primary" @click="goToApprove">
        <Icon icon="ep:edit" class="mr-4px" /> 去审批
      </el-button>
      <el-button v-if="meetingParams" type="success" @click="goToJoinMeeting">
        <Icon icon="ep:video-camera" class="mr-4px" /> 加入会议
      </el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import * as NotifyMessageApi from '@/api/system/notify/message'
import { parseNotifyBpmParams, parseNotifyMeetingParams } from '@/api/system/notify/message'

defineOptions({ name: 'MyNotifyMessageDetailDetail' })

const router = useRouter()
const dialogVisible = ref(false) // 弹窗的是否展示
const detailLoading = ref(false) // 表单的加载中
const detailData = ref({} as NotifyMessageApi.NotifyMessageVO) // 详情数据

const bpmParams = computed(() => parseNotifyBpmParams(detailData.value))
const meetingParams = computed(() => parseNotifyMeetingParams(detailData.value))

const goToApprove = () => {
  const bpm = bpmParams.value
  if (bpm) {
    dialogVisible.value = false
    router.push({
      name: 'BpmProcessInstanceDetail',
      query: {
        id: bpm.processInstanceId,
        ...(bpm.taskId && { taskId: bpm.taskId }),
        ...(bpm.activityId && { activityId: bpm.activityId })
      }
    })
  }
}

const goToJoinMeeting = async () => {
  const params = meetingParams.value
  if (!params?.meetingId) return
  try {
    const { OnlineMeetingApi } = await import('@/api/hr/onlineMeeting')
    const tokenResp = await OnlineMeetingApi.getToken(params.meetingId)
    const wsUrl = tokenResp.serverUrl?.replace(/^http/, 'ws') || ''
    const meeting = await OnlineMeetingApi.get(params.meetingId)
    const resolved = router.resolve({
      path: '/hr/meeting/online-room',
      query: {
        roomName: tokenResp.roomName,
        token: tokenResp.token,
        serverUrl: wsUrl,
        title: meeting?.title || '会议',
        meetingId: params.meetingId
      }
    })
    dialogVisible.value = false
    window.open(resolved.href, '_blank')
  } catch {
    // error handled
  }
}

/** 打开弹窗 */
const open = async (data: NotifyMessageApi.NotifyMessageVO) => {
  dialogVisible.value = true
  detailLoading.value = true
  try {
    detailData.value = data
  } finally {
    detailLoading.value = false
  }
}
defineExpose({ open })
</script>
