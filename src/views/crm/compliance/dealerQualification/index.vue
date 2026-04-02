<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="经销商" prop="dealerId">
        <el-select v-model="queryParams.dealerId" placeholder="请选择经销商" clearable filterable class="!w-240px">
          <el-option v-for="d in dealerList" :key="d.id" :label="d.name" :value="d.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="资质类型" prop="qualType">
        <el-select v-model="queryParams.qualType" placeholder="请选择" clearable class="!w-240px">
          <el-option label="营业执照" :value="1" />
          <el-option label="经营许可证" :value="2" />
          <el-option label="GSP证书" :value="3" />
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
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer-qualification:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="经销商" align="center" prop="dealerName" width="160px" />
      <el-table-column label="资质类型" align="center" prop="qualType" width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.qualType === 1">营业执照</el-tag>
          <el-tag v-else-if="scope.row.qualType === 2" type="warning">经营许可证</el-tag>
          <el-tag v-else-if="scope.row.qualType === 3" type="success">GSP证书</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="资质编号" align="center" prop="qualNo" width="200px" />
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
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer-qualification:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer-qualification:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DealerQualificationForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DealerQualificationApi, DealerQualificationVO } from '@/api/crm/compliance/dealerQualification'
import { DealerApi } from '@/api/crm/dealer'
import DealerQualificationForm from './DealerQualificationForm.vue'

defineOptions({ name: 'ComplianceDealerQualification' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DealerQualificationVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined, qualType: undefined, status: undefined })
const queryFormRef = ref()
const dealerList = ref<any[]>([])

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerQualificationApi.getPage(queryParams)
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
    await DealerQualificationApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
  dealerList.value = await DealerApi.getDealerSimpleList()
})
</script>
