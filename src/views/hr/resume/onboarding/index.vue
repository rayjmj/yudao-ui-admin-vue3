<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.onboarding.candidate')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="t('hr.onboarding.candidatePlaceholder')"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('hr.onboarding.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('hr.resume.statusAll')"
          clearable
          class="!w-150px"
        >
          <el-option :label="t('hr.onboarding.statusPending')" :value="0" />
          <el-option :label="t('hr.onboarding.statusApproving')" :value="1" />
          <el-option :label="t('hr.onboarding.statusApproved')" :value="2" />
          <el-option :label="t('hr.onboarding.statusRejected')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="70" />
      <el-table-column :label="t('hr.onboarding.candidate')" align="center" prop="name" min-width="100">
        <template #default="{ row }">
          <el-link
            type="primary"
            :underline="false"
            @click="goResumeDetail(row.resumeId)"
          >{{ row.name || row.resumeName }}</el-link>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.onboarding.dept')" align="center" prop="deptName" min-width="110">
        <template #default="{ row }">{{ row.deptName || '-' }}</template>
      </el-table-column>
      <el-table-column :label="t('hr.onboarding.post')" align="center" prop="postName" min-width="110">
        <template #default="{ row }">{{ row.postName || '-' }}</template>
      </el-table-column>
      <el-table-column :label="t('hr.onboarding.entryDate')" align="center" prop="entryDate" min-width="110" />
      <el-table-column :label="t('hr.onboarding.salary')" align="center" prop="salary" min-width="110">
        <template #default="{ row }">{{ row.salary ? row.salary.toLocaleString() : '-' }}</template>
      </el-table-column>
      <el-table-column :label="t('hr.onboarding.status')" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">{{ t('hr.onboarding.statusPending') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('hr.onboarding.statusApproving') }}</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">{{ t('hr.onboarding.statusApproved') }}</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">{{ t('hr.onboarding.statusRejected') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.onboarding.relatedEmployee')" align="center" prop="employeeId" min-width="120">
        <template #default="{ row }">
          <el-link
            v-if="row.employeeId"
            type="success"
            :underline="false"
            @click="goEmployee(row.employeeId)"
          >{{ t('hr.onboarding.viewEmployee') }}</el-link>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">{{ t('hr.onboarding.detail') }}</el-button>
          <el-button
            v-if="row.status === 0 || row.status === 1"
            link
            type="success"
            v-hasPermi="['hr:onboarding:approve']"
            @click="handleApprove(row)"
          >{{ t('hr.onboarding.approve') }}</el-button>
          <el-button
            v-if="row.status === 0 || row.status === 1"
            link
            type="danger"
            v-hasPermi="['hr:onboarding:approve']"
            @click="handleReject(row)"
          >{{ t('hr.onboarding.reject') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 详情抽屉 -->
  <el-drawer v-model="detailVisible" :title="t('hr.onboarding.detailDrawerTitle')" size="500px">
    <el-descriptions :column="1" border>
      <el-descriptions-item :label="t('hr.onboarding.approvalId')">{{ detail.id }}</el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.candidate')">
        <el-link
          type="primary"
          :underline="false"
          @click="goResumeDetail(detail.resumeId)"
        >{{ detail.name || detail.resumeName }}</el-link>
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.dept')">{{ detail.deptName || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.post')">{{ detail.postName || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.entryDate')">{{ detail.entryDate || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.salary')">
        {{ detail.salary ? detail.salary.toLocaleString() : '-' }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.status')">
        <el-tag v-if="detail.status === 0" type="info">{{ t('hr.onboarding.statusPending') }}</el-tag>
        <el-tag v-else-if="detail.status === 1" type="warning">{{ t('hr.onboarding.statusApproving') }}</el-tag>
        <el-tag v-else-if="detail.status === 2" type="success">{{ t('hr.onboarding.statusApproved') }}</el-tag>
        <el-tag v-else-if="detail.status === 3" type="danger">{{ t('hr.onboarding.statusRejected') }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.relatedEmployee')">
        <el-link
          v-if="detail.employeeId"
          type="success"
          :underline="false"
          @click="goEmployee(detail.employeeId)"
        >员工ID: {{ detail.employeeId }}</el-link>
        <span v-else>-</span>
      </el-descriptions-item>
      <el-descriptions-item :label="t('hr.onboarding.remark')">{{ detail.remark || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('common.createTime')">{{ formatDate(detail.createTime) }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <div v-if="detail.status === 0 || detail.status === 1">
        <el-button
          type="success"
          v-hasPermi="['hr:onboarding:approve']"
          @click="handleApprove(detail)"
        >{{ t('hr.onboarding.approve') }}</el-button>
        <el-button
          type="danger"
          v-hasPermi="['hr:onboarding:approve']"
          @click="handleReject(detail)"
        >{{ t('hr.onboarding.reject') }}</el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 驳回原因弹窗 -->
  <el-dialog v-model="rejectVisible" :title="t('hr.onboarding.rejectDialogTitle')" width="500px">
    <el-form label-width="80px">
      <el-form-item :label="t('hr.onboarding.rejectReason')">
        <el-input
          v-model="rejectReason"
          type="textarea"
          :rows="3"
          :placeholder="t('hr.onboarding.rejectReasonPlaceholder')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="danger" :loading="actionLoading" @click="confirmReject">{{ t('hr.onboarding.confirmReject') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { OnboardingApi, OnboardingVO } from '@/api/hr/onboarding'

defineOptions({ name: 'HrOnboarding' })

const message = useMessage()
const { t } = useI18n()
const { push } = useRouter()
const loading = ref(true)
const total = ref(0)
const list = ref<OnboardingVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  status: undefined as number | undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await OnboardingApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryParams.name = undefined
  queryParams.status = undefined
  handleQuery()
}

// === 详情抽屉 ===
const detailVisible = ref(false)
const detail = ref<OnboardingVO>({} as OnboardingVO)

const handleDetail = (row: OnboardingVO) => {
  detail.value = row
  detailVisible.value = true
}

// === 审批通过 ===
const actionLoading = ref(false)

const handleApprove = async (row: OnboardingVO) => {
  try {
    await message.confirm(t('hr.onboarding.approveConfirm', { name: row.name || row.resumeName }))
    actionLoading.value = true
    await OnboardingApi.approve(row.id!)
    message.success(t('hr.onboarding.approveSuccess'))
    detailVisible.value = false
    await getList()
  } catch {} finally {
    actionLoading.value = false
  }
}

// === 审批驳回 ===
const rejectVisible = ref(false)
const rejectReason = ref('')
const rejectRow = ref<OnboardingVO>({} as OnboardingVO)

const handleReject = (row: OnboardingVO) => {
  rejectRow.value = row
  rejectReason.value = ''
  rejectVisible.value = true
}

const confirmReject = async () => {
  actionLoading.value = true
  try {
    await OnboardingApi.reject(rejectRow.value.id!, rejectReason.value)
    message.success(t('hr.onboarding.rejectSuccess'))
    rejectVisible.value = false
    detailVisible.value = false
    await getList()
  } finally {
    actionLoading.value = false
  }
}

// === 跳转 ===
const goResumeDetail = (resumeId: number) => {
  push({ name: 'HrResumeDetail', params: { id: resumeId } })
}

const goEmployee = (employeeId: number) => {
  push({ name: 'HrEmployee', query: { id: employeeId } })
}

onMounted(() => getList())
</script>
