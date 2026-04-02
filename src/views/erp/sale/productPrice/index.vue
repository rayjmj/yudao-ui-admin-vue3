<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="产品" prop="productId">
        <el-select v-model="queryParams.productId" placeholder="请选择产品" clearable filterable class="!w-240px">
          <el-option v-for="p in productList" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="价格类型" prop="priceType">
        <el-select v-model="queryParams.priceType" placeholder="请选择" clearable class="!w-240px">
          <el-option label="出厂价" :value="1" />
          <el-option label="总代价" :value="2" />
          <el-option label="省代价" :value="3" />
          <el-option label="市代价" :value="4" />
          <el-option label="医院直销价" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:product-price:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="产品" align="center" prop="productName" width="200px" />
      <el-table-column label="价格类型" align="center" prop="priceType" width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.priceType === 1">出厂价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 2" type="success">总代价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 3" type="warning">省代价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 4" type="info">市代价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 5" type="danger">医院直销价</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="价格" align="center" prop="price" width="120px" />
      <el-table-column label="底价" align="center" prop="floorPrice" width="120px" />
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.status === 0 ? 'success' : 'info'">
            {{ scope.row.status === 0 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:product-price:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:product-price:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <ProductPriceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ProductPriceApi, ProductPriceVO } from '@/api/erp/sale/productPrice'
import { ProductApi } from '@/api/erp/product'
import ProductPriceForm from './ProductPriceForm.vue'

defineOptions({ name: 'ErpProductPrice' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<ProductPriceVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, productId: undefined, priceType: undefined, status: undefined })
const queryFormRef = ref()
const productList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await ProductPriceApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ProductPriceApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  productList.value = await ProductApi.getProductSimpleList()
})
</script>
