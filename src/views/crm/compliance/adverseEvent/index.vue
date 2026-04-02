<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="80px">
      <el-form-item label="事件编号" prop="eventNo">
        <el-input v-model="queryParams.eventNo" placeholder="请输入事件编号" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="严重程度" prop="severity">
        <el-select v-model="queryParams.severity" placeholder="请选择" clearable class="!w-240px">
          <el-option label="一般" :value="1" />
          <el-option label="严重" :value="2" />
          <el-option label="危急" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="上报状态" prop="nmpaReportStatus">
        <el-select v-model="queryParams.nmpaReportStatus" placeholder="请选择" clearable class="!w-240px">
          <el-option label="未上报" :value="0" />
          <el-option label="已上报" :value="1" />
          <el-option label="反馈已收" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:adverse-event:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="事件编号" align="center" prop="eventNo" width="160px" />
      <el-table-column label="批次号" align="center" prop="batchNo" width="140px" />
      <el-table-column label="来源类型" align="center" prop="sourceType" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.sourceType === 1">经销商</el-tag>
          <el-tag v-else-if="scope.row.sourceType === 2" type="warning">医院</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="严重程度" align="center" prop="severity" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.severity === 1" type="info">一般</el-tag>
          <el-tag v-else-if="scope.row.severity === 2" type="warning">严重</el-tag>
          <el-tag v-else-if="scope.row.severity === 3" type="danger">危急</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="事件描述" align="center" prop="description" />
      <el-table-column label="触发召回" align="center" prop="triggerRecall" width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.triggerRecall ? 'danger' : 'info'">
            {{ scope.row.triggerRecall ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上报状态" align="center" prop="nmpaReportStatus" width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.nmpaReportStatus === 0" type="info">未上报</el-tag>
          <el-tag v-else-if="scope.row.nmpaReportStatus === 1" type="warning">已上报</el-tag>
          <el-tag v-else-if="scope.row.nmpaReportStatus === 2" type="success">反馈已收</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:adverse-event:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:adverse-event:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <AdverseEventForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { AdverseEventApi, AdverseEventVO } from '@/api/crm/compliance/adverseEvent'
import AdverseEventForm from './AdverseEventForm.vue'

defineOptions({ name: 'ComplianceAdverseEvent' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<AdverseEventVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, eventNo: undefined, severity: undefined, nmpaReportStatus: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AdverseEventApi.getPage(queryParams)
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
    await AdverseEventApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => { await getList() })
</script>
