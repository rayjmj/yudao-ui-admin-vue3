<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.incentive.commission.list.yuanGong')" prop="userId">
        <GenericRemoteIdSelect
          v-model="queryParams.userId"
          :placeholder="t('crm.ui.business.business.shuRuXingMingZhangHaoHuoShouJiHaoSouSuo')"
          class="!w-240px"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（#${u.id}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRecord.commissionRecord.zhouQiZhi')" prop="periodValue">
        <el-input v-model="queryParams.periodValue" :placeholder="t('crm.ui.incentive.commissionRecord.commissionRecord.ruV3')" clearable class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commission.list.shenHeZhuangTai')" prop="auditStatus">
        <el-select v-model="queryParams.auditStatus" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.incentive.commissionRecord.commissionRecord.daiShenHe')" :value="0" />
          <el-option :label="t('crm.ui.incentive.commissionRecord.commissionRecord.shenHeZhong')" :value="1" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiTongGuo')" :value="2" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiBoHui')" :value="3" />
        </el-select>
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
      <el-table-column :label="t('crm.ui.incentive.commissionRecord.list.iD')" align="center" prop="userId" min-width="120" />
      <el-table-column :label="t('crm.ui.incentive.commissionRecord.list.zhouQi')" align="center" prop="periodValue" min-width="120" />
      <el-table-column :label="t('crm.ui.incentive.commissionRecord.commissionRecord.jiShuJinE')" align="right" prop="baseAmount" min-width="140">
        <template #default="{ row }">{{ row.baseAmount?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.commission.list.tiChengJinE')" align="right" prop="commissionAmount" min-width="160">
        <template #default="{ row }">
          <span style="color: #E6A23C; font-weight: bold">{{ row.commissionAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.commission.list.shenHeZhuangTai')" align="center" prop="auditStatus" min-width="120">
        <template #default="{ row }">
          <el-tag v-if="row.auditStatus === 0" type="info">待审核</el-tag>
          <el-tag v-else-if="row.auditStatus === 1" type="warning">审核中</el-tag>
          <el-tag v-else-if="row.auditStatus === 2" type="success">已通过</el-tag>
          <el-tag v-else type="danger">已驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.commissionRecord.commissionRecord.faFangZhuangTai')" align="center" prop="paymentStatus" min-width="130">
        <template #default="{ row }">
          <el-tag v-if="row.paymentStatus === 0" type="info">未发放</el-tag>
          <el-tag v-else type="success">已发放</el-tag>
        </template>
      </el-table-column>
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
  <CommissionRecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { CommissionRecordApi, CommissionRecordVO } from '@/api/crm/incentive'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import CommissionRecordForm from './CommissionRecordForm.vue'

defineOptions({ name: 'CrmCommissionRecord' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<CommissionRecordVO[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, userId: undefined, periodValue: undefined, auditStatus: undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await CommissionRecordApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryParams.userId = undefined; queryParams.periodValue = undefined; queryParams.auditStatus = undefined
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await CommissionRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
