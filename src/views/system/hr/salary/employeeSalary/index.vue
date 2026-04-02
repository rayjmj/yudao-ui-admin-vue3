<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="员工ID" prop="employeeId">
        <el-input-number v-model="queryParams.employeeId" placeholder="员工ID" clearable class="!w-200px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-salary:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column label="员工ID" align="center" prop="employeeId" width="80" />
      <el-table-column label="基本工资" align="center" prop="baseSalary" width="100" />
      <el-table-column label="岗位工资" align="center" prop="postSalary" width="100" />
      <el-table-column label="绩效工资基数" align="center" prop="performanceSalary" width="120" />
      <el-table-column label="社保基数" align="center" prop="insuranceBase" width="100" />
      <el-table-column label="公积金基数" align="center" prop="housingFundBase" width="110" />
      <el-table-column label="工资卡银行" align="center" prop="bankName" show-overflow-tooltip />
      <el-table-column label="生效日期" align="center" prop="effectiveDate" width="110" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-salary:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-salary:delete']">删除</el-button>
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
import EmployeeSalaryForm from './EmployeeSalaryForm.vue'

defineOptions({ name: 'SystemHrEmployeeSalary' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<EmployeeSalaryVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, employeeId: undefined })

const getList = async () => { loading.value = true; try { const data = await EmployeeSalaryApi.getPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.employeeId = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await EmployeeSalaryApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
