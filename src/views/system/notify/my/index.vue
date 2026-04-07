<template>
  <ContentWrap>
    <!-- 工作通知分类 Tab -->
    <el-tabs v-model="activeTab" class="work-notify-tabs" @tab-change="onTabChange">
      <el-tab-pane :label="t('pageLabels.p778fc8f994')" name="all">
        <template #label>
          <span>全部</span>
          <el-badge v-if="tabUnreadCounts.all > 0" :value="tabUnreadCounts.all" :max="99" class="tab-badge" />
        </template>
      </el-tab-pane>
      <el-tab-pane :label="t('pageLabels.p5ce60cb75d')" name="approval">
        <template #label>
          <span>审批</span>
          <el-badge v-if="tabUnreadCounts.approval > 0" :value="tabUnreadCounts.approval" :max="99" class="tab-badge" />
        </template>
      </el-tab-pane>
      <el-tab-pane :label="t('pageLabels.p0593c10334')" name="attendance">
        <template #label>
          <span>打卡</span>
          <el-badge v-if="tabUnreadCounts.attendance > 0" :value="tabUnreadCounts.attendance" :max="99" class="tab-badge" />
        </template>
      </el-tab-pane>
      <el-tab-pane :label="t('pageLabels.p07db91053d')" name="report">
        <template #label>
          <span>汇报</span>
          <el-badge v-if="tabUnreadCounts.report > 0" :value="tabUnreadCounts.report" :max="99" class="tab-badge" />
        </template>
      </el-tab-pane>
      <el-tab-pane :label="t('pageLabels.p33e9651895')" name="meeting">
        <template #label>
          <span>会议</span>
          <el-badge v-if="tabUnreadCounts.meeting > 0" :value="tabUnreadCounts.meeting" :max="99" class="tab-badge" />
        </template>
      </el-tab-pane>
    </el-tabs>

    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('pageLabels.pbfc6b3297b')" prop="readStatus">
        <el-select
          v-model="queryParams.readStatus"
          :placeholder="t('pageLabels.pdba277df58')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p98c64dd619')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-:placeholder="t('pageLabels.p1f29196891')"
          end-:placeholder="t('pageLabels.pf4b9b2b5de')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button @click="handleUpdateList">
          <Icon icon="ep:reading" class="mr-5px" /> {{ t('pageLabels.p504ecf732d') }}
        </el-button>
        <el-button @click="handleUpdateAll">
          <Icon icon="ep:reading" class="mr-5px" /> {{ t('pageLabels.pac210d6e7d') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="displayList"
      ref="tableRef"
      row-key="id"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" :selectable="selectable" :reserve-selection="true" />
      <el-table-column v-if="activeTab === 'all'" :label="t('pageLabels.pf5f5f00011')" align="center" width="88">
        <template #default="scope">
          <el-tag size="small" type="info">{{ getCategoryLabel(scope.row) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p3bc6e68154')" align="center" prop="templateNickname" width="180" />
      <el-table-column
        :label="t('pageLabels.p98c64dd619')"
        align="center"
        prop="createTime"
        width="200"
        :formatter="dateFormatter"
      />
      <el-table-column :label="t('pageLabels.pe4e46c7235')" align="center" prop="templateType" width="180">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.SYSTEM_NOTIFY_TEMPLATE_TYPE" :value="scope.row.templateType" />
        </template>
      </el-table-column>
      <el-table-column
        :label="t('pageLabels.pacbc5a5d36')"
        align="center"
        prop="templateContent"
        show-overflow-tooltip
      />
      <el-table-column :label="t('pageLabels.pbfc6b3297b')" align="center" prop="readStatus" width="160">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.INFRA_BOOLEAN_STRING" :value="scope.row.readStatus" />
        </template>
      </el-table-column>
      <el-table-column
        :label="t('pageLabels.p9af1a26279')"
        align="center"
        prop="readTime"
        width="200"
        :formatter="dateFormatter"
      />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="200">
        <template #default="scope">
          <el-button
            link
            :type="scope.row.readStatus ? 'primary' : 'warning'"
            @click="openDetail(scope.row)"
          >
            {{ scope.row.readStatus ? '详情' : '已读' }}
          </el-button>
          <el-button
            v-if="parseNotifyBpmParams(scope.row)"
            link
            type="primary"
            @click="goToApprove(scope.row)"
          >
            {{ t('pageLabels.p868ee8d192') }}
          </el-button>
          <el-button
            v-if="parseNotifyMeetingParams(scope.row)"
            link
            type="success"
            @click="goToJoinMeeting(scope.row)"
          >
            {{ t('pageLabels.pe87117eb99') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页（按当前 Tab 筛选后的列表分页，仅前端翻页不重新请求） -->
    <Pagination
      :total="filteredTotal"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="onPagination"
    />
  </ContentWrap>

  <!-- 表单弹窗：详情 -->
  <MyNotifyMessageDetail ref="detailRef" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getBoolDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as NotifyMessageApi from '@/api/system/notify/message'
import {
  parseNotifyBpmParams,
  parseNotifyMeetingParams,
  getNotifyCategory,
  NOTIFY_CATEGORY_LABELS,
  type NotifyMessageVO
} from '@/api/system/notify/message'
import MyNotifyMessageDetail from './MyNotifyMessageDetail.vue'

defineOptions({ name: 'SystemMyNotify' })

const message = useMessage() // 消息
const { t } = useI18n()
const router = useRouter()

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<NotifyMessageVO[]>([]) // 列表的数据（已加载的全部，用于分类统计）
const activeTab = ref<'all' | 'approval' | 'attendance' | 'report' | 'meeting'>('all')
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  readStatus: undefined,
  createTime: [],
  // 工作通知聚合页：单次加载数据以便分类统计（后端每页条数最大 100）
  pageSizeForLoad: 100
})
const queryFormRef = ref() // 搜索的表单
const tableRef = ref() // 表格的 Ref
const selectedIds = ref<number[]>([]) // 表格的选中 ID 数组

/** Tab 角标：各分类「未读」数量（与列表筛选无关；「全部」与后端未读总数一致） */
const tabUnreadCounts = ref({
  all: 0,
  approval: 0,
  attendance: 0,
  report: 0,
  meeting: 0
})

/** 分页拉取当前用户全部未读站内信，用于按 getNotifyCategory 统计各 Tab（单页最大 100，多页合并） */
const loadAllUnreadForTabCounts = async (): Promise<NotifyMessageVO[]> => {
  const pageSize = 100
  const maxPages = 100
  const merged: NotifyMessageVO[] = []
  let pageNo = 1
  let serverTotal = 0
  while (pageNo <= maxPages) {
    const data = await NotifyMessageApi.getMyNotifyMessagePage({
      pageNo,
      pageSize,
      readStatus: false
    })
    const batch = data.list ?? []
    serverTotal = data.total ?? 0
    merged.push(...batch)
    if (merged.length >= serverTotal || batch.length < pageSize) break
    pageNo++
  }
  return merged
}

/** 刷新 Tab 未读角标：全部=接口未读总数；各分类=未读列表按关键词归类统计 */
const refreshTabUnreadCounts = async () => {
  try {
    const totalUnread = await NotifyMessageApi.getUnreadNotifyMessageCount()
    const allNum = Number(totalUnread) || 0
    const unreadRows = await loadAllUnreadForTabCounts()
    let approval = 0
    let attendance = 0
    let report = 0
    let meeting = 0
    for (const row of unreadRows) {
      const cat = getNotifyCategory(row)
      if (cat === 'approval') approval++
      else if (cat === 'attendance') attendance++
      else if (cat === 'report') report++
      else if (cat === 'meeting') meeting++
    }
    tabUnreadCounts.value = {
      all: allNum,
      approval,
      attendance,
      report,
      meeting
    }
  } catch {
    // 保持上次展示，避免整页 Tab 数字被清空
  }
}

/** 查询列表（拉取较多条数，表格分页在前端） */
const getList = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      pageNo: 1,
      pageSize: queryParams.pageSizeForLoad
    }
    const [data] = await Promise.all([
      NotifyMessageApi.getMyNotifyMessagePage(params),
      refreshTabUnreadCounts()
    ])
    list.value = data.list ?? []
    total.value = data.total ?? 0
    queryParams.pageNo = 1
  } finally {
    loading.value = false
  }
}

/** 当前 Tab 筛选后的列表 */
const filteredList = computed(() => {
  const tab = activeTab.value
  if (tab === 'all') return list.value
  return list.value.filter((row) => getNotifyCategory(row) === tab)
})

/** 当前 Tab 下的总条数（用于分页） */
const filteredTotal = computed(() => filteredList.value.length)

/** 当前页要展示的列表（前端分页） */
const displayList = computed(() => {
  const start = (queryParams.pageNo - 1) * queryParams.pageSize
  return filteredList.value.slice(start, start + queryParams.pageSize)
})

const getCategoryLabel = (row: NotifyMessageVO) =>
  NOTIFY_CATEGORY_LABELS[getNotifyCategory(row)]

const onTabChange = () => {
  queryParams.pageNo = 1
}

/** 分页变更时仅前端切页，不重新请求 */
const onPagination = () => {}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  tableRef.value.clearSelection()
  handleQuery()
}

