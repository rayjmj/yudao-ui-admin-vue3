<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.invoice.invoiceNo')" prop="invoiceNo">
        <el-input v-model="queryParams.invoiceNo" :placeholder="t('erp.invoice.invoiceNoPlaceholder')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('erp.invoice.invoiceType')" prop="invoiceType">
        <el-select v-model="queryParams.invoiceType" :placeholder="t('common.selectText')" clearable class="!w-200px">
          <el-option :label="t('erp.invoice.typeSales')" :value="1" />
          <el-option :label="t('erp.invoice.typePurchase')" :value="2" />
          <el-option :label="t('erp.invoice.typeExpense')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('erp.invoice.statusPending')" :value="10" />
          <el-option :label="t('erp.invoice.statusVerified')" :value="20" />
          <el-option :label="t('erp.invoice.statusVoided')" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.invoice.invoiceDate')" prop="invoiceDate">
        <el-date-picker
          v-model="queryParams.invoiceDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          :start-placeholder="t('erp.invoice.startDate')"
          :end-placeholder="t('erp.invoice.endDate')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:invoice:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.invoice.invoiceNo')" align="center" prop="invoiceNo" min-width="160" />
      <el-table-column :label="t('erp.invoice.invoiceType')" align="center" prop="invoiceType" min-width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.invoiceType === 1">{{ t('erp.invoice.typeSales') }}</el-tag>
          <el-tag v-else-if="scope.row.invoiceType === 2" type="warning">{{ t('erp.invoice.typePurchase') }}</el-tag>
          <el-tag v-else-if="scope.row.invoiceType === 3" type="info">{{ t('erp.invoice.typeExpense') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.invoice.invoiceNumber')" align="center" prop="invoiceNumber" min-width="120" />
      <el-table-column :label="t('erp.invoice.invoiceDate')" align="center" prop="invoiceDate" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('erp.invoice.buyerName')" align="center" prop="buyerName" min-width="140" />
      <el-table-column :label="t('erp.invoice.sellerName')" align="center" prop="sellerName" min-width="140" />
      <el-table-column :label="t('erp.invoice.totalAmount')" align="right" prop="totalAmount" min-width="120">
        <template #default="scope">{{ scope.row.totalAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('erp.invoice.taxAmount')" align="right" prop="taxAmount" min-width="100">
        <template #default="scope">{{ scope.row.taxAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">{{ t('erp.invoice.statusPending') }}</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">{{ t('erp.invoice.statusVerified') }}</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="danger">{{ t('erp.invoice.statusVoided') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="220">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:invoice:query']">{{ t('erp.invoice.detail') }}</el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:invoice:update']"
            v-if="scope.row.status === 10"
          >{{ t('action.edit') }}</el-button>
          <el-button
            link
            type="success"
            @click="handleVerify(scope.row.id)"
            v-hasPermi="['erp:invoice:verify']"
            v-if="scope.row.status === 10"
          >{{ t('erp.invoice.verify') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleVoid(scope.row.id)"
            v-hasPermi="['erp:invoice:void']"
            v-if="scope.row.status !== 30"
          >{{ t('erp.invoice.void') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:invoice:delete']"
            v-if="scope.row.status === 10"
          >{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <InvoiceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { InvoiceApi, InvoiceVO } from '@/api/erp/finance/invoice'
import InvoiceForm from './InvoiceForm.vue'

defineOptions({ name: 'ErpInvoice' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<InvoiceVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  invoiceNo: undefined, invoiceType: undefined, status: undefined, invoiceDate: [] as any
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await InvoiceApi.getInvoicePage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await InvoiceApi.deleteInvoice(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleVerify = async (id: number) => {
  try { await message.confirm(t('erp.invoice.confirmVerify')); await InvoiceApi.verifyInvoice(id); message.success(t('erp.invoice.verifySuccess')); await getList() } catch {}
}

const handleVoid = async (id: number) => {
  try { await message.confirm(t('erp.invoice.confirmVoid')); await InvoiceApi.voidInvoice(id); message.success(t('erp.invoice.voidSuccess')); await getList() } catch {}
}

onMounted(() => getList())
</script>
