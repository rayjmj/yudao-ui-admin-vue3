<!-- ERP 仓库库位列表 -->
<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('erp.stockLocation.warehouse')" prop="warehouseId">
        <GenericRemoteIdSelect
          v-model="queryParams.warehouseId"
          class="!w-240px"
          :placeholder="t('erp.stockLocation.warehousePlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="WarehouseApi.getWarehousePage"
          :load-one="WarehouseApi.getWarehouse"
          :label-formatter="(w) => w.name"
        />
      </el-form-item>
      <el-form-item :label="t('erp.stockLocation.locationCode')" prop="locationCode">
        <el-input
          v-model="queryParams.locationCode"
          :placeholder="t('erp.stockLocation.locationCodePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('erp.stockLocation.areaCode')" prop="areaCode">
        <el-input
          v-model="queryParams.areaCode"
          :placeholder="t('erp.stockLocation.areaCodePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('erp.stockLocation.temperatureType')" prop="temperature">
        <el-select
          v-model="queryParams.temperature"
          :placeholder="t('erp.stockLocation.temperatureTypePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('erp.stockLocation.tempNormal')" :value="1" />
          <el-option :label="t('erp.stockLocation.tempCool')" :value="2" />
          <el-option :label="t('erp.stockLocation.tempCold')" :value="3" />
          <el-option :label="t('erp.stockLocation.tempFrozen')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('common.selectText')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('erp.stockLocation.enabled')" :value="0" />
          <el-option :label="t('erp.stockLocation.disabled')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:warehouse-location:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:warehouse-location:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.stockLocation.locationCode')" align="center" prop="locationCode" min-width="160px" />
      <el-table-column :label="t('erp.stockLocation.locationName')" align="center" prop="locationName" min-width="160px" />
      <el-table-column :label="t('erp.stockLocation.belongWarehouse')" align="center" prop="warehouseName" min-width="140px" />
      <el-table-column :label="t('erp.stockLocation.area')" align="center" prop="areaCode" min-width="80px" />
      <el-table-column :label="t('erp.stockLocation.shelf')" align="center" prop="shelfCode" min-width="80px" />
      <el-table-column :label="t('erp.stockLocation.level')" align="center" prop="level" min-width="60px" />
      <el-table-column :label="t('erp.stockLocation.temperatureType')" align="center" prop="temperature" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.temperature === 1">{{ t('erp.stockLocation.tempNormal') }}</el-tag>
          <el-tag v-else-if="scope.row.temperature === 2" type="info">{{ t('erp.stockLocation.tempCool') }}</el-tag>
          <el-tag v-else-if="scope.row.temperature === 3" type="warning">{{ t('erp.stockLocation.tempCold') }}</el-tag>
          <el-tag v-else-if="scope.row.temperature === 4" type="danger">{{ t('erp.stockLocation.tempFrozen') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.stockLocation.maxCapacity')" align="center" prop="capacity" min-width="100px" />
      <el-table-column :label="t('erp.stockLocation.usedCapacity')" align="center" prop="usedCapacity" min-width="100px">
        <template #default="scope">
          <span
            :class="
              scope.row.capacity && scope.row.usedCapacity >= scope.row.capacity
                ? 'text-red-500 font-bold'
                : ''
            "
          >
            {{ scope.row.usedCapacity ?? 0 }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="80px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">{{ t('erp.stockLocation.enabled') }}</el-tag>
          <el-tag v-else type="danger">{{ t('erp.stockLocation.disabled') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.remark')" align="center" prop="remark" />
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="140px" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:warehouse-location:update']"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:warehouse-location:delete']"
          >
            {{ t('action.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <WarehouseLocationForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { WarehouseLocationApi, WarehouseLocationVO } from '@/api/erp/stock/location'
import WarehouseLocationForm from './WarehouseLocationForm.vue'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 仓库库位列表 */
defineOptions({ name: 'ErpWarehouseLocation' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<WarehouseLocationVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  warehouseId: undefined,
  locationCode: undefined,
  areaCode: undefined,
  temperature: undefined,
  status: undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await WarehouseLocationApi.getWarehouseLocationPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await WarehouseLocationApi.deleteWarehouseLocation(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await WarehouseLocationApi.exportWarehouseLocation(queryParams)
    download.excel(data, t('erp.stockLocation.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
