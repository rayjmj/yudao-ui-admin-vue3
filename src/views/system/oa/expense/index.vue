<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('pageLabels.p4761e6b8c4')" prop="expenseType">
        <el-select v-model="queryParams.expenseType" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.p4f074bbcbe')" :value="1" />
          <el-option :label="t('pageLabels.p578f5fe3dc')" :value="2" />
          <el-option :label="t('pageLabels.p4fb5c52c92')" :value="3" />
          <el-option :label="t('pageLabels.p5fab4c6b64')" :value="4" />
          <el-option :label="t('pageLabels.pc24eaa6a6b')" :value="5" />
          <el-option :label="t('pageLabels.p1b5f31bdd6')" :value="6" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="7" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.p0f436818c0')" :value="0" />
          <el-option :label="t('pageLabels.p07ee4e62b3')" :value="1" />
          <el-option :label="t('pageLabels.p4b3c9650f8')" :value="2" />
          <el-option :label="t('pageLabels.pe944e4d672')" :value="3" />
          <el-option :label="t('pageLabels.pb35b40fe4f')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-expense:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('pageLabels.p5a06b86d14')" align="center" prop="expenseNo" width="140" />
      <el-table-column :label="t('pageLabels.p4761e6b8c4')" align="center" prop="expenseType" width="100">
        <template #default="{ row }">
          {{ ['','差旅','交通','餐饮','办公用品','业务招待','通讯','其他'][row.expenseType] || '' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pf79e589b11')" align="center" prop="totalAmount" width="120" />
      <el-table-column :label="t('pageLabels.p3cb11c9f66')" align="center" prop="description" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">草稿</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">审批中</el-tag>
          <el-tag v-else-if="row.status === 2" type="success">已通过</el-tag>
          <el-tag v-else-if="row.status === 3" type="danger">已驳回</el-tag>
          <el-tag v-else-if="row.status === 4">已付款</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p84e3802f60')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-expense:update']">{{ t('pageLabels.p25d9be0724') }}</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3"
            v-hasPermi="['system:oa-expense:update']">{{ t('pageLabels.pa7f814c0a4') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-if="scope.row.status === 0"
            v-hasPermi="['system:oa-expense:delete']">{{ t('pageLabels.p3755f56f2f') }}</el-button>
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

const getList = async () => { loading.value = true; try { const data = await ExpenseApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.expenseType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await ExpenseApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
const handleSubmit = async (id: number) => { try { await message.confirm('确认提交审批？'); await ExpenseApi.submit(id); message.success('提交成功'); await getList() } catch {} }
onMounted(() => getList())
</script>
