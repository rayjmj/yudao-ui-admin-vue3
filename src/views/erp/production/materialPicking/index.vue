<!-- ERP 领料出库 -->
<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="90px">
      <el-form-item :label="t('erp.production.materialPicking.pickingNo')" prop="pickingNo">
        <el-input
          v-model="queryParams.pickingNo"
          :placeholder="t('erp.production.materialPicking.pickingNoPlaceholder')"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item :label="t('erp.production.materialPicking.workOrder')" prop="workOrderId">
        <GenericRemoteIdSelect
          v-model="queryParams.workOrderId"
          class="!w-240px"
          :placeholder="t('erp.production.materialPicking.workOrderPlaceholder')"
          :build-params="(kw) => ({ workOrderNo: kw || undefined })"
          :load-page="ErpWorkOrderApi.getWorkOrderPage"
          :load-one="ErpWorkOrderApi.getWorkOrder"
          :label-formatter="(w) => w.workOrderNo"
        />
      </el-form-item>
      <el-form-item :label="t('erp.production.materialPicking.status')" prop="status">
        <el-select v-model="queryParams.status" clearable :placeholder="t('common.selectText')" class="!w-160px">
          <el-option
            v-for="opt in pickingStatusOptions"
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
        <el-button type="primary" plain @click="openForm()" v-hasPermi="['erp:material-picking:create']">
          <Icon icon="ep:plus" class="mr-5px" />
          {{ t('action.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:material-picking:export']"
        >
          <Icon icon="ep:download" class="mr-5px" />
          {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.production.materialPicking.pickingNoCol')" align="center" prop="pickingNo" min-width="150" />
      <el-table-column :label="t('erp.production.materialPicking.workOrderNoCol')" align="center" prop="workOrderNo" min-width="150" />
      <el-table-column :label="t('erp.production.materialPicking.warehouseNameCol')" align="center" prop="warehouseName" min-width="120" />
      <el-table-column :label="t('erp.production.materialPicking.pickDateCol')" align="center" prop="pickDate" width="120" />
      <el-table-column :label="t('erp.production.materialPicking.status')" align="center" prop="status" width="110">
        <template #default="scope">
          {{ pickingStatusLabel(scope.row.status) }}
        </template>
      </el-table-column>
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="170"
      />
      <el-table-column :label="t('common.operate')" align="center" min-width="200" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openDetail(scope.row.id)"
            v-hasPermi="['erp:material-picking:query']"
          >
            {{ t('action.detail') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 0"
            link
            type="success"
            @click="handleStatus(scope.row.id, 10)"
            v-hasPermi="['erp:material-picking:update']"
          >
            {{ t('erp.production.materialPicking.actionApprove') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 10"
            link
            type="warning"
            @click="handleStatus(scope.row.id, 20)"
            v-hasPermi="['erp:material-picking:update']"
          >
            {{ t('erp.production.materialPicking.actionReverse') }}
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

  <MaterialPickingForm ref="formRef" @success="getList" />

  <Dialog :title="t('erp.production.materialPicking.detailTitle')" v-model="detailVisible" width="820px">
    <el-descriptions v-loading="detailLoading" :column="2" border v-if="detail">
      <el-descriptions-item :label="t('erp.production.materialPicking.pickingNoCol')">{{
        detail.pickingNo
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.materialPicking.workOrderNoCol')">{{
        detail.workOrderNo
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.materialPicking.warehouseNameCol')">{{
        detail.warehouseName
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.materialPicking.pickDateCol')">{{
        detail.pickDate
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.production.materialPicking.status')">{{
        pickingStatusLabel(detail.status)
      }}</el-descriptions-item>
      <el-descriptions-item :label="t('common.remark')" :span="2">{{ detail.remark }}</el-descriptions-item>
    </el-descriptions>
    <el-table v-if="detail?.items?.length" :data="detail.items" class="mt-15px" border size="small" table-layout="auto">
      <el-table-column :label="t('erp.production.materialPicking.material')" prop="materialName" min-width="160" />
      <el-table-column
        :label="t('erp.production.materialPicking.requiredQty')"
        prop="requiredQty"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        :label="t('erp.production.materialPicking.pickedQty')"
        prop="pickedQty"
        :formatter="erpCountTableColumnFormatter"
      />
    </el-table>
  </Dialog>
</template>

<script setup lang="ts">
import { ErpMaterialPickingApi, ErpMaterialPickingVO } from '@/api/erp/production/materialPicking'
import { ErpWorkOrderApi } from '@/api/erp/production/workOrder'
import MaterialPickingForm from './MaterialPickingForm.vue'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { erpCountTableColumnFormatter } from '@/utils'

defineOptions({ name: 'ErpProductionMaterialPicking' })

const message = useMessage()
const { t } = useI18n()

const pickingStatusOptions = computed(() => [
  { value: 0, label: t('erp.production.materialPicking.statusDraft') },
  { value: 10, label: t('erp.production.materialPicking.statusApproved') },
  { value: 20, label: t('erp.production.materialPicking.statusReversed') }
])

const pickingStatusLabel = (status?: number) => {
  const m: Record<number, string> = {
    0: t('erp.production.materialPicking.statusDraft'),
    10: t('erp.production.materialPicking.statusApproved'),
    20: t('erp.production.materialPicking.statusReversed')
  }
  return status == null ? '' : m[status] ?? String(status)
}

const loading = ref(true)
const list = ref<ErpMaterialPickingVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  pickingNo: undefined as string | undefined,
  workOrderId: undefined as number | undefined,
  status: undefined as number | undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)

const getList = async () => {
  loading.value = true
  try {
    const data = await ErpMaterialPickingApi.getPickingPage(queryParams)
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
    const data = await ErpMaterialPickingApi.exportPicking(queryParams)
    download.excel(data, t('erp.production.materialPicking.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

const handleStatus = async (id: number, status: number) => {
  const key =
    status === 10
      ? 'erp.production.materialPicking.confirmApprove'
      : 'erp.production.materialPicking.confirmReverse'
  try {
    await message.confirm(t(key))
    await ErpMaterialPickingApi.updatePickingStatus(id, status)
    message.success(t('common.updateSuccess'))
    await getList()
  } catch {}
}

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<ErpMaterialPickingVO | null>(null)

const openDetail = async (id: number) => {
  detailVisible.value = true
  detail.value = null
  detailLoading.value = true
  try {
    detail.value = await ErpMaterialPickingApi.getPicking(id)
  } finally {
    detailLoading.value = false
  }
}

onMounted(() => {
  getList()
})
</script>
