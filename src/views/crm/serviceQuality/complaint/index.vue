<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="投诉编号" prop="complaintNo">
        <el-input v-model="queryParams.complaintNo" placeholder="请输入投诉编号" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="投诉类型" prop="complaintType">
        <el-select v-model="queryParams.complaintType" placeholder="请选择" clearable class="!w-240px">
          <el-option label="产品质量" :value="1" />
          <el-option label="包装问题" :value="2" />
          <el-option label="运输损坏" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-240px">
          <el-option label="待处理" :value="0" />
          <el-option label="处理中" :value="1" />
          <el-option label="已关闭" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:quality-complaint:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="投诉编号" align="center" prop="complaintNo" width="180px" />
      <el-table-column label="来源" align="center" prop="sourceType" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.sourceType === 1">经销商</el-tag>
          <el-tag v-else-if="scope.row.sourceType === 2" type="success">医院</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="投诉类型" align="center" prop="complaintType" width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.complaintType === 1" type="danger">产品质量</el-tag>
          <el-tag v-else-if="scope.row.complaintType === 2" type="warning">包装问题</el-tag>
          <el-tag v-else-if="scope.row.complaintType === 3" type="info">运输损坏</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="批次号" align="center" prop="batchNo" width="150px" />
      <el-table-column label="问题描述" align="center" prop="description" min-width="200px" />
      <el-table-column label="处理结果" align="center" prop="handleResult" width="110px">
        <template #default="scope">
          <el-tag v-if="scope.row.handleResult === 1" type="success">换货</el-tag>
          <el-tag v-else-if="scope.row.handleResult === 2" type="warning">退款</el-tag>
          <el-tag v-else-if="scope.row.handleResult === 3" type="danger">赔偿</el-tag>
          <el-tag v-else-if="scope.row.handleResult === 4" type="info">无效投诉</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="info">待处理</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">处理中</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">已关闭</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:quality-complaint:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:quality-complaint:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <ComplaintForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { QualityComplaintApi, QualityComplaintVO } from '@/api/crm/serviceQuality/complaint'
import ComplaintForm from './ComplaintForm.vue'

defineOptions({ name: 'CrmQualityComplaint' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<QualityComplaintVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, complaintNo: undefined, complaintType: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await QualityComplaintApi.getPage(queryParams)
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
    await QualityComplaintApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
