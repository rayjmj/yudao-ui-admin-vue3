<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="位置类型" prop="locationType">
        <el-select v-model="queryParams.locationType" placeholder="请选择" clearable class="!w-240px">
          <el-option label="公司" :value="1" />
          <el-option label="已铺到医院" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:demo-stock:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="产品ID" align="center" prop="productId" width="100px" />
      <el-table-column label="规格参数" align="center" prop="specParams" min-width="200px" />
      <el-table-column label="数量" align="center" prop="quantity" width="100px" />
      <el-table-column label="位置类型" align="center" prop="locationType" width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.locationType === 1">公司</el-tag>
          <el-tag v-else-if="scope.row.locationType === 2" type="success">已铺到医院</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="医院ID" align="center" prop="customerId" width="100px" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:demo-stock:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:demo-stock:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DemoStockForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DemoStockApi, DemoStockVO } from '@/api/crm/marketing/demo'
import DemoStockForm from './DemoStockForm.vue'

defineOptions({ name: 'CrmDemoStock' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DemoStockVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, productId: undefined, locationType: undefined, customerId: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await DemoStockApi.getPage(queryParams)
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
    await DemoStockApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
