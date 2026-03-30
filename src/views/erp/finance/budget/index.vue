<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="预算名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入预算名称" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="会计年度" prop="fiscalYearId">
        <el-select v-model="queryParams.fiscalYearId" placeholder="请选择" clearable filterable class="!w-200px">
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-150px">
          <el-option label="草稿" :value="10" />
          <el-option label="已审批" :value="20" />
          <el-option label="已驳回" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:budget:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="预算名称" align="center" prop="name" min-width="140" />
      <el-table-column label="会计年度" align="center" prop="fiscalYearName" width="120" />
      <el-table-column label="会计科目" align="center" prop="accountName" min-width="140">
        <template #default="scope">
          <span v-if="scope.row.accountCode">{{ scope.row.accountCode }} - {{ scope.row.accountName }}</span>
        </template>
      </el-table-column>
      <el-table-column label="成本中心" align="center" prop="costCenterName" width="120" />
      <el-table-column label="预算金额" align="right" prop="budgetAmount" width="120">
        <template #default="scope">{{ scope.row.budgetAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="已用金额" align="right" prop="usedAmount" width="120">
        <template #default="scope">{{ scope.row.usedAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="剩余金额" align="right" width="120">
        <template #default="scope">
          <span :style="{ color: (scope.row.budgetAmount - scope.row.usedAmount) < 0 ? '#F56C6C' : '#67C23A' }">
            {{ ((scope.row.budgetAmount || 0) - (scope.row.usedAmount || 0)).toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="使用率" align="center" width="140">
        <template #default="scope">
          <el-progress
            :percentage="scope.row.budgetAmount > 0 ? Math.min(Math.round((scope.row.usedAmount || 0) / scope.row.budgetAmount * 100), 100) : 0"
            :status="(scope.row.usedAmount || 0) > scope.row.budgetAmount ? 'exception' : ''"
            :stroke-width="10" />
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">草稿</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">已审批</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" fixed="right" width="220px">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:budget:query']">详情</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:budget:update']" v-if="scope.row.status === 10">编辑</el-button>
          <el-button link type="primary" @click="handleApprove(scope.row.id)"
            v-hasPermi="['erp:budget:update-status']" v-if="scope.row.status === 10">审批</el-button>
          <el-button link type="warning" @click="handleReject(scope.row.id)"
            v-hasPermi="['erp:budget:update-status']" v-if="scope.row.status === 10">驳回</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:budget:delete']" v-if="scope.row.status === 10">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <BudgetForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { BudgetApi, BudgetVO } from '@/api/erp/finance/budget'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import BudgetForm from './BudgetForm.vue'

defineOptions({ name: 'ErpBudget' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<BudgetVO[]>([])
const total = ref(0)
const yearList = ref<any[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, status: undefined, fiscalYearId: undefined as any })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await BudgetApi.getBudgetPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await BudgetApi.deleteBudget(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleApprove = async (id: number) => {
  try { await message.confirm('确认审批通过该预算？'); await BudgetApi.updateBudgetStatus(id, 20); message.success('审批成功'); await getList() } catch {}
}

const handleReject = async (id: number) => {
  try { await message.confirm('确认驳回该预算？'); await BudgetApi.updateBudgetStatus(id, 30); message.success('已驳回'); await getList() } catch {}
}

onMounted(async () => {
  yearList.value = await FiscalYearApi.getFiscalYearSimpleList()
  getList()
})
</script>
