<template>
  <ContentWrap>
    <!-- 数据范围：切换时清空搜索条件，避免保留上一个 tab 的筛选 -->
    <el-form class="-mb-15px" :inline="true" label-width="80px">
      <el-form-item label="数据范围">
        <el-radio-group v-model="dataScope" @change="onDataScopeChange">
          <el-radio-button label="my">我的补卡</el-radio-button>
          <el-radio-button label="all">全部补卡</el-radio-button>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="员工" prop="userId" v-if="dataScope === 'all'">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入员工 ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-160px"
        />
      </el-form-item>
      <el-form-item label="审批状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_CORRECTION_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="补卡类型" prop="type">
        <el-select
          v-model="queryParams.type"
          placeholder="请选择类型"
          clearable
          class="!w-160px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ATTENDANCE_CHECK_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime" v-if="dataScope === 'all'">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="申请人" align="center" prop="userName" width="120" />
      <el-table-column label="考勤日期" align="center" prop="attendanceDate" width="120">
        <template #default="scope">
          {{ formatAttendanceDate(scope.row.attendanceDate) }}
        </template>
      </el-table-column>
      <el-table-column label="补卡类型" align="center" prop="type" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CHECK_TYPE" :value="scope.row.type" />
        </template>
      </el-table-column>
      <el-table-column label="补卡时间" align="center" prop="correctionTime" width="180">
        <template #default="scope">
          {{ formatCorrectionTime(scope.row.correctionTime) }}
        </template>
      </el-table-column>
      <el-table-column label="补卡原因" align="center" prop="reason" min-width="200" />
      <el-table-column label="审批状态" align="center" prop="status" width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ATTENDANCE_CORRECTION_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="申请时间" align="center" prop="createTime" width="180">
        <template #default="scope">
          {{ scope.row.createTime ? formatDate(scope.row.createTime) : '' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="120">
        <template #default="scope">
          <el-tooltip v-if="!scope.row.processInstanceId" content="审批通过后可见" placement="top">
            <el-button link type="primary" disabled>查看流程</el-button>
          </el-tooltip>
          <el-button
            v-else
            link
            type="primary"
            @click="openProcessInstance(scope.row.processInstanceId)"
          >
            查看流程
          </el-button>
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
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { AttendanceCorrectionApi, AttendanceCorrectionVO } from '@/api/attendance/correction'

defineOptions({ name: 'AttendanceCorrection' })

const { push } = useRouter()

const loading = ref(true)
const list = ref<AttendanceCorrectionVO[]>([])
const total = ref(0)
/** 数据范围：my=我的补卡（与 App 同接口），all=全部补卡（管理端 page，需后端支持） */
const dataScope = ref<'my' | 'all'>('my')
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  status: undefined,
  type: undefined,
  createTime: [] as string[]
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {
      pageNo: queryParams.pageNo,
      pageSize: queryParams.pageSize
    }
    if (queryParams.status != null && queryParams.status !== '') params.status = queryParams.status
    if (queryParams.type != null && queryParams.type !== '') params.type = queryParams.type
    if (dataScope.value === 'all') {
      if (queryParams.userId != null && queryParams.userId !== '') params.userId = queryParams.userId
      if (Array.isArray(queryParams.createTime) && queryParams.createTime.length === 2) {
        params.createTime = queryParams.createTime
      }
    }
    const res =
      dataScope.value === 'my'
        ? await AttendanceCorrectionApi.getMyCorrectionPage(params)
        : await AttendanceCorrectionApi.getCorrectionPage(params)
    // 后端返回 { code: 0, data: { list, total } }，axios 返回 res.data 后为 { list, total }；若未解包则 res = { code, data: { list, total } }
    const page = res?.data != null && typeof res.data === 'object' ? res.data : res
    const rawList = page?.list ?? page?.records ?? page?.rows ?? page?.result
    list.value = Array.isArray(rawList) ? rawList : []
    total.value = Number(page?.total) || 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 切换「我的补卡 / 全部补卡」时清空搜索栏已选条件并重新查询 */
const onDataScopeChange = () => {
  queryParams.userId = undefined
  queryParams.status = undefined
  queryParams.type = undefined
  queryParams.createTime = []
  queryParams.pageNo = 1
  queryFormRef.value?.resetFields()
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 考勤日期：后端可能为字符串 "2026-02-08" 或数组 [2026, 2, 8] */
function formatAttendanceDate(val: string | number[] | null | undefined): string {
  if (val == null) return ''
  if (Array.isArray(val) && val.length >= 3) {
    const [y, m, d] = val
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }
  if (typeof val === 'string') return val.substring(0, 10)
  return ''
}

/** 补卡时间：后端可能为时间戳(ms)、0 或日期字符串 */
function formatCorrectionTime(val: number | string | null | undefined): string {
  if (val == null || val === 0) return '—'
  return formatDate(val as any, 'HH:mm:ss') || '—'
}

/** 查看流程实例 */
const openProcessInstance = (processInstanceId: string) => {
  push({ name: 'BpmProcessInstanceDetail', query: { id: processInstanceId } })
}

onMounted(() => {
  getList()
})
</script>
