<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="客户" prop="customerId">
        <el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable filterable class="!w-240px">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="事件类型" prop="eventType">
        <el-select v-model="queryParams.eventType" placeholder="请选择事件类型" clearable class="!w-240px">
          <el-option label="竞品入驻" :value="1" />
          <el-option label="竞品降价" :value="2" />
          <el-option label="竞品学术活动" :value="3" />
          <el-option label="竞品中标" :value="4" />
          <el-option label="其他" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item label="竞品品牌" prop="competitorBrand">
        <el-input v-model="queryParams.competitorBrand" placeholder="请输入竞品品牌" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:competitor-record:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="所属客户" align="center" prop="customerName" width="160px" />
      <el-table-column label="所属科室" align="center" prop="departmentName" width="120px" />
      <el-table-column label="竞品品牌" align="center" prop="competitorBrand" width="140px" />
      <el-table-column label="竞品产品" align="center" prop="competitorProduct" width="140px" />
      <el-table-column label="事件类型" align="center" prop="eventType" width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.eventType === 1" type="danger">竞品入驻</el-tag>
          <el-tag v-else-if="scope.row.eventType === 2" type="warning">竞品降价</el-tag>
          <el-tag v-else-if="scope.row.eventType === 3">竞品学术活动</el-tag>
          <el-tag v-else-if="scope.row.eventType === 4" type="success">竞品中标</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="事件内容" align="center" prop="content" />
      <el-table-column label="记录日期" align="center" prop="recordDate" width="120px" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:competitor-record:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:competitor-record:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <CompetitorRecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { CompetitorRecordApi, CompetitorRecordVO } from '@/api/crm/competitorRecord'
import * as CustomerApi from '@/api/crm/customer'
import CompetitorRecordForm from './CompetitorRecordForm.vue'

defineOptions({ name: 'CrmCompetitorRecord' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<CompetitorRecordVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10, customerId: undefined, eventType: undefined, competitorBrand: undefined
})
const queryFormRef = ref()
const customerList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await CompetitorRecordApi.getPage(queryParams)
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
    await CompetitorRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
})
</script>
