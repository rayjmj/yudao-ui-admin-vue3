<!-- ERP 产品批次列表 -->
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
      <el-form-item :label="t('erp.stockBatch.batchNo')" prop="batchNo">
        <el-input
          v-model="queryParams.batchNo"
          :placeholder="t('erp.stockBatch.batchNoPlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('erp.stockBatch.product')" prop="productId">
        <GenericRemoteIdSelect
          v-model="queryParams.productId"
          class="!w-240px"
          :placeholder="t('erp.stockBatch.productPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-form-item :label="t('erp.stockBatch.batchStatus')" prop="status">
        <el-select
          v-model="queryParams.status"
          :placeholder="t('erp.stockBatch.batchStatusPlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('erp.stockBatch.statusNormal')" :value="0" />
          <el-option :label="t('erp.stockBatch.statusLocked')" :value="1" />
          <el-option :label="t('erp.stockBatch.statusDepleted')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:product-batch:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:product-batch:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.stockBatch.batchNo')" align="center" prop="batchNo" min-width="180px" />
      <el-table-column :label="t('erp.stockBatch.productName')" align="center" prop="productName" min-width="160px" />
      <el-table-column :label="t('erp.stockBatch.manufactureDate')" align="center" prop="manufactureDate" min-width="120px" />
      <el-table-column :label="t('erp.stockBatch.expiryDate')" align="center" prop="expiryDate" min-width="120px">
        <template #default="scope">
          <span :class="isExpiringSoon(scope.row.expiryDate) ? 'text-red-500 font-bold' : ''">
            {{ scope.row.expiryDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.stockBatch.totalCount')" align="center" prop="totalCount" min-width="120px" />
      <el-table-column :label="t('erp.stockBatch.remainCount')" align="center" prop="remainCount" min-width="120px">
        <template #default="scope">
          <span :class="scope.row.remainCount <= 0 ? 'text-gray-400' : ''">
            {{ scope.row.remainCount }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.stockBatch.batchStatus')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">{{ t('erp.stockBatch.statusNormal') }}</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="danger">{{ t('erp.stockBatch.statusLocked') }}</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="info">{{ t('erp.stockBatch.statusDepleted') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.stockBatch.supplier')" align="center" prop="supplierName" min-width="140px" />
      <el-table-column :label="t('common.remark')" align="center" prop="remark" />
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="200px" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:product-batch:update']"
          >
            {{ t('action.edit') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 0"
            link
            type="warning"
            @click="handleLock(scope.row.id)"
            v-hasPermi="['erp:product-batch:update']"
          >
            {{ t('erp.stockBatch.lock') }}
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            link
            type="success"
            @click="handleUnlock(scope.row.id)"
            v-hasPermi="['erp:product-batch:update']"
          >
            {{ t('erp.stockBatch.unlock') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:product-batch:delete']"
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
  <ProductBatchForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { ProductBatchApi, ProductBatchVO } from '@/api/erp/stock/batch'
import ProductBatchForm from './ProductBatchForm.vue'
import { ProductApi } from '@/api/erp/product/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 产品批次列表 */
defineOptions({ name: 'ErpProductBatch' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<ProductBatchVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  batchNo: undefined,
  productId: undefined,
  status: undefined
})
const queryFormRef = ref()
const exportLoading = ref(false)

/** 判断是否即将过期（30天内） */
const isExpiringSoon = (expiryDate: string) => {
  if (!expiryDate) return false
  const expiry = new Date(expiryDate)
  const now = new Date()
  const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return diffDays <= 30 && diffDays >= 0
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProductBatchApi.getProductBatchPage(queryParams)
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
    await ProductBatchApi.deleteProductBatch(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

/** 锁定批次 */
const handleLock = async (id: number) => {
  try {
    await message.confirm(t('erp.stockBatch.confirmLock'))
    await ProductBatchApi.updateBatchStatus(id, 1)
    message.success(t('erp.stockBatch.lockSuccess'))
    await getList()
  } catch {}
}

/** 解锁批次 */
const handleUnlock = async (id: number) => {
  try {
    await message.confirm(t('erp.stockBatch.confirmUnlock'))
    await ProductBatchApi.updateBatchStatus(id, 0)
    message.success(t('erp.stockBatch.unlockSuccess'))
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await ProductBatchApi.exportProductBatch(queryParams)
    download.excel(data, t('erp.stockBatch.exportFileName'))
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
