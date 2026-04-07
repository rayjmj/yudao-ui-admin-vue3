<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.salary.salaryMonth')" prop="salaryMonth">
        <el-input v-model="queryParams.salaryMonth" :placeholder="t('hr.salary.salaryMonthPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.dept')" prop="deptId">
        <el-tree-select
          v-model="queryParams.deptId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          :placeholder="t('hr.salary.deptPlaceholder')"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.salary.selectPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_SALARY_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-salary:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column label="ID" align="center" prop="id" min-width="72" />
      <el-table-column :label="t('hr.salary.salaryMonth')" align="center" prop="salaryMonth" min-width="120" />
      <el-table-column :label="t('hr.salary.totalEmployees')" align="right" prop="totalEmployees" min-width="120" />
      <el-table-column :label="t('hr.salary.totalGross')" align="right" prop="totalGross" min-width="130">
        <template #default="{ row }">
          <span class="text-[var(--el-color-success)] font-bold">{{ row.totalGross?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.salary.totalDeduction')" align="right" prop="totalDeduction" min-width="130">
        <template #default="{ row }">{{ row.totalDeduction?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('hr.salary.totalNet')" align="right" prop="totalNet" min-width="130">
        <template #default="{ row }">
          <span class="text-[var(--el-color-warning)] font-bold">{{ row.totalNet?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.salary.totalCompanyCost')" align="right" prop="totalCompanyCost" min-width="150">
        <template #default="{ row }">{{ row.totalCompanyCost?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="110">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_SALARY_STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-salary:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-salary:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty :description="t('hr.salary.noData')" />
      </template>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { SalaryRecordApi, SalaryRecordVO } from '@/api/system/hr/salary'
import RecordForm from './RecordForm.vue'
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'

defineOptions({ name: 'SystemHrSalaryRecord' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<SalaryRecordVO[]>([])
const deptList = ref<Tree[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, salaryMonth: undefined, deptId: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await SalaryRecordApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.salaryMonth = undefined; queryParams.deptId = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await SalaryRecordApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(async () => {
  await getList()
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
})
</script>
