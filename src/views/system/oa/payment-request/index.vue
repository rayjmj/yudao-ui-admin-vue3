<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in statusOptions" :key="String(opt.value)" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('systemOa.common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('systemOa.common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['bpm:oa-payment-request:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('systemOa.common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="70" />
      <el-table-column :label="t('systemOa.payment.requestNo')" align="center" prop="requestNo" min-width="140" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.payment.paymentType')" align="center" prop="paymentType" width="100">
        <template #default="{ row }">
          {{ paymentTypeText(row.paymentType) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.payment.payeeName')" align="center" prop="payeeName" min-width="120" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.payment.amount')" align="center" prop="amount" width="120" />
      <el-table-column :label="t('systemOa.payment.expectedDate')" align="center" prop="expectedDate" width="120" />
      <el-table-column :label="t('systemOa.payment.description')" align="center" prop="description" show-overflow-tooltip min-width="140" />
      <el-table-column :label="t('systemOa.common.status')" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="170" />
      <el-table-column :label="t('systemOa.common.action')" align="center" width="200" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="warning"
            @click="handleSubmit(scope.row.id)"
            v-if="canSubmit(scope.row.status)"
            v-hasPermi="['bpm:oa-payment-request:create']"
            >{{ t('systemOa.common.submitApproval') }}</el-button
          >
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-if="canEdit(scope.row.status)"
            v-hasPermi="['bpm:oa-payment-request:update']"
            >{{ t('systemOa.common.edit') }}</el-button
          >
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-if="canDelete(scope.row.status)"
            v-hasPermi="['bpm:oa-payment-request:delete']"
            >{{ t('systemOa.common.delete') }}</el-button
          >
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
const queryParams = reactive<{ pageNo: number; pageSize: number; status?: number }>({
  pageNo: 1,
  pageSize: 10,
  status: undefined
})

const STATUS_DRAFT = -1
const STATUS_RUNNING = 1
const STATUS_APPROVE = 2
const STATUS_REJECT = 3
const STATUS_CANCEL = 4

const paymentTypeKeys = ['', 'goods', 'fee', 'project', 'other'] as const
const paymentTypeText = (type: number) => {
  const key = paymentTypeKeys[type]
  return key ? t(`systemOa.payment.types.${key}`) : ''
}

const statusOptions = computed(() => [
  { value: STATUS_DRAFT, label: t('systemOa.status.draft') },
  { value: STATUS_RUNNING, label: t('systemOa.status.running') },
  { value: STATUS_APPROVE, label: t('systemOa.status.approve') },
  { value: STATUS_REJECT, label: t('systemOa.status.reject') },
  { value: STATUS_CANCEL, label: t('systemOa.status.cancel') }
])

const statusText = (s: number | undefined) => {
  if (s === STATUS_DRAFT) return t('systemOa.status.draft')
  if (s === STATUS_RUNNING) return t('systemOa.status.running')
  if (s === STATUS_APPROVE) return t('systemOa.status.approve')
  if (s === STATUS_REJECT) return t('systemOa.status.reject')
  if (s === STATUS_CANCEL) return t('systemOa.status.cancel')
  if (s === 0) return t('systemOa.status.wait')
  if (s === 7) return t('systemOa.status.approving')
  return String(s ?? '')
}

const statusTagType = (s: number | undefined) => {
  if (s === STATUS_DRAFT) return 'info'
  if (s === STATUS_RUNNING) return 'warning'
  if (s === STATUS_APPROVE) return 'success'
  if (s === STATUS_REJECT) return 'danger'
  return ''
}

const canEdit = (s: number | undefined) => s === STATUS_DRAFT || s === STATUS_REJECT
const canSubmit = (s: number | undefined) => canEdit(s)
const canDelete = (s: number | undefined) => s === STATUS_DRAFT

const getList = async () => {
  loading.value = true
  try {
    const data = await PaymentRequestApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {
    /* empty */
  } finally {
    loading.value = false
  }
}
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}
const resetQuery = () => {
  queryParams.status = undefined
  handleQuery()
}
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await PaymentRequestApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {
    /* empty */
  }
}
const handleSubmit = async (id: number) => {
  try {
    await message.confirm(t('systemOa.common.confirmSubmitApproval'))
    await PaymentRequestApi.submit(id)
    message.success(t('systemOa.common.submitSuccess'))
    await getList()
  } catch {
    /* empty */
  }
}
onMounted(() => getList())
</script>
