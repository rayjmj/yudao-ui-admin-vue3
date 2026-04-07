<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.salary.employeeSalary.employee')" prop="employeeId">
        <GenericRemoteIdSelect
          v-model="queryParams.employeeId"
          :placeholder="t('hr.salary.employeeSalary.employeeSearchShortPlaceholder')"
          class="!w-240px"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="HrEmployeeApi.getPage"
          :load-one="HrEmployeeApi.get"
          :label-formatter="(e) => `${e.name}（${e.employeeNo}）`"
        />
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
      <el-table-column :label="t('hr.salary.employeeSalary.employeeArchiveIdColumn')" align="center" prop="employeeId" min-width="130" />
      <el-table-column :label="t('hr.salary.employeeSalary.baseSalary')" align="center" prop="baseSalary" min-width="120" />
      <el-table-column :label="t('hr.salary.employeeSalary.postSalary')" align="center" prop="postSalary" min-width="120" />
      <el-table-column :label="t('hr.salary.employeeSalary.performanceSalary')" align="center" prop="performanceSalary" min-width="140" />
      <el-table-column :label="t('hr.salary.employeeSalary.insuranceBase')" align="center" prop="insuranceBase" min-width="130" />
      <el-table-column :label="t('hr.salary.employeeSalary.housingFundBase')" align="center" prop="housingFundBase" min-width="140" />
      <el-table-column :label="t('hr.salary.employeeSalary.bankName')" align="center" prop="bankName" min-width="160" show-overflow-tooltip />
      <el-table-column :label="t('hr.salary.employeeSalary.effectiveDate')" align="center" prop="effectiveDate" min-width="130" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-salary:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-salary:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <EmployeeSalaryForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { EmployeeSalaryApi, EmployeeSalaryVO } from '@/api/system/hr/salary'
import { HrEmployeeApi } from '@/api/system/hr/employee'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import EmployeeSalaryForm from './EmployeeSalaryForm.vue'

defineOptions({ name: 'SystemHrEmployeeSalary' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<EmployeeSalaryVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, employeeId: undefined })

const getList = async () => { loading.value = true; try { const data = await EmployeeSalaryApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.employeeId = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await EmployeeSalaryApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
