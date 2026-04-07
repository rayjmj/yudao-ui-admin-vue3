<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="68px">
      <el-form-item :label="t('hr.transfer.transferType')" prop="transferType">
        <el-select v-model="queryParams.transferType" class="!w-240px" clearable :placeholder="t('common.selectText')">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_TRANSFER_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" class="!w-240px" clearable :placeholder="t('common.selectText')">
          <el-option :label="t('hr.transfer.statusDraft')" :value="0" />
          <el-option :label="t('hr.transfer.statusApproving')" :value="1" />
          <el-option :label="t('hr.transfer.statusEffective')" :value="2" />
          <el-option :label="t('hr.transfer.statusRejected')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" /> {{ t('common.reset') }}</el-button>
        <el-button v-hasPermi="['system:hr-employee-transfer:create']" plain type="primary" @click="handleCreate()">
          <Icon class="mr-5px" icon="ep:plus" /> {{ t('hr.transfer.createBtn') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" table-layout="auto">
      <el-table-column align="center" :label="t('hr.transfer.id')" prop="id" min-width="90" />
      <el-table-column align="center" :label="t('hr.transfer.employeeId')" prop="employeeId" min-width="120" />
      <el-table-column align="center" :label="t('hr.transfer.transferType')" prop="transferType" min-width="130">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_TRANSFER_TYPE" :value="row.transferType" />
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('hr.transfer.effectiveDate')" prop="effectiveDate" min-width="130" />
      <el-table-column align="center" :label="t('hr.transfer.oldDeptId')" prop="oldDeptId" min-width="120" />
      <el-table-column align="center" :label="t('hr.transfer.newDeptId')" prop="newDeptId" min-width="120" />
      <el-table-column align="center" :label="t('hr.transfer.oldJobLevel')" prop="oldJobLevel" min-width="110" />
      <el-table-column align="center" :label="t('hr.transfer.newJobLevel')" prop="newJobLevel" min-width="110" />
      <el-table-column align="center" :label="t('hr.transfer.reason')" prop="reason" min-width="160" show-overflow-tooltip />
      <el-table-column align="center" :label="t('common.status')" prop="status" min-width="120">
        <template #default="{ row }">
          <el-tag :type="statusTagType[row.status]">{{ statusMap[row.status] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('common.operate')" min-width="300">
        <template #default="{ row }">
          <el-button v-hasPermi="['system:hr-employee-transfer:query']" link type="primary" @click="handleDetail(row)">{{ t('common.detail') }}</el-button>
          <el-button v-if="row.status === 0 || row.status === 3" link type="warning" @click="handleSubmit(row.id)">{{ t('hr.transfer.submitForApproval') }}</el-button>
          <el-button v-if="row.status === 0 || row.status === 3" v-hasPermi="['system:hr-employee-transfer:update']" link type="primary" @click="handleUpdate(row)">{{ t('common.edit') }}</el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['system:hr-employee-transfer:update']" link type="success" @click="handleEffect(row)">{{ t('hr.transfer.effect') }}</el-button>
          <el-button v-if="row.status === 0" v-hasPermi="['system:hr-employee-transfer:delete']" link type="danger" @click="handleDelete(row)">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>

  <TransferForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { EmployeeTransferApi } from '@/api/system/hr/employeeTransfer'
import TransferForm from './TransferForm.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'HrEmployeeTransfer' })

const message = useMessage()
const loading = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  transferType: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const formRef = ref()

const statusMap = computed<Record<number, string>>(() => ({
  0: t('hr.transfer.statusDraft'),
  1: t('hr.transfer.statusApproving'),
  2: t('hr.transfer.statusEffective'),
  3: t('hr.transfer.statusRejected')
}))
const statusTagType: Record<number, string> = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }

const getList = async () => {
  loading.value = true
  try {
    const data = await EmployeeTransferApi.getTransferPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }
const handleCreate = () => { formRef.value?.open('create') }
const handleUpdate = (row: any) => { formRef.value?.open('update', row.id) }
const handleDetail = (row: any) => { formRef.value?.open('detail', row.id) }

const handleEffect = async (row: any) => {
  try {
    await message.confirm(t('hr.transfer.effectConfirm'))
    await EmployeeTransferApi.effectTransfer(row.id)
    message.success(t('hr.transfer.effectSuccess'))
    await getList()
  } catch {}
}

const handleSubmit = async (id: number) => {
  try {
    await message.confirm(t('hr.transfer.submitForApprovalConfirm'))
    await EmployeeTransferApi.submit(id)
    message.success(t('hr.transfer.submitForApprovalSuccess'))
    await getList()
  } catch {}
}

const handleDelete = async (row: any) => {
  try {
    await message.delConfirm()
    await EmployeeTransferApi.deleteTransfer(row.id)
    message.success(t('hr.transfer.deleteSuccess'))
    await getList()
  } catch {}
}

onMounted(() => { getList() })
</script>
