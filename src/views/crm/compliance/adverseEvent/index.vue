<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shiJianBianHao')" prop="eventNo">
        <el-input v-model="queryParams.eventNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuShiJianBianHao')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yanZhongChengDu')" prop="severity">
        <el-select v-model="queryParams.severity" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.compliance.adverseEvent.list.yiBan')" :value="1" />
          <el-option :label="t('crm.ui.compliance.adverseEvent.list.yanZhong')" :value="2" />
          <el-option :label="t('crm.ui.compliance.adverseEvent.list.weiJi')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shangBaoZhuangTai')" prop="nmpaReportStatus">
        <el-select v-model="queryParams.nmpaReportStatus" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.weiShangBao')" :value="0" />
          <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yiShangBao')" :value="1" />
          <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.fanKuiYiShou')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:adverse-event:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shiJianBianHao')" align="center" prop="eventNo" min-width="160px" />
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" align="center" prop="batchNo" min-width="140px" />
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.laiYuanLeiXing')" align="center" prop="sourceType" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.sourceType === 1">经销商</el-tag>
          <el-tag v-else-if="scope.row.sourceType === 2" type="warning">医院</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yanZhongChengDu')" align="center" prop="severity" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.severity === 1" type="info">一般</el-tag>
          <el-tag v-else-if="scope.row.severity === 2" type="warning">严重</el-tag>
          <el-tag v-else-if="scope.row.severity === 3" type="danger">危急</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shiJianMiaoShu')" align="center" prop="description" />
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.chuFaZhaoHui')" align="center" prop="triggerRecall" min-width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.triggerRecall ? 'danger' : 'info'">
            {{ scope.row.triggerRecall ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shangBaoZhuangTai')" align="center" prop="nmpaReportStatus" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.nmpaReportStatus === 0" type="info">未上报</el-tag>
          <el-tag v-else-if="scope.row.nmpaReportStatus === 1" type="warning">已上报</el-tag>
          <el-tag v-else-if="scope.row.nmpaReportStatus === 2" type="success">反馈已收</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="200px" fixed="right">
        <template #default="scope">
          <el-button link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 3">{{ t('crm.ui.compliance.adverseEvent.list.tiJiaoShenPi') }}</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['crm:adverse-event:update']"
            v-if="scope.row.status === 0 || scope.row.status === 3">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['crm:adverse-event:delete']"
            v-if="scope.row.status === 0">{{ t('common.delete') }}</el-button>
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
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleSubmit = async (id: number) => {
  try {
    await message.confirm('确认提交审批？')
    await AdverseEventApi.submit(id)
    message.success('提交成功')
    await getList()
  } catch {}
}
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
