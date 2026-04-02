<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="100px">
      <el-form-item label="注册证编号" prop="certNo">
        <el-input v-model="queryParams.certNo" placeholder="请输入注册证编号" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="器械分类" prop="deviceClass">
        <el-select v-model="queryParams.deviceClass" placeholder="请选择" clearable class="!w-240px">
          <el-option label="一类" :value="1" />
          <el-option label="二类" :value="2" />
          <el-option label="三类" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="有效" :value="0" />
          <el-option label="即将过期" :value="1" />
          <el-option label="已过期" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:registration-cert:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="注册证编号" align="center" prop="certNo" width="180px" />
      <el-table-column label="注册证名称" align="center" prop="certName" width="200px" />
      <el-table-column label="器械分类" align="center" prop="deviceClass" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.deviceClass === 1" type="success">一类</el-tag>
          <el-tag v-else-if="scope.row.deviceClass === 2" type="warning">二类</el-tag>
          <el-tag v-else-if="scope.row.deviceClass === 3" type="danger">三类</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="注册人" align="center" prop="registrant" width="140px" />
      <el-table-column label="生产企业" align="center" prop="manufacturer" width="140px" />
      <el-table-column label="有效期" align="center" width="200px">
        <template #default="scope">
          {{ scope.row.validFrom }} ~ {{ scope.row.validTo }}
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">有效</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">即将过期</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="danger">已过期</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:registration-cert:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:registration-cert:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RegistrationCertForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { RegistrationCertApi, RegistrationCertVO } from '@/api/crm/compliance/registrationCert'
import RegistrationCertForm from './RegistrationCertForm.vue'

defineOptions({ name: 'ComplianceRegistrationCert' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<RegistrationCertVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, certNo: undefined, deviceClass: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await RegistrationCertApi.getPage(queryParams)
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
    await RegistrationCertApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => { await getList() })
</script>
