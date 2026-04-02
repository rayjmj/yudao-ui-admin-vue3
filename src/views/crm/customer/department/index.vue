<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="客户" prop="customerId">
        <el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable filterable class="!w-240px">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="科室名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入科室名称" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:customer-department:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="科室名称" align="center" prop="name" width="160px" />
      <el-table-column label="所属客户" align="center" prop="customerName" width="160px" />
      <el-table-column label="联系人" align="center" prop="contactPerson" width="120px" />
      <el-table-column label="联系电话" align="center" prop="contactMobile" width="140px" />
      <el-table-column label="已安装设备" align="center" prop="installedDevices" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:customer-department:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:customer-department:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DepartmentForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { CustomerDepartmentApi, CustomerDepartmentVO } from '@/api/crm/customerDepartment'
import * as CustomerApi from '@/api/crm/customer'
import DepartmentForm from './DepartmentForm.vue'

defineOptions({ name: 'CrmCustomerDepartment' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<CustomerDepartmentVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, customerId: undefined, name: undefined })
const queryFormRef = ref()
const customerList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await CustomerDepartmentApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await CustomerDepartmentApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
})
</script>
