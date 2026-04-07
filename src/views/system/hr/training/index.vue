<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.training.name')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('hr.training.namePlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.training.statusFilterPlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.HR_TRAINING_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('hr.training.name')" prop="name" min-width="160" />
      <el-table-column :label="t('hr.training.targetAudience')" prop="targetAudience" min-width="120" />
      <el-table-column :label="t('hr.training.startDate')" align="center" prop="startDate" min-width="130" />
      <el-table-column :label="t('hr.training.endDate')" align="center" prop="endDate" min-width="130" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="110">
        <template #default="{ row }">
          <dict-tag :type="DICT_TYPE.HR_TRAINING_STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.remark')" prop="remark" min-width="140" show-overflow-tooltip />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty :description="t('hr.salary.noData')" />
      </template>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <TrainingPlanForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { TrainingPlanApi, TrainingPlanVO } from '@/api/system/hr/recruitment'
import TrainingPlanForm from './TrainingPlanForm.vue'

defineOptions({ name: 'HrTraining' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<TrainingPlanVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await TrainingPlanApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await TrainingPlanApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}
onMounted(() => getList())
</script>
