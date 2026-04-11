<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.uDI')" prop="udiCode">
        <el-input v-model="queryParams.udiCode" :placeholder="t('crm.ui.compliance.udiTrace.udiTrace.uDI2')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" prop="batchNo">
        <el-input v-model="queryParams.batchNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuPiCiHao')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.zhuiSuZhuangTai')" prop="traceStatus">
        <el-select v-model="queryParams.traceStatus" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.zaiKu')" :value="1" />
          <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.yiChuKu')" :value="2" />
          <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.yiDaoYuan')" :value="3" />
          <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.yiZhaoHui')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:udi-trace:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.compliance.udiTrace.udiTrace.uDI')" align="center" prop="udiCode" min-width="200px" />
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" align="center" prop="batchNo" min-width="140px" />
      <el-table-column :label="t('crm.ui.compliance.udiTrace.udiTrace.xuLieHao')" align="center" prop="serialNo" min-width="140px" />
      <el-table-column :label="t('crm.ui.compliance.udiTrace.udiTrace.shengChanRiQi')" align="center" prop="manufactureDate" min-width="120px" />
      <el-table-column :label="t('crm.ui.compliance.udiTrace.udiTrace.youXiaoQiZhi')" align="center" prop="expiryDate" min-width="120px" />
      <el-table-column :label="t('crm.ui.compliance.udiTrace.udiTrace.zhuiSuZhuangTai')" align="center" prop="traceStatus" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.traceStatus === 1">在库</el-tag>
          <el-tag v-else-if="scope.row.traceStatus === 2" type="warning">已出库</el-tag>
          <el-tag v-else-if="scope.row.traceStatus === 3" type="success">已到院</el-tag>
          <el-tag v-else-if="scope.row.traceStatus === 4" type="danger">已召回</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:udi-trace:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:udi-trace:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <UdiTraceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { UdiTraceApi, UdiTraceVO } from '@/api/crm/compliance/udiTrace'
import UdiTraceForm from './UdiTraceForm.vue'

defineOptions({ name: 'ComplianceUdiTrace' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<UdiTraceVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, udiCode: undefined, batchNo: undefined, traceStatus: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await UdiTraceApi.getPage(queryParams)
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
    await UdiTraceApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => { await getList() })
</script>
