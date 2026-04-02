<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="UDI码" prop="udiCode">
        <el-input v-model="queryParams.udiCode" placeholder="请输入UDI码" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="批次号" prop="batchNo">
        <el-input v-model="queryParams.batchNo" placeholder="请输入批次号" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="追溯状态" prop="traceStatus">
        <el-select v-model="queryParams.traceStatus" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="在库" :value="1" />
          <el-option label="已出库" :value="2" />
          <el-option label="已到院" :value="3" />
          <el-option label="已召回" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:udi-trace:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="UDI码" align="center" prop="udiCode" width="200px" />
      <el-table-column label="批次号" align="center" prop="batchNo" width="140px" />
      <el-table-column label="序列号" align="center" prop="serialNo" width="140px" />
      <el-table-column label="生产日期" align="center" prop="manufactureDate" width="120px" />
      <el-table-column label="有效期至" align="center" prop="expiryDate" width="120px" />
      <el-table-column label="追溯状态" align="center" prop="traceStatus" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.traceStatus === 1">在库</el-tag>
          <el-tag v-else-if="scope.row.traceStatus === 2" type="warning">已出库</el-tag>
          <el-tag v-else-if="scope.row.traceStatus === 3" type="success">已到院</el-tag>
          <el-tag v-else-if="scope.row.traceStatus === 4" type="danger">已召回</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:udi-trace:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:udi-trace:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <UdiTraceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { UdiTraceApi, UdiTraceVO } from '@/api/crm/compliance/udiTrace'
import UdiTraceForm from './UdiTraceForm.vue'

defineOptions({ name: 'ComplianceUdiTrace' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<UdiTraceVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, udiCode: undefined, batchNo: undefined, traceStatus: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await UdiTraceApi.getPage(queryParams)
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
    await UdiTraceApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => { await getList() })
</script>
