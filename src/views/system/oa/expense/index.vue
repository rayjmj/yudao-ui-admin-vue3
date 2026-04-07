<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('systemOa.expense.expenseType')" prop="expenseType">
        <el-select v-model="queryParams.expenseType" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in expenseTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in workflowStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('systemOa.common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('systemOa.common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-expense:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('systemOa.common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('systemOa.expense.expenseNo')" align="center" prop="expenseNo" width="140" />
      <el-table-column :label="t('systemOa.expense.expenseType')" align="center" prop="expenseType" width="100">
        <template #default="{ row }">
          {{ expenseTypeText(row.expenseType) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.expense.amount')" align="center" prop="totalAmount" width="120" />
      <el-table-column :label="t('systemOa.expense.reason')" align="center" prop="description" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.common.status')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">{{ t('systemOa.common.draft') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('systemOa.common.approving') }}</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">{{ t('systemOa.common.approved') }}</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">{{ t('systemOa.common.rejected') }}</el-tag>
          <el-tag v-else-if="row.status === 4">{{ t('systemOa.common.paid') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('systemOa.common.action')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button
link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-expense:update']">{{ t('systemOa.common.submitApproval') }}</el-button>
          <el-button
link type="primary" @click="openForm('update', scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-expense:update']">{{ t('systemOa.common.edit') }}</el-button>
          <el-button
link type="danger" @click="handleDelete(scope.row.id)"
            v-if="scope.row.status === 0"
            v-hasPermi="['system:oa-expense:delete']">{{ t('systemOa.common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <ExpenseForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ExpenseApi, ExpenseVO } from '@/api/system/oa/expense'
import ExpenseForm from './ExpenseForm.vue'

defineOptions({ name: 'SystemOaExpense' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<ExpenseVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, expenseType: undefined, status: undefined })

const expenseTypeKeys = ['', 'travel', 'transport', 'meal', 'office', 'entertain', 'telecom', 'other'] as const
const expenseTypeText = (type: number) => {
  const key = expenseTypeKeys[type]
  return key ? t(`systemOa.expense.types.${key}`) : ''
}

const expenseTypeOptions = computed(() =>
  expenseTypeKeys.slice(1).map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.expense.types.${key}`)
  }))
)

const workflowStatusOptions = computed(() => [
  { value: 0, label: t('systemOa.common.draft') },
  { value: 1, label: t('systemOa.common.approving') },
  { value: 2, label: t('systemOa.common.approved') },
  { value: 3, label: t('systemOa.common.rejected') },
  { value: 4, label: t('systemOa.common.paid') }
])

const getList = async () => { loading.value = true; try { const data = await ExpenseApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.expenseType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await ExpenseApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
const handleSubmit = async (id: number) => { try { await message.confirm(t('systemOa.common.confirmSubmitApproval')); await ExpenseApi.submit(id); message.success(t('systemOa.common.submitSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
