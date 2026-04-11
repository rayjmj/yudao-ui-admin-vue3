<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" prop="dealerId">
        <GenericRemoteIdSelect
          v-model="queryParams.dealerId"
          :placeholder="t('crm.ui.compliance.dealerQualification.dealerQualification.qingXuanZeJingXiaoShang')"
          class="!w-240px"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
        />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.dealer.projectFiling.list.daiShen')" :value="0" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiTongGuo')" :value="1" />
          <el-option :label="t('crm.ui.dealer.projectFiling.list.yiBoHui')" :value="2" />
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.yiGuoQi')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer-filing:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.dealer.projectFiling.projectFiling.baoBeiBianHao')" align="center" prop="filingNo" min-width="160px" />
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" align="center" prop="dealerName" min-width="140px" />
      <el-table-column :label="t('crm.ui.dealer.projectFiling.projectFiling.muBiaoYiYuan')" align="center" prop="customerName" min-width="140px" />
      <el-table-column :label="t('crm.ui.business.detail.list.chanPin')" align="center" prop="productName" min-width="140px" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="warning">待审</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">已通过</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="danger">已驳回</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="info">已过期</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.dealer.projectFiling.projectFiling.baoHuQiJieZhi')" align="center" prop="protectEndDate" min-width="120px" />
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" align="center" prop="remark" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="200px" fixed="right">
        <template #default="scope">
          <el-button link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3">{{ t('crm.ui.compliance.adverseEvent.list.tiJiaoShenPi') }}</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['crm:dealer-filing:update']"
            v-if="scope.row.status === 0 || scope.row.status === 3">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['crm:dealer-filing:delete']"
            v-if="scope.row.status === 0">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <ProjectFilingForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DealerProjectFilingApi, DealerProjectFilingVO } from '@/api/crm/dealerProjectFiling'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import ProjectFilingForm from './ProjectFilingForm.vue'

defineOptions({ name: 'CrmDealerProjectFiling' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DealerProjectFilingVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerProjectFilingApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleSubmit = async (id: number) => {
  try {
    await message.confirm('确认提交审批？')
    await DealerProjectFilingApi.submit(id)
    message.success('提交成功')
    await getList()
  } catch {}
}
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DealerProjectFilingApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
})
</script>
