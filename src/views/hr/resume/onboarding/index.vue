<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="候选人" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入候选人姓名"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="全部"
          clearable
          class="!w-150px"
        >
          <el-option label="待审批" :value="0" />
          <el-option label="审批中" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已驳回" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="70" />
      <el-table-column label="候选人" align="center" prop="name" min-width="100">
        <template #default="{ row }">
          <el-link
            type="primary"
            :underline="false"
            @click="goResumeDetail(row.resumeId)"
          >{{ row.name || row.resumeName }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="入职部门" align="center" prop="deptName" min-width="110">
        <template #default="{ row }">{{ row.deptName || '-' }}</template>
      </el-table-column>
      <el-table-column label="入职岗位" align="center" prop="postName" min-width="110">
        <template #default="{ row }">{{ row.postName || '-' }}</template>
      </el-table-column>
      <el-table-column label="入职日期" align="center" prop="entryDate" min-width="110" />
      <el-table-column label="薪资(元/月)" align="center" prop="salary" min-width="110">
        <template #default="{ row }">{{ row.salary ? row.salary.toLocaleString() : '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">待审批</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">审批中</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">已通过</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="关联员工" align="center" prop="employeeId" width="100">
        <template #default="{ row }">
          <el-link
            v-if="row.employeeId"
            type="success"
            :underline="false"
            @click="goEmployee(row.employeeId)"
          >查看</el-link>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="170"
      />
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleDetail(row)">详情</el-button>
          <el-button
            v-if="row.status === 0 || row.status === 1"
            link
            type="success"
            v-hasPermi="['hr:onboarding:approve']"
            @click="handleApprove(row)"
          >通过</el-button>
          <el-button
            v-if="row.status === 0 || row.status === 1"
            link
            type="danger"
            v-hasPermi="['hr:onboarding:approve']"
            @click="handleReject(row)"
          >驳回</el-button>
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
  <el-drawer v-model="detailVisible" title="入职审批详情" size="500px">
    <el-descriptions :column="1" border>
      <el-descriptions-item label="审批编号">{{ detail.id }}</el-descriptions-item>
      <el-descriptions-item label="候选人">
        <el-link
          type="primary"
          :underline="false"
          @click="goResumeDetail(detail.resumeId)"
        >{{ detail.name || detail.resumeName }}</el-link>
      </el-descriptions-item>
      <el-descriptions-item label="入职部门">{{ detail.deptName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="入职岗位">{{ detail.postName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="入职日期">{{ detail.entryDate || '-' }}</el-descriptions-item>
      <el-descriptions-item label="薪资(元/月)">
        {{ detail.salary ? detail.salary.toLocaleString() : '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="状态">
        <el-tag v-if="detail.status === 0" type="info">待审批</el-tag>
        <el-tag v-else-if="detail.status === 1" type="warning">审批中</el-tag>
        <el-tag v-else-if="detail.status === 2" type="success">已通过</el-tag>
        <el-tag v-else-if="detail.status === 3" type="danger">已驳回</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="关联员工">
        <el-link
          v-if="detail.employeeId"
          type="success"
          :underline="false"
          @click="goEmployee(detail.employeeId)"
        >员工ID: {{ detail.employeeId }}</el-link>
        <span v-else>-</span>
      </el-descriptions-item>
      <el-descriptions-item label="备注">{{ detail.remark || '-' }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ formatDate(detail.createTime) }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <div v-if="detail.status === 0 || detail.status === 1">
        <el-button
          type="success"
          v-hasPermi="['hr:onboarding:approve']"
          @click="handleApprove(detail)"
        >审批通过</el-button>
        <el-button
          type="danger"
          v-hasPermi="['hr:onboarding:approve']"
          @click="handleReject(detail)"
        >审批驳回</el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 驳回原因弹窗 -->
  <el-dialog v-model="rejectVisible" title="审批驳回" width="500px">
    <el-form label-width="80px">
      <el-form-item label="驳回原因">
        <el-input
          v-model="rejectReason"
          type="textarea"
          :rows="3"
          placeholder="请输入驳回原因（选填）"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectVisible = false">取消</el-button>
      <el-button type="danger" :loading="actionLoading" @click="confirmReject">确认驳回</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { OnboardingApi, OnboardingVO } from '@/api/hr/onboarding'

defineOptions({ name: 'HrOnboarding' })

const message = useMessage()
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
    await message.confirm(`确认通过候选人「${row.name || row.resumeName}」的入职审批？通过后将自动创建员工档案。`)
    actionLoading.value = true
    await OnboardingApi.approve(row.id!)
    message.success('审批通过成功')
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
    message.success('已驳回')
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
