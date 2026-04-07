<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.employee.name')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('hr.employee.namePlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.employee.employeeNo')" prop="employeeNo">
        <el-input v-model="queryParams.employeeNo" :placeholder="t('hr.employee.employeeNoPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.employee.employeeType')" prop="employeeType">
        <el-select v-model="queryParams.employeeType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_EMPLOYEE_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_EMPLOYEE_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-employee:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column :label="t('hr.employee.employeeNo')" prop="employeeNo" min-width="120" />
      <el-table-column :label="t('hr.employee.name')" prop="name" min-width="120" />
      <el-table-column :label="t('hr.employee.gender')" align="center" prop="gender" min-width="90">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.SYSTEM_USER_SEX" :value="row.gender" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.employee.education')" align="center" prop="education" min-width="110">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_EMPLOYEE_EDUCATION" :value="row.education" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.employee.employeeType')" align="center" prop="employeeType" min-width="120">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_EMPLOYEE_TYPE" :value="row.employeeType" />
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.employee.dept')" prop="deptName" min-width="140" />
      <el-table-column :label="t('hr.employee.mobile')" prop="mobile" min-width="140" />
      <el-table-column :label="t('hr.employee.entryDate')" align="center" prop="entryDate" min-width="130" />
      <el-table-column :label="t('hr.employee.contractEndDate')" align="center" prop="contractEndDate" min-width="150" />
      <el-table-column :label="t('hr.employee.jobLevel')" align="center" prop="jobLevel" min-width="100" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_EMPLOYEE_STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-employee:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-employee:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无数据" />
      </template>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <EmployeeForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { HrEmployeeApi, HrEmployeeVO } from '@/api/system/hr/employee'
import EmployeeForm from './EmployeeForm.vue'

defineOptions({ name: 'SystemHrEmployee' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<HrEmployeeVO[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, name: undefined, employeeNo: undefined, employeeType: undefined, status: undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await HrEmployeeApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryParams.name = undefined; queryParams.employeeNo = undefined
  queryParams.employeeType = undefined; queryParams.status = undefined
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await HrEmployeeApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
