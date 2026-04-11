<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.serviceQuality.complaint.list.touSuBianHao')" prop="complaintNo">
        <el-input v-model="queryParams.complaintNo" :placeholder="t('crm.ui.serviceQuality.complaint.list.qingShuRuTouSuBianHao')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.serviceQuality.complaint.complaint.touSuLeiXing')" prop="complaintType">
        <el-select v-model="queryParams.complaintType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.serviceQuality.complaint.list.chanPinZhiLiang')" :value="1" />
          <el-option :label="t('crm.ui.serviceQuality.complaint.list.baoZhuangWenTi')" :value="2" />
          <el-option :label="t('crm.ui.serviceQuality.complaint.list.yunShuSunHuai')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.daiChuLi')" :value="0" />
          <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.chuLiZhong')" :value="1" />
          <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.yiGuanBi')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:quality-complaint:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.serviceQuality.complaint.list.touSuBianHao')" align="center" prop="complaintNo" min-width="180px" />
      <el-table-column :label="t('crm.ui.serviceQuality.complaint.list.laiYuan')" align="center" prop="sourceType" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.sourceType === 1">经销商</el-tag>
          <el-tag v-else-if="scope.row.sourceType === 2" type="success">医院</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.serviceQuality.complaint.complaint.touSuLeiXing')" align="center" prop="complaintType" min-width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.complaintType === 1" type="danger">产品质量</el-tag>
          <el-tag v-else-if="scope.row.complaintType === 2" type="warning">包装问题</el-tag>
          <el-tag v-else-if="scope.row.complaintType === 3" type="info">运输损坏</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" align="center" prop="batchNo" min-width="150px" />
      <el-table-column :label="t('crm.ui.serviceQuality.complaint.complaint.wenTiMiaoShu')" align="center" prop="description" min-width="200px" />
      <el-table-column :label="t('crm.ui.serviceQuality.complaint.complaint.chuLiJieGuo')" align="center" prop="handleResult" min-width="110px">
        <template #default="scope">
          <el-tag v-if="scope.row.handleResult === 1" type="success">换货</el-tag>
          <el-tag v-else-if="scope.row.handleResult === 2" type="warning">退款</el-tag>
          <el-tag v-else-if="scope.row.handleResult === 3" type="danger">赔偿</el-tag>
          <el-tag v-else-if="scope.row.handleResult === 4" type="info">无效投诉</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="info">待处理</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">处理中</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">已关闭</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:quality-complaint:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:quality-complaint:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <ComplaintForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { QualityComplaintApi, QualityComplaintVO } from '@/api/crm/serviceQuality/complaint'
import ComplaintForm from './ComplaintForm.vue'

defineOptions({ name: 'CrmQualityComplaint' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<QualityComplaintVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, complaintNo: undefined, complaintType: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await QualityComplaintApi.getPage(queryParams)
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
    await QualityComplaintApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
