<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="申请单号" prop="applyNo">
        <el-input v-model="queryParams.applyNo" placeholder="请输入申请单号" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="申请类型" prop="applyType">
        <el-select v-model="queryParams.applyType" placeholder="请选择" clearable class="!w-200px">
          <el-option label="销项开票" :value="1" />
          <el-option label="进项认证" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-150px">
          <el-option label="待审核" :value="10" />
          <el-option label="已通过" :value="20" />
          <el-option label="已驳回" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:invoice-apply:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="申请单号" align="center" prop="applyNo" min-width="160" />
      <el-table-column label="申请类型" align="center" prop="applyType" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.applyType === 1">销项开票</el-tag>
          <el-tag v-else-if="scope.row.applyType === 2" type="warning">进项认证</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="发票抬头" align="center" prop="invoiceTitle" min-width="160" />
      <el-table-column label="税号" align="center" prop="taxNo" width="180" />
      <el-table-column label="申请金额" align="right" prop="applyAmount" width="120">
        <template #default="scope">{{ scope.row.applyAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="申请日期" align="center" prop="applyDate" :formatter="dateFormatter" width="180" />
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">待审核</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">已通过</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" fixed="right" width="220">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:invoice-apply:query']">详情</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:invoice-apply:update']" v-if="scope.row.status === 10">编辑</el-button>
          <el-button link type="success" @click="handleAudit(scope.row.id, true)"
            v-hasPermi="['erp:invoice-apply:audit']" v-if="scope.row.status === 10">通过</el-button>
          <el-button link type="warning" @click="handleAudit(scope.row.id, false)"
            v-hasPermi="['erp:invoice-apply:audit']" v-if="scope.row.status === 10">驳回</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:invoice-apply:delete']" v-if="scope.row.status === 10">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <InvoiceApplyForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { InvoiceApplyApi, InvoiceApplyVO } from '@/api/erp/finance/invoiceApply'
import InvoiceApplyForm from './InvoiceApplyForm.vue'

defineOptions({ name: 'ErpInvoiceApply' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<InvoiceApplyVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  applyNo: undefined, applyType: undefined, status: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await InvoiceApplyApi.getApplyPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await InvoiceApplyApi.deleteApply(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleAudit = async (id: number, approved: boolean) => {
  try {
    await message.confirm(approved ? '确认通过该开票申请？' : '确认驳回该开票申请？')
    await InvoiceApplyApi.auditApply(id, approved)
    message.success(approved ? '审核通过' : '已驳回')
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
