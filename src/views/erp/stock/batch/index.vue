<!-- ERP 产品批次列表 -->
<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="批次号" prop="batchNo">
        <el-input
          v-model="queryParams.batchNo"
          placeholder="请输入批次号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select
          v-model="queryParams.productId"
          placeholder="请选择产品"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option
            v-for="product in productList"
            :key="product.id"
            :label="product.name"
            :value="product.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="批次状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择批次状态"
          clearable
          class="!w-240px"
        >
          <el-option label="正常" :value="0" />
          <el-option label="已锁定" :value="1" />
          <el-option label="已耗尽" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:product-batch:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:product-batch:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="批次号" align="center" prop="batchNo" width="180px" />
      <el-table-column label="产品名称" align="center" prop="productName" width="160px" />
      <el-table-column label="生产日期" align="center" prop="manufactureDate" width="120px" />
      <el-table-column label="有效期至" align="center" prop="expiryDate" width="120px">
        <template #default="scope">
          <span :class="isExpiringSoon(scope.row.expiryDate) ? 'text-red-500 font-bold' : ''">
            {{ scope.row.expiryDate }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="入库总数量" align="center" prop="totalCount" width="120px" />
      <el-table-column label="剩余数量" align="center" prop="remainCount" width="120px">
        <template #default="scope">
          <span :class="scope.row.remainCount <= 0 ? 'text-gray-400' : ''">
            {{ scope.row.remainCount }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="批次状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">正常</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="danger">已锁定</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="info">已耗尽</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="供应商" align="center" prop="supplierName" width="140px" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" width="200px" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:product-batch:update']"
          >
            编辑
          </el-button>
          <el-button
            v-if="scope.row.status === 0"
            link
            type="warning"
            @click="handleLock(scope.row.id)"
            v-hasPermi="['erp:product-batch:update']"
          >
            锁定
          </el-button>
          <el-button
            v-if="scope.row.status === 1"
            link
            type="success"
            @click="handleUnlock(scope.row.id)"
            v-hasPermi="['erp:product-batch:update']"
          >
            解锁
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:product-batch:delete']"
          >
            删除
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
import { ProductApi } from '@/api/erp/product'

/** ERP 产品批次列表 */
defineOptions({ name: 'ErpProductBatch' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<ProductBatchVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  batchNo: undefined,
  productId: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const productList = ref<any[]>([]) // 产品列表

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
    await message.confirm('确认锁定该批次吗？锁定后将无法出库。')
    await ProductBatchApi.updateBatchStatus(id, 1)
    message.success('锁定成功')
    await getList()
  } catch {}
}

/** 解锁批次 */
const handleUnlock = async (id: number) => {
  try {
    await message.confirm('确认解锁该批次吗？')
    await ProductBatchApi.updateBatchStatus(id, 0)
    message.success('解锁成功')
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await ProductBatchApi.exportProductBatch(queryParams)
    download.excel(data, '产品批次.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  // 加载产品列表（用于搜索下拉）
  productList.value = await ProductApi.getProductSimpleList()
})
</script>