/** 详情操作 */
const detailRef = ref()
const openDetail = (data: NotifyMessageApi.NotifyMessageVO) => {
  if (!data.readStatus) {
    handleReadOne(data.id)
  }
  detailRef.value.open(data)
}

/** 标记一条站内信已读 */
const handleReadOne = async (id: number) => {
  await NotifyMessageApi.updateNotifyMessageRead([id])
  await getList()
}

/** 跳转流程审批详情（审批类站内信） */
const goToApprove = (row: NotifyMessageApi.NotifyMessageVO) => {
  const bpm = parseNotifyBpmParams(row)
  if (bpm) {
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

/** 加入会议（会议邀请类站内信） */
const goToJoinMeeting = async (row: NotifyMessageApi.NotifyMessageVO) => {
  const params = parseNotifyMeetingParams(row)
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
    window.open(resolved.href, '_blank')
  } catch {
    message.error('加入会议失败')
  }
}

/** 标记全部站内信已读 **/
const handleUpdateAll = async () => {
  await NotifyMessageApi.updateAllNotifyMessageRead()
  message.success(t('system.notify.my.markAllReadSuccess'))
  tableRef.value.clearSelection()
  await getList()
}

/** 标记一些站内信已读 **/
const handleUpdateList = async () => {
  if (selectedIds.value.length === 0) {
    return
  }
  await NotifyMessageApi.updateNotifyMessageRead(selectedIds.value)
  message.success(t('system.notify.my.markBatchReadSuccess'))
  tableRef.value.clearSelection()
  await getList()
}

/** 某一行，是否允许选中 */
const selectable = (row) => {
  return !row.readStatus
}

/** 当表格选择项发生变化时会触发该事件  */
const handleSelectionChange = (array: NotifyMessageApi.NotifyMessageVO[]) => {
  selectedIds.value = []
  if (!array) {
    return
  }
  array.forEach((row) => selectedIds.value.push(row.id))
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>

<style scoped>
.work-notify-tabs :deep(.el-tabs__item) {
  padding-right: 8px;
}
.tab-badge {
  margin-left: 4px;
}
</style>
