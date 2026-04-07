<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl38d0bf')" prop="dimensionType">
        <el-select v-model="queryParams.dimensionType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl806d7f')" :value="1" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl087555')" :value="2" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl0c32a3')" :value="3" />
          <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl6a62cc')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl81ce34')" prop="periodType">
        <el-select v-model="queryParams.periodType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl6d25c6')" :value="1" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lble53588')" :value="2" />
          <el-option :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl1a7434')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.lblf67531')" prop="periodValue">
        <el-input v-model="queryParams.periodValue" :placeholder="t('crm.ui.incentive.rebateRecord.rebateRecord.q1')" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:incentive:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column label="ID" align="center" prop="id" min-width="72" />
      <el-table-column :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl38d0bf')" align="center" prop="dimensionType" min-width="130">
        <template #default="{ row }">
          <el-tag v-if="row.dimensionType === 1">公司</el-tag>
          <el-tag v-else-if="row.dimensionType === 2" type="success">大区</el-tag>
          <el-tag v-else-if="row.dimensionType === 3" type="warning">个人</el-tag>
          <el-tag v-else-if="row.dimensionType === 4" type="info">经销商</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.salesTarget.salesTarget.lble1c5ee')" align="center" prop="productLine" min-width="130">
        <template #default="{ row }">
          <span v-if="row.productLine === 0">全部</span>
          <span v-else-if="row.productLine === 1">OK镜</span>
          <span v-else-if="row.productLine === 2">RGP</span>
          <span v-else-if="row.productLine === 3">护理液</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl81ce34')" align="center" prop="periodType" min-width="110">
        <template #default="{ row }">
          <span v-if="row.periodType === 1">年度</span>
          <span v-else-if="row.periodType === 2">季度</span>
          <span v-else>月度</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.commissionRecord.commissionRecord.lblf67531')" align="center" prop="periodValue" min-width="130" />
      <el-table-column :label="t('crm.ui.incentive.salesTarget.salesTarget.lbl472e3b')" align="right" prop="targetAmount" min-width="140">
        <template #default="{ row }">{{ row.targetAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.salesTarget.salesTarget.lblcad41f')" align="right" prop="actualAmount" min-width="140">
        <template #default="{ row }">{{ row.actualAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.salesTarget.list.lbl828c10')" align="center" prop="completionRate" min-width="160">
        <template #default="{ row }">
          <el-progress :percentage="row.completionRate || 0" :color="row.completionRate >= 100 ? '#67C23A' : '#E6A23C'" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" align="center" prop="remark" min-width="140" show-overflow-tooltip />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:incentive:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:incentive:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <SalesTargetForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SalesTargetApi, SalesTargetVO } from '@/api/crm/incentive'
import SalesTargetForm from './SalesTargetForm.vue'

defineOptions({ name: 'CrmSalesTarget' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<SalesTargetVO[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  dimensionType: undefined, periodType: undefined, periodValue: undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await SalesTargetApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryParams.dimensionType = undefined
  queryParams.periodType = undefined
  queryParams.periodValue = undefined
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await SalesTargetApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
