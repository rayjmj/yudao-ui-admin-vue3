<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="姓名" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入姓名" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="工号" prop="employeeNo">
        <el-input v-model="queryParams.employeeNo" placeholder="请输入工号" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="员工类型" prop="employeeType">
        <el-select v-model="queryParams.employeeType" placeholder="请选择" clearable class="!w-200px">
          <el-option label="正式" :value="1" />
          <el-option label="试用" :value="2" />
          <el-option label="实习" :value="3" />
          <el-option label="外包" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-200px">
          <el-option label="在职" :value="0" />
          <el-option label="离职" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-employee:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="工号" align="center" prop="employeeNo" width="100" />
      <el-table-column label="姓名" align="center" prop="name" width="100" />
      <el-table-column label="性别" align="center" prop="gender" width="60">
        <template #default="{ row }">{{ row.gender === 1 ? '男' : row.gender === 2 ? '女' : '' }}</template>
      </el-table-column>
      <el-table-column label="学历" align="center" prop="education" width="80">
        <template #default="{ row }">
          <span v-if="row.education === 1">高中</span>
          <span v-else-if="row.education === 2">大专</span>
          <span v-else-if="row.education === 3">本科</span>
          <span v-else-if="row.education === 4">硕士</span>
          <span v-else-if="row.education === 5">博士</span>
        </template>
      </el-table-column>
      <el-table-column label="员工类型" align="center" prop="employeeType" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.employeeType === 1" type="success">正式</el-tag>
          <el-tag v-else-if="row.employeeType === 2" type="warning">试用</el-tag>
          <el-tag v-else-if="row.employeeType === 3" type="info">实习</el-tag>
          <el-tag v-else type="danger">外包</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="入职日期" align="center" prop="entryDate" width="120" />
      <el-table-column label="合同到期" align="center" prop="contractEndDate" width="120" />
      <el-table-column label="职级" align="center" prop="jobLevel" width="60" />
      <el-table-column label="状态" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">在职</el-tag>
          <el-tag v-else type="danger">离职</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-employee:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-employee:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <EmployeeForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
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
  } finally { loading.value = false }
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
