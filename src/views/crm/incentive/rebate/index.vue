<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="经销商" prop="dealerId">
        <el-input v-model="queryParams.dealerId" placeholder="请输入经销商" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="账期" prop="periodValue">
        <el-input v-model="queryParams.periodValue" placeholder="如 2026-03" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe>
      <el-table-column label="经销商" align="center" prop="dealerId" />
      <el-table-column label="账期" align="center" prop="periodValue" />
      <el-table-column label="采购金额" align="right" prop="purchaseAmount">
        <template #default="scope">
          {{ scope.row.purchaseAmount?.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column label="返利金额" align="right" prop="rebateAmount">
        <template #default="scope">
          <span style="font-weight: bold; color: var(--el-color-warning)">
            {{ scope.row.rebateAmount?.toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="审核状态" align="center" prop="auditStatus">
        <template #default="scope">
          <el-tag v-if="scope.row.auditStatus === 0" type="info">待审核</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 1" type="warning">审核中</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 2" type="success">已通过</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 3" type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RebateRecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { RebateRecordApi, RebateRecordVO } from '@/api/crm/incentive'
import RebateRecordForm from '../rebateRecord/RebateRecordForm.vue'

defineOptions({ name: 'CrmRebate' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(false)
const total = ref(0)
const list = ref<RebateRecordVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  dealerId: undefined,
  periodValue: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await RebateRecordApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await RebateRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
