<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="客户" prop="customerId">
        <el-select v-model="queryParams.customerId" placeholder="请选择客户" clearable filterable class="!w-240px">
          <el-option v-for="c in customerList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="医师姓名" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入医师姓名" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="KOL级别" prop="kolLevel">
        <el-select v-model="queryParams.kolLevel" placeholder="请选择KOL级别" clearable class="!w-240px">
          <el-option label="国家级" :value="1" />
          <el-option label="省级" :value="2" />
          <el-option label="区域级" :value="3" />
          <el-option label="普通" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:doctor:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="医师姓名" align="center" prop="name" width="120px" />
      <el-table-column label="所属客户" align="center" prop="customerName" width="160px" />
      <el-table-column label="所属科室" align="center" prop="departmentName" width="120px" />
      <el-table-column label="职称" align="center" prop="title" width="120px" />
      <el-table-column label="专业方向" align="center" prop="specialty" width="140px" />
      <el-table-column label="KOL级别" align="center" prop="kolLevel" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.kolLevel === 1" type="danger">国家级</el-tag>
          <el-tag v-else-if="scope.row.kolLevel === 2" type="warning">省级</el-tag>
          <el-tag v-else-if="scope.row.kolLevel === 3">区域级</el-tag>
          <el-tag v-else type="info">普通</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="培训认证" align="center" prop="trainingCertified" width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.trainingCertified ? 'success' : 'info'">
            {{ scope.row.trainingCertified ? '已认证' : '未认证' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:doctor:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:doctor:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DoctorForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DoctorApi, DoctorVO } from '@/api/crm/doctor'
import * as CustomerApi from '@/api/crm/customer'
import DoctorForm from './DoctorForm.vue'

defineOptions({ name: 'CrmDoctor' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DoctorVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, customerId: undefined, name: undefined, kolLevel: undefined })
const queryFormRef = ref()
const customerList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await DoctorApi.getPage(queryParams)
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
    await DoctorApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  try { customerList.value = await CustomerApi.getCustomerSimpleList() } catch {}
})
</script>
