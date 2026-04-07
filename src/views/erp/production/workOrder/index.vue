<!-- ERP 生产工单 -->
<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="90px">
      <el-form-item :label="t('erp.production.workOrder.workOrderNo')" prop="workOrderNo">
        <el-input
          v-model="queryParams.workOrderNo"
          :placeholder="t('erp.production.workOrder.workOrderNoPlaceholder')"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('erp.production.workOrder.product')" prop="productId">
        <GenericRemoteIdSelect
          v-model="queryParams.productId"
          class="!w-220px"
          :placeholder="t('erp.production.workOrder.productPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-form-item :label="t('erp.production.workOrder.status')" prop="status">
        <el-select v-model="queryParams.status" clearable :placeholder="t('common.selectText')" class="!w-240px">
          <el-option
            v-for="opt in workOrderStatusOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />
          {{ t('common.search') }}
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />
          {{ t('common.reset') }}
        </el-button>
        <el-button type="primary" plain @click="openForm()" v-hasPermi="['erp:work-order:create']">
          <Icon icon="ep:plus" class="mr-5px" />
          {{ t('action.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:work-order:export']"
        >
          <Icon icon="ep:download" class="mr-5px" />
          {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.production.workOrder.workOrderNoCol')" align="center" prop="workOrderNo" min-width="150" />
      <el-table-column :label="t('erp.production.workOrder.productNameCol')" align="center" prop="productName" min-width="160" />
      <el-table-column
        :label="t('erp.production.workOrder.planQuantity')"
        align="center"
        prop="planQuantity"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        :label="t('erp.production.workOrder.completedQuantity')"
        align="center"
        prop="completedQuantity"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column :label="t('erp.production.workOrder.status')" align="center" prop="status" width="110">
        <template #default="scope">
          {{ workOrderStatusLabel(scope.row.status) }}
        </template>
      </el-table-column>
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" min-width="220" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['erp:work-order:query']"
          >
            {{ t('action.detail') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 0"
            link
            type="success"
            @click="handleStatus(scope.row.id, 1)"
            v-hasPermi="['erp:work-order:update']"
          >
            {{ t('erp.production.workOrder.actionStart') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            link
            type="warning"
            @click="handleStatus(scope.row.id, 2)"
            v-hasPermi="['erp:work-order:update']"
          >
            {{ t('erp.production.workOrder.actionComplete') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 0 || scope.row.status === 1"
            link
            type="danger"
            @click="handleStatus(scope.row.id, 3)"
            v-hasPermi="['erp:work-order:update']"
          >
            {{ t('erp.production.workOrder.actionCancel') }}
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

  <WorkOrderForm ref="formRef" @success="getList" />

  <Dialog :title="t('erp.production.workOrder.detailTitle')" v-model="detailVisible" width="800px">
    <el-descriptions v-loading="detailLoading" :column="2" border v-if="detail">
      <el-descriptions-item :label="t('erp.production.workOrder.workOrderNoCol')">{{
        detail.workOrderNo
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.productNameCol')">{{
        detail.productName
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.bomNo')">{{ detail.bomNo }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.status')">{{
        workOrderStatusLabel(detail.status)
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.planQuantity')">{{
        detail.planQuantity
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.completedQuantity')">{{
        detail.completedQuantity
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.warehouse')">{{
        detail.warehouseName
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.planStartDate')">{{
        detail.planStartDate
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.workOrder.planEndDate')">{{
        detail.planEndDate
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('common.remark')" :span="2">{{ detail.remark }}</el-descriptions-item>
    </el-descriptions>
    <el-table v-if="detail?.items?.length" :data="detail.items" class="mt-15px" border size="small" table-layout="auto">
      <el-table-column :label="t('erp.production.workOrder.material')" prop="materialName" min-width="160" />
      <el-table-column
        :label="t('erp.production.workOrder.requiredQty')"
        prop="requiredQuantity"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        :label="t('erp.production.workOrder.pickedQty')"
        prop="pickedQuantity"
        :formatter="erpCountTableColumnFormatter"
      />
    </el-table>
  </Dialog>
</template>

<script setup lang="ts">
import { ErpWorkOrderApi, ErpWorkOrderVO } from '@/api/erp/production/workOrder'
import { ProductApi } from '@/api/erp/product/product'
import WorkOrderForm from './WorkOrderForm.vue'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { erpCountTableColumnFormatter } from '@/utils'

defineOptions({ name: 'ErpProductionWorkOrder' })

const message = useMessage()
const { t } = useI18n()

const workOrderStatusOptions = computed(() => [
  { value: 0, label: t('erp.production.workOrder.statusDraft') },
  { value: 1, label: t('erp.production.workOrder.statusProgress') },
  { value: 2, label: t('erp.production.workOrder.statusDone') },
  { value: 3, label: t('erp.production.workOrder.statusCancelled') }
])

const workOrderStatusLabel = (status?: number) => {
  const m: Record<number, string> = {
    0: t('erp.production.workOrder.statusDraft'),
    1: t('erp.production.workOrder.statusProgress'),
    2: t('erp.production.workOrder.statusDone'),
    3: t('erp.production.workOrder.statusCancelled')
  }
  return status == null ? '' : m[status] ?? String(status)
}

const loading = ref(true)
const list = ref<ErpWorkOrderVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  workOrderNo: undefined as string | undefined,
  productId: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)

const getList = async () => {
  loading.value = true
  try {
    const data = await ErpWorkOrderApi.getWorkOrderPage(queryParams)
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
  queryFormRef.value?.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = () => {
  formRef.value.open()
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await ErpWorkOrderApi.exportWorkOrder(queryParams)
    download.excel(data, t('erp.production.workOrder.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const handleStatus = async (id: number, status: number) => {
  const key =
    status === 1
      ? 'erp.production.workOrder.confirmStart'
      : status === 2
        ? 'erp.production.workOrder.confirmComplete'
        : 'erp.production.workOrder.confirmCancel'
  try {
    await message.confirm(t(key))
    await ErpWorkOrderApi.updateWorkOrderStatus(id, status)
    message.success(t('common.updateSuccess'))
    await getList()
  } catch {}
}

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<ErpWorkOrderVO | null>(null)

const openDetail = async (id: number) => {
  detailVisible.value = true
  detail.value = null
  detailLoading.value = true
  try {
    detail.value = await ErpWorkOrderApi.getWorkOrder(id)
  } finally {
    detailLoading.value = false
  }
}

onMounted(() => {
  getList()
})
</script>
