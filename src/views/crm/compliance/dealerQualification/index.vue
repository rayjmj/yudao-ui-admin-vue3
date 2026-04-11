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
      <el-form-item :label="t('crm.ui.compliance.dealerQualification.dealerQualification.ziZhiLeiXing')" prop="qualType">
        <el-select v-model="queryParams.qualType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.yingYeZhiZhao')" :value="1" />
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.jingYingXuKeZheng')" :value="2" />
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.gSP')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.youXiao')" :value="0" />
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.jiJiangGuoQi')" :value="1" />
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.yiGuoQi')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer-qualification:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" align="center" prop="dealerName" min-width="160px" />
      <el-table-column :label="t('crm.ui.compliance.dealerQualification.dealerQualification.ziZhiLeiXing')" align="center" prop="qualType" min-width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.qualType === 1">营业执照</el-tag>
          <el-tag v-else-if="scope.row.qualType === 2" type="warning">经营许可证</el-tag>
          <el-tag v-else-if="scope.row.qualType === 3" type="success">GSP证书</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.compliance.dealerQualification.dealerQualification.ziZhiBianHao')" align="center" prop="qualNo" min-width="200px" />
      <el-table-column :label="t('crm.ui.compliance.dealerQualification.list.youXiaoQi')" align="center" min-width="200px">
        <template #default="scope">
          {{ scope.row.validFrom }} ~ {{ scope.row.validTo }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="success">有效</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">即将过期</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="danger">已过期</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer-qualification:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer-qualification:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DealerQualificationForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DealerQualificationApi, DealerQualificationVO } from '@/api/crm/compliance/dealerQualification'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import DealerQualificationForm from './DealerQualificationForm.vue'

defineOptions({ name: 'ComplianceDealerQualification' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DealerQualificationVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined, qualType: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerQualificationApi.getPage(queryParams)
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
    await DealerQualificationApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
})
</script>
