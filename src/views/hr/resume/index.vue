<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.resume.name')" prop="name">
        <el-input
v-model="queryParams.name" :placeholder="t('hr.resume.namePlaceholder')" clearable class="!w-180px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.resume.phone')" prop="phone">
        <el-input
v-model="queryParams.phone" :placeholder="t('hr.resume.phonePlaceholder')" clearable class="!w-180px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.resume.source')" prop="source">
        <el-select v-model="queryParams.source" :placeholder="t('hr.resume.sourceAll')" clearable class="!w-140px">
          <el-option
v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_RESUME_SOURCE)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.resume.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.resume.statusAll')" clearable class="!w-140px">
          <el-option
v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_RESUME_STATUS)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.resume.highestEducation')" prop="highestEducation">
        <el-select v-model="queryParams.highestEducation" :placeholder="t('hr.resume.educationAll')" clearable class="!w-140px">
          <el-option
v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_EDUCATION)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['hr:resume:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
        <el-button
type="success" plain @click="handleExport" :loading="exportLoading"
          v-hasPermi="['hr:resume:export']">
          <Icon icon="ep:download" class="mr-5px" />{{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <!-- 批量操作栏 -->
    <el-row v-if="selectionIds.length > 0" class="mb-10px" justify="start" align="middle">
      <el-tag type="info" class="mr-10px">{{ t('hr.resume.selected') }} {{ selectionIds.length }} {{ t('hr.resume.items') }}</el-tag>
      <el-button size="small" @click="handleBatchTag" v-hasPermi="['hr:resume:update']">{{ t('hr.resume.batchTag') }}</el-button>
      <el-button size="small" @click="handleBatchMovePool" v-hasPermi="['hr:resume:update']">{{ t('hr.resume.batchMovePool') }}</el-button>
    </el-row>
    <el-table
v-loading="loading" :data="list" :stripe="true" class="w-full"
      @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="50" />
      <el-table-column label="ID" align="center" prop="id" min-width="70" />
      <el-table-column :label="t('hr.resume.name')" align="center" prop="name" min-width="100">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click="goDetail(row.id)">{{ row.name }}</el-link>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.phone')" align="center" prop="phone" min-width="120" />
      <el-table-column :label="t('hr.resume.highestEducation')" align="center" prop="highestEducation" min-width="110">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_EDUCATION" :value="row.highestEducation" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.workYears')" align="center" prop="workYears" min-width="110">
        <template #default="{ row }">{{ row.workYears != null ? row.workYears + '年' : '-' }}</template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.currentCompanyPosition')" align="center" min-width="180" show-overflow-tooltip>
        <template #default="{ row }">
          {{ [row.currentCompany, row.currentPosition].filter(Boolean).join(' / ') || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.jobStatus')" align="center" prop="jobStatus" min-width="100">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_JOB_STATUS" :value="row.jobStatus" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.source')" align="center" prop="source" min-width="100">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_RESUME_SOURCE" :value="row.source" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.status')" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_RESUME_STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resume.owner')" align="center" prop="ownerUserName" min-width="90" />
      <el-table-column :label="t('hr.resume.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('common.operate')" align="center" width="200" fixed="right">
        <template #default="{ row }">
          <el-button
link type="primary" @click="openForm('update', row.id)"
            v-hasPermi="['hr:resume:update']">{{ t('action.edit') }}</el-button>
          <el-button
link type="primary" @click="handleUpdateStatus(row)"
            v-hasPermi="['hr:resume:update-status']">{{ t('hr.resume.advance') }}</el-button>
          <el-button
link type="danger" @click="handleDelete(row.id)"
            v-hasPermi="['hr:resume:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
:total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
  </ContentWrap>
  <!-- 简历新增/编辑弹窗 -->
  <ResumeForm ref="formRef" @success="getList" />
  <!-- 状态推进弹窗 -->
  <StatusChangeDialog ref="statusDialogRef" @success="getList" />
  <!-- 批量打标签弹窗 -->
  <BatchTagDialog ref="batchTagRef" @success="getList" />
  <!-- 批量转人才库弹窗 -->
  <BatchPoolDialog ref="batchPoolRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'
import { useLocalizedDict } from '@/hooks/web/useLocalizedDict'
import { ResumeApi, ResumeVO } from '@/api/hr/resume'
import ResumeForm from './ResumeForm.vue'
import StatusChangeDialog from './components/StatusChangeDialog.vue'
import BatchTagDialog from './components/BatchTagDialog.vue'
import BatchPoolDialog from './components/BatchPoolDialog.vue'

defineOptions({ name: 'HrResume' })

const message = useMessage()
const { t } = useI18n()
const { getLocalizedDictOptions } = useLocalizedDict()
const { push } = useRouter()
const loading = ref(true)
const total = ref(0)
const list = ref<ResumeVO[]>([])
const exportLoading = ref(false)
const selectionIds = ref<number[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  phone: undefined as string | undefined,
  source: undefined as number | undefined,
  status: undefined as number | undefined,
  highestEducation: undefined as number | undefined
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ResumeApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置 */
const resetQuery = () => {
  queryParams.name = undefined
  queryParams.phone = undefined
  queryParams.source = undefined
  queryParams.status = undefined
  queryParams.highestEducation = undefined
  handleQuery()
}

/** 新增/编辑 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 跳转详情页 */
const goDetail = (id: number) => {
  push({ name: 'HrResumeDetail', params: { id } })
}

/** 删除 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ResumeApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 导出 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    await ResumeApi.exportExcel(queryParams)
  } catch {} finally {
    exportLoading.value = false
  }
}

/** 多选 */
const handleSelectionChange = (rows: ResumeVO[]) => {
  selectionIds.value = rows.map((r) => r.id)
}

/** 状态推进 */
const statusDialogRef = ref()
const handleUpdateStatus = (row: ResumeVO) => {
  statusDialogRef.value.open(row)
}

/** 批量打标签 */
const batchTagRef = ref()
const handleBatchTag = () => {
  batchTagRef.value.open(selectionIds.value)
}

/** 批量转人才库 */
const batchPoolRef = ref()
const handleBatchMovePool = () => {
  batchPoolRef.value.open(selectionIds.value)
}

onMounted(() => getList())
</script>
