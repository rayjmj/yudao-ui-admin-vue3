<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="召回编号" prop="recallNo">
        <el-input v-model="queryParams.recallNo" placeholder="请输入召回编号" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-240px">
          <el-option label="进行中" :value="0" />
          <el-option label="已完成" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:product-recall:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="召回编号" align="center" prop="recallNo" width="180px" />
      <el-table-column label="产品ID" align="center" prop="productId" width="100px" />
      <el-table-column label="召回批次" align="center" prop="batchNo" width="150px" />
      <el-table-column label="召回原因" align="center" prop="reason" min-width="200px" />
      <el-table-column label="通知状态" align="center" prop="notifyStatus" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.notifyStatus === 0" type="info">未通知</el-tag>
          <el-tag v-else-if="scope.row.notifyStatus === 1" type="success">已通知</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="应回收" align="center" prop="recallCount" width="80px" />
      <el-table-column label="已回收" align="center" prop="returnedCount" width="80px" />
      <el-table-column label="回收率" align="center" prop="returnRate" width="100px">
        <template #default="scope">
          <el-progress :percentage="Number(scope.row.returnRate || 0)" :stroke-width="10" :text-inside="true" />
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">进行中</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">已完成</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:product-recall:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:product-recall:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RecallForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ProductRecallApi, ProductRecallVO } from '@/api/crm/serviceQuality/recall'
import RecallForm from './RecallForm.vue'

defineOptions({ name: 'CrmProductRecall' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<ProductRecallVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, recallNo: undefined, productId: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await ProductRecallApi.getPage(queryParams)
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
    await ProductRecallApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
