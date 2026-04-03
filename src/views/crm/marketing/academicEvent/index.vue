<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="活动名称" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入活动名称" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option label="待启动" :value="0" />
          <el-option label="进行中" :value="1" />
          <el-option label="已结束" :value="2" />
          <el-option label="已取消" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="活动名称" align="center" prop="name" min-width="160px" />
      <el-table-column label="活动类型" align="center" prop="eventType" width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.eventType === 1">全国年会</el-tag>
          <el-tag v-else-if="scope.row.eventType === 2" type="success">区域沙龙</el-tag>
          <el-tag v-else-if="scope.row.eventType === 3" type="warning">科室会</el-tag>
          <el-tag v-else-if="scope.row.eventType === 4" type="danger">手术演示</el-tag>
          <el-tag v-else type="info">未知</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="info">待启动</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">进行中</el-tag>
          <el-tag v-else-if="scope.row.status === 2">已结束</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="开始时间 ~ 结束时间" align="center" min-width="340px">
        <template #default="scope">
          <span>{{ formatDate(scope.row.startTime) }} ~ {{ formatDate(scope.row.endTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="地点" align="center" prop="location" min-width="140px" />
      <el-table-column label="预算金额" align="right" prop="budgetAmount" width="120px">
        <template #default="scope">
          {{ scope.row.budgetAmount != null ? scope.row.budgetAmount.toFixed(2) : '' }}
        </template>
      </el-table-column>
      <el-table-column label="实际费用" align="right" prop="actualCost" width="120px">
        <template #default="scope">
          {{ scope.row.actualCost != null ? scope.row.actualCost.toFixed(2) : '' }}
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <AcademicEventForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter, formatDate } from '@/utils/formatTime'
import { AcademicEventApi, AcademicEventVO } from '@/api/crm/marketing/academicEvent'
import AcademicEventForm from './AcademicEventForm.vue'

defineOptions({ name: 'CrmAcademicEvent' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<AcademicEventVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AcademicEventApi.getPage(queryParams)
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
    await AcademicEventApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
