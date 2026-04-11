<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" prop="dealerId">
        <GenericRemoteIdSelect
          v-model="queryParams.dealerId"
          class="!w-240px"
          :placeholder="t('crm.ui.incentive.rebate.list.shuRuJingXiaoShangMingCheng')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => d.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commission.list.zhangQi')" prop="periodValue">
        <el-input v-model="queryParams.periodValue" :placeholder="t('crm.ui.incentive.commission.list.ru')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" stripe table-layout="auto">
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" align="center" prop="dealerId" min-width="120" />
      <el-table-column :label="t('crm.ui.incentive.commission.list.zhangQi')" align="center" prop="periodValue" min-width="120" />
      <el-table-column :label="t('crm.ui.incentive.rebate.list.caiGouJinE')" align="right" prop="purchaseAmount" min-width="150">
        <template #default="scope">
          {{ scope.row.purchaseAmount?.toFixed(2) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.rebate.list.fanLiJinE')" align="right" prop="rebateAmount" min-width="150">
        <template #default="scope">
          <span style="font-weight: bold; color: var(--el-color-warning)">
            {{ scope.row.rebateAmount?.toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.commission.list.shenHeZhuangTai')" align="center" prop="auditStatus" min-width="120">
        <template #default="scope">
          <el-tag v-if="scope.row.auditStatus === 0" type="info">待审核</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 1" type="warning">审核中</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 2" type="success">已通过</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 3" type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RebateRecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { RebateRecordApi, RebateRecordVO } from '@/api/crm/incentive'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import RebateRecordForm from '../rebateRecord/RebateRecordForm.vue'

defineOptions({ name: 'CrmRebate' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(false)
const total = ref(0)
const list = ref<RebateRecordVO[]>([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  dealerId: undefined,
  periodValue: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await RebateRecordApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await RebateRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
