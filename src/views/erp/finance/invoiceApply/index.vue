<template>
  <ContentWrap>
    <el-form class="-mb-15px erp-invoice-apply-query" :model="queryParams" ref="queryFormRef" :inline="true" label-width="120px">
      <el-form-item :label="t('erp.invoiceApply.applyNo')" prop="applyNo">
        <el-input v-model="queryParams.applyNo" :placeholder="t('erp.invoiceApply.applyNoPlaceholder')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('erp.invoiceApply.applyType')" prop="applyType">
        <el-select v-model="queryParams.applyType" :placeholder="t('common.selectText')" clearable class="!w-200px">
          <el-option :label="t('erp.invoiceApply.typeSalesInvoice')" :value="1" />
          <el-option :label="t('erp.invoiceApply.typeInputCertification')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('erp.invoiceApply.statusPending')" :value="10" />
          <el-option :label="t('erp.invoiceApply.statusApproved')" :value="20" />
          <el-option :label="t('erp.invoiceApply.statusRejected')" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:invoice-apply:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.invoiceApply.applyNo')" align="center" prop="applyNo" min-width="160" />
      <el-table-column :label="t('erp.invoiceApply.applyType')" align="center" prop="applyType" min-width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.applyType === 1">{{ t('erp.invoiceApply.typeSalesInvoice') }}</el-tag>
          <el-tag v-else-if="scope.row.applyType === 2" type="warning">{{ t('erp.invoiceApply.typeInputCertification') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.invoiceApply.invoiceTitle')" align="center" prop="invoiceTitle" min-width="160" />
      <el-table-column :label="t('erp.invoiceApply.taxNo')" align="center" prop="taxNo" min-width="180" />
      <el-table-column :label="t('erp.invoiceApply.applyAmount')" align="right" prop="applyAmount" min-width="120">
        <template #default="scope">{{ scope.row.applyAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('erp.invoiceApply.applyDate')" align="center" prop="applyDate" :formatter="dateFormatter" min-width="120" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">{{ t('erp.invoiceApply.statusPending') }}</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">{{ t('erp.invoiceApply.statusApproved') }}</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="danger">{{ t('erp.invoiceApply.statusRejected') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="280">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:invoice-apply:query']">{{ t('erp.invoiceApply.detail') }}</el-button>
          <el-button
            link
            type="warning"
            @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
          >{{ t('erp.invoiceApply.submit') }}</el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:invoice-apply:update']"
            v-if="scope.row.status === 0 || scope.row.status === 3"
          >{{ t('action.edit') }}</el-button>
          <el-button
            link
            type="success"
            @click="handleAudit(scope.row.id, true)"
            v-hasPermi="['erp:invoice-apply:audit']"
            v-if="scope.row.status === 10"
          >{{ t('erp.invoiceApply.approve') }}</el-button>
          <el-button
            link
            type="warning"
            @click="handleAudit(scope.row.id, false)"
            v-hasPermi="['erp:invoice-apply:audit']"
            v-if="scope.row.status === 10"
          >{{ t('erp.invoiceApply.reject') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:invoice-apply:delete']"
            v-if="scope.row.status === 0"
          >{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <InvoiceApplyForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { InvoiceApplyApi, InvoiceApplyVO } from '@/api/erp/finance/invoiceApply'
import InvoiceApplyForm from './InvoiceApplyForm.vue'

defineOptions({ name: 'ErpInvoiceApply' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<InvoiceApplyVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  applyNo: undefined, applyType: undefined, status: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await InvoiceApplyApi.getApplyPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleSubmit = async (id: number) => {
  try {
    await message.confirm(t('erp.invoiceApply.confirmSubmit'))
    await InvoiceApplyApi.submit(id)
    message.success(t('erp.invoiceApply.submitSuccess'))
    await getList()
  } catch {}
}

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await InvoiceApplyApi.deleteApply(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleAudit = async (id: number, approved: boolean) => {
  try {
    await message.confirm(approved ? t('erp.invoiceApply.confirmApprove') : t('erp.invoiceApply.confirmReject'))
    await InvoiceApplyApi.auditApply(id, approved)
    message.success(approved ? t('erp.invoiceApply.approveSuccess') : t('erp.invoiceApply.rejectSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
