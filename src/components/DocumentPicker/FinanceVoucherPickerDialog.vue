<!-- 付款单/收款单分页选择（银行流水对账等场景） -->
<template>
  <Dialog v-model="visible" :title="title" width="880px" @open="onOpen">
    <el-form :inline="true" class="-mb-15px" @submit.prevent>
      <el-form-item :label="t('pageLabels.pab266ca759')">
        <el-input v-model="searchNo" clearable :placeholder="t('pageLabels.p3d78b1b116')" class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">{{ t('pageLabels.pf04090805c') }}</el-button>
      </el-form-item>
    </el-form>
    <el-table
      v-loading="loading"
      :data="list"
      highlight-current-row
      stripe
      class="mt-10px"
      @row-click="(row: any) => (currentRow = row)"
      @row-dblclick="confirmRow"
    >
      <el-table-column type="index" label="#" width="50" />
      <el-table-column prop="no" :label="t('pageLabels.pab266ca759')" min-width="160" show-overflow-tooltip />
      <el-table-column prop="totalPrice" :label="t('pageLabels.p34943c40c9')" width="120" align="right">
        <template #default="{ row }">
          {{ row.totalPrice != null ? Number(row.totalPrice).toFixed(2) : '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p79c63cdc1c')" width="120" align="center">
        <template #default="{ row }">
          {{ voucherType === 'receipt' ? row.customerId : row.supplierId }}
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      :total="total"
      @pagination="getList"
    />
    <template #footer>
      <el-button @click="visible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
      <el-button type="primary" :disabled="!currentRow" @click="confirmRow">{{ t('pageLabels.p31f9d85693') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { FinanceReceiptApi } from '@/api/erp/finance/receipt'
import { FinancePaymentApi } from '@/api/erp/finance/payment'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'FinanceVoucherPickerDialog' })

const props = defineProps<{
  modelValue: boolean
  /** payment=付款单 receipt=收款单 */
  voucherType: 'payment' | 'receipt' | ''
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (
    e: 'confirm',
    row: { id: number; no: string; totalPrice?: number }
  ): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const title = computed(() =>
  props.voucherType === 'payment' ? '选择付款单' : props.voucherType === 'receipt' ? '选择收款单' : '选择凭证'
)

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const searchNo = ref('')
const currentRow = ref<any>(null)
const queryParams = reactive({ pageNo: 1, pageSize: 10 })

const getList = async () => {
  if (!props.voucherType) return
  loading.value = true
  try {
    const base = { pageNo: queryParams.pageNo, pageSize: queryParams.pageSize, no: searchNo.value || undefined }
    if (props.voucherType === 'receipt') {
      const data = await FinanceReceiptApi.getFinanceReceiptPage(base)
      list.value = data.list || []
      total.value = data.total || 0
    } else {
      const data = await FinancePaymentApi.getFinancePaymentPage(base)
      list.value = data.list || []
      total.value = data.total || 0
    }
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const onOpen = () => {
  searchNo.value = ''
  currentRow.value = null
  queryParams.pageNo = 1
  getList()
}

const confirmRow = (row?: any) => {
  const r = row || currentRow.value
  if (!r) return
  emit('confirm', { id: r.id, no: r.no, totalPrice: r.totalPrice })
  visible.value = false
}
</script>
