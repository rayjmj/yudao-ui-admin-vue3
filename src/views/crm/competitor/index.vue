<template>
  <div>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.competitor.customer')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="queryParams.customerId"
          class="!w-240px"
          :placeholder="t('crm.competitor.customerPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.competitor.eventType')" prop="eventType">
        <el-select v-model="queryParams.eventType" :placeholder="t('crm.competitor.eventTypePlaceholder')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.CRM_COMPETITOR_EVENT_TYPE)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.competitor.competitorBrand')" prop="competitorBrand">
        <el-input v-model="queryParams.competitorBrand" :placeholder="t('crm.competitor.competitorBrandPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:competitor-record:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.competitor.customerName')" align="center" prop="customerName" min-width="160px" />
      <el-table-column :label="t('crm.competitor.departmentName')" align="center" prop="departmentName" min-width="120px" />
      <el-table-column :label="t('crm.competitor.competitorBrand')" align="center" prop="competitorBrand" min-width="140px" />
      <el-table-column :label="t('crm.competitor.competitorProduct')" align="center" prop="competitorProduct" min-width="140px" />
      <el-table-column :label="t('crm.competitor.eventType')" align="center" prop="eventType" min-width="120px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_COMPETITOR_EVENT_TYPE" :value="scope.row.eventType" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.competitor.content')" align="center" prop="content" />
      <el-table-column :label="t('crm.competitor.recordDate')" align="center" prop="recordDate" min-width="120px" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:competitor-record:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:competitor-record:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <CompetitorRecordForm ref="formRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { CompetitorRecordApi, CompetitorRecordVO } from '@/api/crm/competitorRecord'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import CompetitorRecordForm from './CompetitorRecordForm.vue'

defineOptions({ name: 'CrmCompetitorRecord' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<CompetitorRecordVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10, customerId: undefined, eventType: undefined, competitorBrand: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await CompetitorRecordApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await CompetitorRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
})
</script>
