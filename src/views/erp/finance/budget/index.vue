<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.budget.budget.yuSuanMingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('erp.ui.finance.budget.budget.qingShuRuYuSuanMingCheng')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" prop="fiscalYearId">
        <el-select v-model="queryParams.fiscalYearId" :placeholder="t('common.selectText')" clearable filterable class="!w-200px">
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-150px">
          <el-option :label="t('erp.ui.finance.budget.list.caoGao')" :value="10" />
          <el-option :label="t('erp.ui.finance.budget.list.yiShenPi')" :value="20" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiBoHui')" :value="30" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:budget:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.ui.finance.budget.budget.yuSuanMingCheng')" align="center" prop="name" min-width="140" />
      <el-table-column :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" align="center" prop="fiscalYearName" min-width="120" />
      <el-table-column :label="t('erp.ui.finance.budget.budget.kuaiJiKeMu')" align="center" prop="accountName" min-width="140">
        <template #default="scope">
          <span v-if="scope.row.accountCode">{{ scope.row.accountCode }} - {{ scope.row.accountName }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.budget.budget.chengBenZhongXin')" align="center" prop="costCenterName" min-width="120" />
      <el-table-column :label="t('crm.ui.marketing.academicEvent.academicEvent.yuSuanJinE')" align="right" prop="budgetAmount" min-width="120">
        <template #default="scope">{{ scope.row.budgetAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.budget.budget.yiYongJinE')" align="right" prop="usedAmount" min-width="120">
        <template #default="scope">{{ scope.row.usedAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.budget.budget.shengYuJinE')" align="right" min-width="120">
        <template #default="scope">
          <span :style="{ color: (scope.row.budgetAmount - scope.row.usedAmount) < 0 ? '#F56C6C' : '#67C23A' }">
            {{ ((scope.row.budgetAmount || 0) - (scope.row.usedAmount || 0)).toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.budget.list.shiYongL')" align="center" min-width="140">
        <template #default="scope">
          <el-progress
            :percentage="scope.row.budgetAmount > 0 ? Math.min(Math.round((scope.row.usedAmount || 0) / scope.row.budgetAmount * 100), 100) : 0"
            :status="(scope.row.usedAmount || 0) > scope.row.budgetAmount ? 'exception' : ''"
            :stroke-width="10" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">草稿</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">已审批</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="220px">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:budget:query']">{{ t('erp.ui.finance.budget.list.xiangQing') }}</el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:budget:update']"
            v-if="scope.row.status === 10"
          >{{ t('common.edit') }}</el-button>
          <el-button
            link
            type="primary"
            @click="handleApprove(scope.row.id)"
            v-hasPermi="['erp:budget:update-status']"
            v-if="scope.row.status === 10"
          >{{ t('erp.ui.finance.budget.list.shenPi') }}</el-button>
          <el-button
            link
            type="warning"
            @click="handleReject(scope.row.id)"
            v-hasPermi="['erp:budget:update-status']"
            v-if="scope.row.status === 10"
          >{{ t('erp.ui.finance.budget.list.boHui') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:budget:delete']"
            v-if="scope.row.status === 10"
          >{{ t('common.delete') }}</el-button>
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
  try { const data = await BudgetApi.getBudgetPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false }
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
