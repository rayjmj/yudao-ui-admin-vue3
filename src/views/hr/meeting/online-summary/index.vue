<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('hr.meeting.keyword')" prop="keyword">
        <el-input
          v-model="queryParams.keyword"
          :placeholder="t('hr.meeting.keywordPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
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
        <el-button
          type="primary"
          :loading="generating"
          @click="handleGenerateSummary"
        >
          <Icon icon="ep:document-add" class="mr-5px" />
          {{ t('hr.meeting.generate') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane :label="t('hr.meeting.summary')" name="summary" />
      <el-tab-pane :label="t('hr.meeting.transcription')" name="transcription" />
      <el-tab-pane :label="t('hr.meeting.recordings')" name="recordings" />
    </el-tabs>

    <!-- 会议纪要 Tab -->
    <el-table
      v-if="activeTab === 'summary'"
      v-loading="loading"
      :data="paginatedSummaryList"
      :stripe="true"
      :show-overflow-tooltip="true"
    >
      <el-table-column :label="t('hr.meeting.summary')" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.summary || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.decisions')" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.decisions || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.actionItems')" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.actionItems || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.generatedBy')" width="120">
        <template #default="{ row }">
          {{ row.generatedBy || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.generatedAt')" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.generatedAt) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" width="100" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="exportSummaryRow(row)">
            <Icon icon="ep:download" class="mr-2px" />
            {{ t('common.export') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 转写记录 Tab -->
    <el-table
      v-else-if="activeTab === 'transcription'"
      v-loading="loading"
      :data="paginatedTranscriptionList"
      :stripe="true"
      :show-overflow-tooltip="true"
    >
      <el-table-column :label="t('hr.meeting.speaker')" width="120">
        <template #default="{ row }">
          {{ row.speakerName || t('hr.meeting.speaker') }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.language')" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.language" size="small" type="info">{{ row.language }}</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.originalText')" min-width="250" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.textOriginal || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.translation')" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.textMainLang || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.meeting.startTime')" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.startTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" width="100" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="exportTranscriptionRow(row)">
            <Icon icon="ep:download" class="mr-2px" />
            {{ t('common.export') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 会议录制 Tab -->
    <el-table
      v-else-if="activeTab === 'recordings'"
      v-loading="loading"
      :data="paginatedRecordingList"
      :stripe="true"
      :show-overflow-tooltip="true"
    >
      <el-table-column :label="t('hr.meeting.fileName')" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.fileUrl ? row.fileUrl.split('/').pop() : t('hr.meeting.recording') + ' #' + row.id }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" width="180">
        <template #default="{ row }">
          {{ formatDateTime(row.createTime) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" width="120" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.fileUrl"
            link
            type="primary"
            @click="openRecording(row.fileUrl)"
          >
            {{ t('hr.meeting.download') }}
          </el-button>
          <span v-else>-</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <Pagination
      v-if="activeTab === 'summary' && totalSummary > 0"
      :total="totalSummary"
      v-model:page="paginationSummary.pageNo"
      v-model:limit="paginationSummary.pageSize"
      @pagination="() => {}"
    />
    <Pagination
      v-else-if="activeTab === 'transcription' && totalTranscription > 0"
      :total="totalTranscription"
      v-model:page="paginationTranscription.pageNo"
      v-model:limit="paginationTranscription.pageSize"
      @pagination="() => {}"
    />
    <Pagination
      v-else-if="activeTab === 'recordings' && totalRecording > 0"
      :total="totalRecording"
      v-model:page="paginationRecording.pageNo"
      v-model:limit="paginationRecording.pageSize"
      @pagination="() => {}"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
defineOptions({ name: 'OnlineMeetingSummary' })

import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '@/hooks/web/useI18n'
import { ContentWrap } from '@/components/ContentWrap'
import {
  OnlineMeetingApi,
  type OnlineMeetingSummaryVO,
  type OnlineMeetingTranscriptionVO
} from '@/api/hr/onlineMeeting'
const { t } = useI18n()
const route = useRoute()

const meetingId = computed(() => Number(route.params.id) || 0)
const loading = ref(true)
const summaryList = ref<OnlineMeetingSummaryVO[]>([])
const transcriptionList = ref<OnlineMeetingTranscriptionVO[]>([])
const recordingList = ref<{ id: number; createTime?: string; fileUrl?: string }[]>([])
const generating = ref(false)
const activeTab = ref('summary')
const queryParams = ref({
  keyword: ''
})
const queryFormRef = ref()

const paginationSummary = ref({ pageNo: 1, pageSize: 10 })
const paginationTranscription = ref({ pageNo: 1, pageSize: 10 })
const paginationRecording = ref({ pageNo: 1, pageSize: 10 })

const filterByKeyword = <T extends Record<string, unknown>>(
  list: T[],
  keyword: string,
  fields: (keyof T)[]
): T[] => {
  if (!keyword?.trim()) return list
  const k = keyword.trim().toLowerCase()
  return list.filter((item) =>
    fields.some((f) => {
      const v = item[f]
      return typeof v === 'string' && v.toLowerCase().includes(k)
    })
  )
}

const filteredSummaryList = computed(() =>
  filterByKeyword(summaryList.value, queryParams.value.keyword, [
    'summary',
    'decisions',
    'actionItems',
    'generatedBy'
  ] as (keyof OnlineMeetingSummaryVO)[])
)
const filteredTranscriptionList = computed(() =>
  filterByKeyword(transcriptionList.value, queryParams.value.keyword, [
    'speakerName',
    'textOriginal',
    'textMainLang',
    'language'
  ] as (keyof OnlineMeetingTranscriptionVO)[])
)
const filteredRecordingList = computed(() => recordingList.value)

const paginatedSummaryList = computed(() => {
  const { pageNo, pageSize } = paginationSummary.value
  const start = (pageNo - 1) * pageSize
  return filteredSummaryList.value.slice(start, start + pageSize)
})
const paginatedTranscriptionList = computed(() => {
  const { pageNo, pageSize } = paginationTranscription.value
  const start = (pageNo - 1) * pageSize
  return filteredTranscriptionList.value.slice(start, start + pageSize)
})
const paginatedRecordingList = computed(() => {
  const { pageNo, pageSize } = paginationRecording.value
  const start = (pageNo - 1) * pageSize
  return filteredRecordingList.value.slice(start, start + pageSize)
})

const totalSummary = computed(() => filteredSummaryList.value.length)
const totalTranscription = computed(() => filteredTranscriptionList.value.length)
const totalRecording = computed(() => filteredRecordingList.value.length)

const formatDateTime = (val?: string) => {
  if (!val) return '-'
  const d = new Date(val)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

async function fetchData() {
  if (!meetingId.value) return
  loading.value = true
  try {
    const [s, tr, rec] = await Promise.all([
      OnlineMeetingApi.getSummaries(meetingId.value),
      OnlineMeetingApi.getTranscriptions(meetingId.value),
      OnlineMeetingApi.getRecordings(meetingId.value)
    ])
    summaryList.value = Array.isArray(s) ? s : []
    transcriptionList.value = Array.isArray(tr) ? tr : []
    recordingList.value = Array.isArray(rec) ? rec : []
    paginationSummary.value.pageNo = 1
    paginationTranscription.value.pageNo = 1
    paginationRecording.value.pageNo = 1
  } catch {
    summaryList.value = []
    transcriptionList.value = []
    recordingList.value = []
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  paginationSummary.value.pageNo = 1
  paginationTranscription.value.pageNo = 1
  paginationRecording.value.pageNo = 1
}

function resetQuery() {
  queryParams.value.keyword = ''
  queryFormRef.value?.resetFields?.()
  handleQuery()
}

function handleTabClick() {
  paginationSummary.value.pageNo = 1
  paginationTranscription.value.pageNo = 1
  paginationRecording.value.pageNo = 1
}

async function handleGenerateSummary() {
  if (!meetingId.value) return
  generating.value = true
  try {
    await OnlineMeetingApi.generateSummary(meetingId.value)
    summaryList.value = (await OnlineMeetingApi.getSummaries(meetingId.value)) || []
    paginationSummary.value.pageNo = 1
  } catch {
    // error handled by interceptor
  } finally {
    generating.value = false
  }
}

function exportSummaryRow(row: OnlineMeetingSummaryVO) {
  const lines: string[] = []
  if (row.summary) lines.push(row.summary)
  if (row.decisions) lines.push(t('hr.meeting.decisions') + ': ' + row.decisions)
  if (row.actionItems) lines.push(t('hr.meeting.actionItems') + ': ' + row.actionItems)
  if (lines.length === 0) return
  const content = lines.join('\n')
  const blob = new Blob(['\ufeff' + content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `meeting-${meetingId.value}-summary-${row.id ?? Date.now()}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

function exportTranscriptionRow(row: OnlineMeetingTranscriptionVO) {
  const speaker = row.speakerName || t('hr.meeting.speaker')
  const lines = [speaker + ': ' + (row.textOriginal || '')]
  if (row.textMainLang) lines.push('  → ' + row.textMainLang)
  const content = lines.join('\n')
  const blob = new Blob(['\ufeff' + content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `meeting-${meetingId.value}-transcription-${row.id ?? row.segmentIndex ?? Date.now()}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

function openRecording(url: string) {
  if (url) window.open(url, '_blank')
}

onMounted(() => {
  fetchData()
})

watch(meetingId, () => {
  fetchData()
})
</script>
