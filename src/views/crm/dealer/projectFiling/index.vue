<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="经销商" prop="dealerId">
        <el-select v-model="queryParams.dealerId" placeholder="请选择经销商" clearable filterable class="!w-240px">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="待审" :value="0" />
          <el-option label="已通过" :value="1" />
          <el-option label="已驳回" :value="2" />
          <el-option label="已过期" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer-project-filing:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="报备编号" align="center" prop="filingNo" width="160px" />
      <el-table-column label="经销商" align="center" prop="dealerName" width="140px" />
      <el-table-column label="目标医院" align="center" prop="customerName" width="140px" />
      <el-table-column label="产品" align="center" prop="productName" width="140px" />
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">待审</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">已通过</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="danger">已驳回</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="info">已过期</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="保护期截止" align="center" prop="protectEndDate" width="120px" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer-project-filing:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer-project-filing:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <ProjectFilingForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DealerProjectFilingApi, DealerProjectFilingVO } from '@/api/crm/dealerProjectFiling'
import { DealerApi } from '@/api/crm/dealer'
import ProjectFilingForm from './ProjectFilingForm.vue'

defineOptions({ name: 'CrmDealerProjectFiling' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DealerProjectFilingVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined, status: undefined })
const queryFormRef = ref()
const dealerList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerProjectFilingApi.getPage(queryParams)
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
    await DealerProjectFilingApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  dealerList.value = await DealerApi.getDealerSimpleList()
})
</script>
