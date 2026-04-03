<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="培训名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入" clearable class="!w-200px" />
      </el-form-item>
      <el-form-item label="培训类型" prop="trainingType">
        <el-select v-model="queryParams.trainingType" placeholder="请选择" clearable class="!w-200px">
          <el-option label="OK镜验配" :value="1" />
          <el-option label="RGP验配" :value="2" />
          <el-option label="护理指导" :value="3" />
          <el-option label="其他" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="培训名称" align="center" prop="name" min-width="150" />
      <el-table-column label="培训类型" align="center" prop="trainingType" width="120">
        <template #default="{ row }">
          <el-tag v-if="row.trainingType === 1">OK镜验配</el-tag>
          <el-tag v-else-if="row.trainingType === 2" type="success">RGP验配</el-tag>
          <el-tag v-else-if="row.trainingType === 3" type="warning">护理指导</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="培训时间" align="center" min-width="180">
        <template #default="{ row }">
          {{ row.startTime ? formatDate(row.startTime, 'YYYY-MM-DD') : '' }}
          ~
          {{ row.endTime ? formatDate(row.endTime, 'YYYY-MM-DD') : '' }}
        </template>
      </el-table-column>
      <el-table-column label="地点" align="center" prop="location" min-width="120" />
      <el-table-column label="培训费用" align="right" prop="budgetAmount" width="130">
        <template #default="{ row }">{{ row.budgetAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <TrainingForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { TrainingApi, TrainingVO } from '@/api/crm/marketing/training'
import TrainingForm from './TrainingForm.vue'

defineOptions({ name: 'CrmTraining' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<TrainingVO[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, name: undefined, trainingType: undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await TrainingApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryParams.name = undefined; queryParams.trainingType = undefined
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await TrainingApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
