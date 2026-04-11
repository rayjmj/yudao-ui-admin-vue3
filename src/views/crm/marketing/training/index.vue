<template>
  <div class="min-h-0">
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.marketing.training.training.peiXunMingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.ui.incentive.rebatePolicy.list.qingShuRu')" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.marketing.training.training.peiXunLeiXing')" prop="trainingType">
        <el-select v-model="queryParams.trainingType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.marketing.training.training.oK')" :value="1" />
          <el-option :label="t('crm.ui.marketing.training.training.rGP')" :value="2" />
          <el-option :label="t('crm.ui.marketing.training.training.huLiZhiDao')" :value="3" />
          <el-option :label="t('crm.ui.marketing.training.training.qiTa')" :value="4" />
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
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.marketing.training.training.peiXunMingCheng')" align="center" prop="name" min-width="150" />
      <el-table-column :label="t('crm.ui.marketing.training.training.peiXunLeiXing')" align="center" prop="trainingType" min-width="120">
        <template #default="{ row }">
          <el-tag v-if="row.trainingType === 1">OK镜验配</el-tag>
          <el-tag v-else-if="row.trainingType === 2" type="success">RGP验配</el-tag>
          <el-tag v-else-if="row.trainingType === 3" type="warning">护理指导</el-tag>
          <el-tag v-else type="info">其他</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.marketing.training.list.peiXunShiJian')" align="center" min-width="180">
        <template #default="{ row }">
          {{ row.startTime ? formatDate(row.startTime, 'YYYY-MM-DD') : '' }}
          ~
          {{ row.endTime ? formatDate(row.endTime, 'YYYY-MM-DD') : '' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.marketing.academicEvent.academicEvent.diDian')" align="center" prop="location" min-width="120" />
      <el-table-column :label="t('crm.ui.marketing.training.training.peiXunFeiYong')" align="right" prop="budgetAmount" min-width="130">
        <template #default="{ row }">{{ row.budgetAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <TrainingForm ref="formRef" @success="getList" />
  </div>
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
  } catch {} finally { loading.value = false }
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
