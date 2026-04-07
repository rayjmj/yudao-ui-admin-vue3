<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('systemOa.paymentRequest.paymentType')" prop="paymentType">
        <el-select v-model="queryParams.paymentType" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in paymentTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in workflowStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('systemOa.common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('systemOa.common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-payment-request:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('systemOa.common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('systemOa.paymentRequest.requestNo')" align="center" prop="requestNo" width="140" />
      <el-table-column :label="t('systemOa.paymentRequest.paymentType')" align="center" prop="paymentType" width="100">
        <template #default="{ row }">
          {{ paymentTypeText(row.paymentType) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.paymentRequest.payeeName')" align="center" prop="payeeName" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.paymentRequest.amount')" align="center" prop="amount" width="120" />
      <el-table-column :label="t('systemOa.common.status')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">{{ t('systemOa.common.draft') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('systemOa.common.approving') }}</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">{{ t('systemOa.common.approved') }}</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">{{ t('systemOa.common.rejected') }}</el-tag>
          <el-tag v-else-if="row.status === 4">{{ t('systemOa.common.paid') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('systemOa.common.action')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button
            link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-payment-request:update']">{{ t('systemOa.common.submitApproval') }}</el-button>
          <el-button
            link type="primary" @click="openForm('update', scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-payment-request:update']">{{ t('systemOa.common.edit') }}</el-button>
          <el-button
            link type="danger" @click="handleDelete(scope.row.id)"
            v-if="scope.row.status === 0"
            v-hasPermi="['system:oa-payment-request:delete']">{{ t('systemOa.common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <PaymentRequestForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { PaymentRequestApi, PaymentRequestVO } from '@/api/system/oa/paymentRequest'
import PaymentRequestForm from './PaymentRequestForm.vue'

defineOptions({ name: 'SystemOaPaymentRequest' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<PaymentRequestVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, paymentType: undefined, status: undefined })

const paymentTypeKeys = ['', 'purchase', 'service', 'rent', 'other'] as const
const paymentTypeText = (type: number) => {
  const key = paymentTypeKeys[type]
  return key ? t(`systemOa.paymentRequest.types.${key}`) : ''
}

const paymentTypeOptions = computed(() =>
  paymentTypeKeys.slice(1).map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.paymentRequest.types.${key}`)
  }))
)

const workflowStatusOptions = computed(() => [
  { value: 0, label: t('systemOa.common.draft') },
  { value: 1, label: t('systemOa.common.approving') },
  { value: 2, label: t('systemOa.common.approved') },
  { value: 3, label: t('systemOa.common.rejected') },
  { value: 4, label: t('systemOa.common.paid') }
])

const getList = async () => { loading.value = true; try { const data = await PaymentRequestApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.paymentType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await PaymentRequestApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
const handleSubmit = async (id: number) => { try { await message.confirm(t('systemOa.common.confirmSubmitApproval')); await PaymentRequestApi.submit(id); message.success(t('systemOa.common.submitSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
