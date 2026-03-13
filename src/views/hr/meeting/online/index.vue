<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px search-form-inline"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
    >
      <el-form-item :label="t('hr.meeting.onlineFormTitle')" prop="title" label-width="80px">
        <el-input
          v-model="queryParams.title"
          :placeholder="t('hr.meeting.titlePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.onlineStatus')" prop="status" label-width="40px">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('common.all')"
          clearable
          class="!w-120px"
        >
          <el-option :label="t('common.all')" value="" />
          <el-option :label="t('hr.meeting.scheduled')" value="SCHEDULED" />
          <el-option :label="t('hr.meeting.ongoing')" value="ONGOING" />
          <el-option :label="t('hr.meeting.ended')" value="ENDED" />
          <el-option :label="t('hr.meeting.cancelled')" value="CANCELLED" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />
          {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />
          {{ t('common.reset') }}
        </el-button>
        <el-button type="primary" @click="handleCreate">
          <Icon icon="ep:plus" class="mr-5px" />
          {{ t('hr.meeting.createOnline') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="paginatedList" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="ID" prop="id" width="80" />
      <el-table-column :label="t('hr.meeting.onlineFormTitle')" prop="title" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('hr.meeting.startTime')" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.startTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.endTime')" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.endTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.onlineStatus')" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)" size="small">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.participants')" width="100">
        <template #default="{ row }">
          {{ row.participants?.length || 0 }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" width="240" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">
            {{ t('common.detail') }}
          </el-button>
          <el-button
            v-if="row.status === 'SCHEDULED' || row.status === 'ONGOING'"
            link
            type="success"
            @click="handleJoin(row)"
          >
            {{ t('hr.meeting.join') }}
          </el-button>
          <el-button
            v-if="row.status === 'ENDED' || row.status === 'ONGOING'"
            link
            type="warning"
            @click="goToSummary(row.id!)"
          >
            {{ t('hr.meeting.summaryLink') }}
          </el-button>
          <el-button
            v-if="row.status === 'SCHEDULED'"
            link
            type="danger"
            @click="handleCancel(row)"
          >
            {{ t('common.cancel') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="pagination.pageNo"
      v-model:limit="pagination.pageSize"
      @pagination="() => {}"
    />
  </ContentWrap>

  <!-- Create Dialog -->
  <Dialog v-model="createDialog.visible" :title="t('hr.meeting.createOnline')" width="600">
    <el-form :model="createForm" label-width="100px">
      <el-form-item :label="t('hr.meeting.onlineFormTitle')" required>
        <el-input v-model="createForm.title" :placeholder="t('hr.meeting.titlePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.desc')">
        <el-input v-model="createForm.description" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.startTime')" required>
        <el-date-picker
          v-model="createForm.startTime"
          type="datetime"
          :placeholder="t('hr.meeting.startTime')"
          value-format="YYYY-MM-DDTHH:mm:ss"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.endTime')" required>
        <el-date-picker
          v-model="createForm.endTime"
          type="datetime"
          :placeholder="t('hr.meeting.endTime')"
          value-format="YYYY-MM-DDTHH:mm:ss"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item :label="t('hr.meeting.participants')">
        <div class="flex items-center gap-8px flex-wrap">
          <el-tag
            v-for="u in selectedParticipants"
            :key="u.id"
            closable
            @close="removeParticipant(u.id)"
          >
            {{ u.nickname || u.username }}
          </el-tag>
          <el-button type="primary" link @click="openParticipantSelect">
            <Icon icon="ep:plus" class="mr-4px" />
            {{ t('hr.meeting.selectParticipants') }}
          </el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createDialog.visible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="createDialog.loading" @click="submitCreate">
        {{ t('common.ok') }}
      </el-button>
    </template>
  </Dialog>

  <!-- Detail Dialog -->
  <Dialog v-model="detailDialog.visible" :title="t('hr.meeting.detail')" width="700">
    <template v-if="detailData">
      <el-descriptions :column="2" border>
        <el-descriptions-item :label="t('hr.meeting.onlineFormTitle')">
          {{ detailData.title }}
        </el-descriptions-item>
        <el-descriptions-item :label="t('hr.meeting.onlineStatus')">
          <el-tag :type="statusTagType(detailData.status)" size="small">
            {{ statusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item :label="t('hr.meeting.startTime')">
          {{ formatDateTime(detailData.startTime) }}
        </el-descriptions-item>
        <el-descriptions-item :label="t('hr.meeting.endTime')">
          {{ formatDateTime(detailData.endTime) }}
        </el-descriptions-item>
        <el-descriptions-item :label="t('hr.meeting.desc')" :span="2">
          {{ detailData.description || '-' }}
        </el-descriptions-item>
        <el-descriptions-item :label="t('hr.meeting.onlineRoomName')">
          {{ detailData.roomName }}
        </el-descriptions-item>
        <el-descriptions-item :label="t('hr.meeting.organizer')">
          {{ detailData.organizerName || detailData.organizerId }}
        </el-descriptions-item>
      </el-descriptions>

      <div v-if="detailData.participants?.length" class="mt-16px">
        <h4 class="mb-8px">
          {{ t('hr.meeting.participants') }} ({{ detailData.participants.length }})
        </h4>
        <el-table :data="detailData.participants" size="small" max-height="300">
          <el-table-column label="ID" prop="userId" width="80" />
          <el-table-column :label="t('hr.meeting.userName')" prop="userName" />
          <el-table-column :label="t('hr.meeting.role')" prop="role" width="120" />
          <el-table-column :label="t('hr.meeting.joinStatus')" prop="joinStatus" width="120" />
        </el-table>
      </div>
    </template>
  </Dialog>

  <!-- Participant Select -->
  <UserSelectForm ref="userSelectFormRef" @confirm="handleParticipantConfirm" />
</template>

<script setup lang="ts">
defineOptions({ name: 'OnlineMeetingList' })

import { ref, computed, onMounted } from 'vue'
import UserSelectForm from '@/components/UserSelectForm/index.vue'
import { OnlineMeetingApi, type OnlineMeetingVO } from '@/api/hr/onlineMeeting'
import { useRouter } from 'vue-router'
import { ContentWrap } from '@/components/ContentWrap'
import { Dialog } from '@/components/Dialog'
const { t } = useI18n()
const message = useMessage()

const loading = ref(false)
const list = ref<OnlineMeetingVO[]>([])
const queryParams = ref({
  title: '',
  status: ''
})
const queryFormRef = ref()
const pagination = ref({ pageNo: 1, pageSize: 10 })

const formatDateTime = (val?: string) => {
  if (!val) return '-'
  const d = new Date(val)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const statusTagType = (status?: string) => {
  switch (status) {
    case 'SCHEDULED':
      return ''
    case 'ONGOING':
      return 'success'
    case 'ENDED':
      return 'info'
    case 'CANCELLED':
      return 'danger'
    default:
      return 'info'
  }
}

const statusLabel = (status?: string) => {
  switch (status) {
    case 'SCHEDULED':
      return t('hr.meeting.scheduled')
    case 'ONGOING':
      return t('hr.meeting.ongoing')
    case 'ENDED':
      return t('hr.meeting.ended')
    case 'CANCELLED':
      return t('hr.meeting.cancelled')
    default:
      return status
  }
}

const filteredList = computed(() => {
  let result = list.value
  const title = queryParams.value.title?.trim()
  if (title) {
    const k = title.toLowerCase()
    result = result.filter((m) => (m.title || '').toLowerCase().includes(k))
  }
  if (queryParams.value.status) {
    result = result.filter((m) => m.status === queryParams.value.status)
  }
  return result
})

const total = computed(() => filteredList.value.length)

const paginatedList = computed(() => {
  const { pageNo, pageSize } = pagination.value
  const start = (pageNo - 1) * pageSize
  return filteredList.value.slice(start, start + pageSize)
})

const fetchList = async () => {
  loading.value = true
  try {
    list.value = (await OnlineMeetingApi.getMy()) || []
    pagination.value.pageNo = 1
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  pagination.value.pageNo = 1
}

const resetQuery = () => {
  queryParams.value.title = ''
  queryParams.value.status = ''
  queryFormRef.value?.resetFields?.()
  pagination.value.pageNo = 1
}

onMounted(() => fetchList())

// --- Create ---
const createDialog = ref({ visible: false, loading: false })
const createForm = ref<Partial<OnlineMeetingVO>>({})
const selectedParticipants = ref<{ id: number; nickname?: string; username?: string }[]>([])
const userSelectFormRef = ref<InstanceType<typeof UserSelectForm>>()

const handleCreate = () => {
  const now = new Date()
  const start = new Date(now.getTime() + 30 * 60 * 1000)
  const end = new Date(now.getTime() + 90 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  createForm.value = {
    title: '',
    description: '',
    startTime: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}T${pad(start.getHours())}:${pad(start.getMinutes())}:00`,
    endTime: `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}T${pad(end.getHours())}:${pad(end.getMinutes())}:00`
  }
  selectedParticipants.value = []
  createDialog.value = { visible: true, loading: false }
}

const openParticipantSelect = () => {
  userSelectFormRef.value?.open(0, selectedParticipants.value)
}

const handleParticipantConfirm = (_: unknown, userList: { id: number; nickname?: string; username?: string }[]) => {
  selectedParticipants.value = userList || []
}

const removeParticipant = (id: number) => {
  selectedParticipants.value = selectedParticipants.value.filter((u) => u.id !== id)
}

const submitCreate = async () => {
  if (!createForm.value.title) {
    message.warning(t('hr.meeting.titlePlaceholder'))
    return
  }
  const start = new Date(createForm.value.startTime!)
  const end = new Date(createForm.value.endTime!)
  if (end.getTime() <= start.getTime()) {
    message.warning(t('hr.meeting.endAfterStart'))
    return
  }
  createDialog.value.loading = true
  try {
    const payload = {
      title: createForm.value.title,
      description: createForm.value.description || undefined,
      startTime: start.getTime(),
      endTime: end.getTime(),
      participants:
        selectedParticipants.value.length > 0
          ? selectedParticipants.value.map((u) => ({ userId: u.id, role: 'PARTICIPANT' }))
          : undefined
    }
    await OnlineMeetingApi.create(payload as OnlineMeetingVO)
    message.success(t('common.createSuccess'))
    createDialog.value.visible = false
    await fetchList()
  } catch {
    // error handled by interceptor
  } finally {
    createDialog.value.loading = false
  }
}

// --- Detail ---
const detailDialog = ref({ visible: false })
const detailData = ref<OnlineMeetingVO | null>(null)

const handleDetail = async (row: OnlineMeetingVO) => {
  try {
    detailData.value = await OnlineMeetingApi.get(row.id!)
    detailDialog.value.visible = true
  } catch {
    // error handled by interceptor
  }
}

// --- Join ---
const router = useRouter()
const handleJoin = async (row: OnlineMeetingVO) => {
  try {
    const tokenResp = await OnlineMeetingApi.getToken(row.id!)
    // 兼容后端返回 { data: { roomName, token, serverUrl } } 或直接 { roomName, token, serverUrl }
    const data = tokenResp?.data ?? tokenResp
    const roomNameVal = data?.roomName ?? tokenResp?.roomName
    const tokenVal = data?.token ?? tokenResp?.token
    let rawUrl = data?.serverUrl ?? tokenResp?.serverUrl ?? import.meta.env.VITE_LIVEKIT_WS_URL ?? ''
    rawUrl = String(rawUrl || '').trim()
    const wsUrl = !rawUrl ? '' : rawUrl.startsWith('ws') ? rawUrl : rawUrl.replace(/^http/, 'ws')
    if (!roomNameVal || !tokenVal || !wsUrl) {
      message.error(t('hr.meeting.joinFailed') + ' (缺少 roomName/token/serverUrl)')
      return
    }
    const url = router.resolve({
      path: '/hr/meeting/online-room',
      query: {
        roomName: roomNameVal,
        token: tokenVal,
        serverUrl: wsUrl,
        title: row.title,
        meetingId: row.id
      }
    }).href
    window.open(url, '_blank')
  } catch {
    message.error(t('hr.meeting.joinFailed'))
  }
}

// --- Cancel ---
const handleCancel = async (row: OnlineMeetingVO) => {
  try {
    await message.confirm(t('hr.meeting.cancelConfirm'))
    await OnlineMeetingApi.cancel(row.id!)
    message.success(t('common.success'))
    await fetchList()
  } catch {
    // user dismissed or error handled
  }
}

// --- Summary ---
const goToSummary = (id: number) => {
  router.push({ path: `/hr/meeting/online-summary/${id}` })
}
</script>

<style scoped>
.search-form-inline :deep(.el-form-item) {
  margin-right: 12px;
}
</style>
