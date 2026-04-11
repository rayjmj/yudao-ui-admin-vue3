<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
        <GenericRemoteIdSelect
          v-model="queryParams.productId"
          class="!w-240px"
          :placeholder="t('crm.ui.business.components.businessProduct.qingXuanZeChanPin')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.sale.productPrice.productPrice.jiaGeLeiXing')" prop="priceType">
        <el-select v-model="queryParams.priceType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.chuChangJia')" :value="1" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.zongDaiJia')" :value="2" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.shengDaiJia')" :value="3" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.shiDaiJia')" :value="4" />
          <el-option :label="t('erp.ui.sale.productPrice.productPrice.yiYuanZhiXiaoJia')" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:product-price:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.business.detail.list.chanPin')" align="center" prop="productName" min-width="200px" />
      <el-table-column :label="t('erp.ui.sale.productPrice.productPrice.jiaGeLeiXing')" align="center" prop="priceType" min-width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.priceType === 1">出厂价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 2" type="success">总代价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 3" type="warning">省代价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 4" type="info">市代价</el-tag>
          <el-tag v-else-if="scope.row.priceType === 5" type="danger">医院直销价</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.product.product.jiaGe')" align="center" prop="price" min-width="120px" />
      <el-table-column :label="t('erp.ui.sale.productPrice.productPrice.diJia')" align="center" prop="floorPrice" min-width="120px" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.status === 0 ? 'success' : 'info'">
            {{ scope.row.status === 0 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" align="center" prop="remark" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:product-price:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:product-price:delete']">{{ t('common.delete') }}</el-button>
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
import { ProductApi } from '@/api/erp/product/product'
import ProductPriceForm from './ProductPriceForm.vue'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'ErpProductPrice' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<ProductPriceVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, productId: undefined, priceType: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await ProductPriceApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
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
})
</script>
