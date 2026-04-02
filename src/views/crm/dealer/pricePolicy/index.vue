<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="经销商" prop="dealerId">
        <el-select v-model="queryParams.dealerId" placeholder="请选择经销商" clearable filterable class="!w-240px">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer-price-policy:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="经销商" align="center" prop="dealerName" width="160px" />
      <el-table-column label="产品" align="center" prop="productName" width="160px" />
      <el-table-column label="供货价" align="center" prop="dealerPrice" width="120px" />
      <el-table-column label="返利比例(%)" align="center" prop="rebatePercent" width="120px" />
      <el-table-column label="生效日期" align="center" prop="effectiveDate" width="120px" />
      <el-table-column label="失效日期" align="center" prop="expiryDate" width="120px" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer-price-policy:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer-price-policy:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <PricePolicyForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DealerPricePolicyApi, DealerPricePolicyVO } from '@/api/crm/dealerPricePolicy'
import { DealerApi } from '@/api/crm/dealer'
import PricePolicyForm from './PricePolicyForm.vue'

defineOptions({ name: 'CrmDealerPricePolicy' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DealerPricePolicyVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined })
const queryFormRef = ref()
const dealerList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerPricePolicyApi.getPage(queryParams)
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
    await DealerPricePolicyApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  dealerList.value = await DealerApi.getDealerSimpleList()
})
</script>
