<!-- 电子签等业务单据分页选择：CRM 合同 / ERP 销售订单 / 销售出库 -->
<template>
  <Dialog v-model="visible" :title="title" width="920px" @open="onOpen">
    <el-form :inline="true" class="-mb-15px" @submit.prevent>
      <template v-if="bizType === 'contract'">
        <el-form-item :label="t('pageLabels.pb8fbf277a7')">
          <el-input v-model="searchName" clearable :placeholder="t('pageLabels.p8d7f1e739e')" class="!w-200px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item :label="t('pageLabels.p17b341733b')">
          <el-input v-model="searchNo" clearable :placeholder="t('pageLabels.p8d7f1e739e')" class="!w-200px" @keyup.enter="handleQuery" />
        </el-form-item>
      </template>
      <el-form-item v-else :label="t('pageLabels.pab266ca759')">
        <el-input v-model="searchNo" clearable :placeholder="t('pageLabels.p9b8becdcb1')" class="!w-240px" @keyup.enter="handleQuery" />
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
      <template v-if="bizType === 'contract'">
        <el-table-column prop="name" :label="t('pageLabels.pb8fbf277a7')" min-width="160" show-overflow-tooltip />
        <el-table-column prop="no" :label="t('pageLabels.p17b341733b')" min-width="130" />
        <el-table-column prop="totalPrice" :label="t('pageLabels.p75e856a13c')" width="110" align="right">
          <template #default="{ row }">
            {{ row.totalPrice != null ? Number(row.totalPrice).toFixed(2) : '-' }}
          </template>
        </el-table-column>
      </template>
      <template v-else-if="bizType === 'order'">
        <el-table-column prop="no" :label="t('pageLabels.pe226430eea')" min-width="160" />
        <el-table-column prop="customerId" :label="t('pageLabels.p86df7fa3d8')" width="100" align="center" />
        <el-table-column prop="totalPrice" :label="t('pageLabels.p34943c40c9')" width="110" align="right">
          <template #default="{ row }">
            {{ row.totalPrice != null ? Number(row.totalPrice).toFixed(2) : '-' }}
          </template>
        </el-table-column>
      </template>
      <template v-else-if="bizType === 'receipt'">
        <el-table-column prop="no" :label="t('pageLabels.p76097d2756')" min-width="160" />
        <el-table-column prop="customerId" :label="t('pageLabels.p86df7fa3d8')" width="100" align="center" />
        <el-table-column prop="totalPrice" :label="t('pageLabels.p34943c40c9')" width="110" align="right">
          <template #default="{ row }">
            {{ row.totalPrice != null ? Number(row.totalPrice).toFixed(2) : '-' }}
          </template>
        </el-table-column>
      </template>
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
import { getContractPage } from '@/api/crm/contract'
import { SaleOrderApi } from '@/api/erp/sale/order'
import { SaleOutApi } from '@/api/erp/sale/out'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'BizDocumentPickerDialog' })

const props = defineProps<{
  modelValue: boolean
  bizType: 'contract' | 'order' | 'receipt' | ''
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (
    e: 'confirm',
    payload: { id: number; label: string; raw: any }
  ): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const title = computed(() => {
  if (props.bizType === 'contract') return '选择 CRM 合同'
  if (props.bizType === 'order') return '选择销售订单'
  if (props.bizType === 'receipt') return '选择销售出库单'
  return '选择业务单据'
})

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const searchNo = ref('')
const searchName = ref('')
const currentRow = ref<any>(null)
const queryParams = reactive({ pageNo: 1, pageSize: 10 })

const getList = async () => {
  if (!props.bizType) return
  loading.value = true
  try {
    if (props.bizType === 'contract') {
      const data = await getContractPage({
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
        no: searchNo.value || undefined,
        name: searchName.value || undefined
      })
      list.value = data.list || []
      total.value = data.total || 0
    } else if (props.bizType === 'order') {
      const data = await SaleOrderApi.getSaleOrderPage({
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
        no: searchNo.value || undefined
      })
      list.value = data.list || []
      total.value = data.total || 0
    } else if (props.bizType === 'receipt') {
      const data = await SaleOutApi.getSaleOutPage({
        pageNo: queryParams.pageNo,
        pageSize: queryParams.pageSize,
        no: searchNo.value || undefined
      })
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
  searchName.value = ''
  currentRow.value = null
  queryParams.pageNo = 1
  getList()
}

function formatLabel(row: any): string {
  if (props.bizType === 'contract') {
    return `${row.name}（${row.no}）`
  }
  return `${row.no}（¥${row.totalPrice != null ? Number(row.totalPrice).toFixed(2) : '-'}）`
}

const confirmRow = (row?: any) => {
  const r = row || currentRow.value
  if (!r) return
  emit('confirm', { id: r.id, label: formatLabel(r), raw: r })
  visible.value = false
}
</script>
