<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuMingCheng')" prop="accountName">
        <el-input v-model="queryParams.accountName" :placeholder="t('erp.ui.finance.chartofaccount.chartOfAccount.qingShuRuKeMuMingCheng')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuBianMa')" prop="accountCode">
        <el-input v-model="queryParams.accountCode" :placeholder="t('erp.ui.finance.chartofaccount.list.qingShuRuKeMuBianMa')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.chartofaccount.chartOfAccount.genLeiXing')" prop="rootType">
        <el-select v-model="queryParams.rootType" :placeholder="t('crm.ui.incentive.salesTarget.salesTarget.quanBu')" clearable class="!w-150px">
          <el-option :label="t('erp.ui.finance.chartofaccount.chartOfAccount.ziChan')" :value="1" />
          <el-option :label="t('erp.ui.finance.chartofaccount.chartOfAccount.fuZhai')" :value="2" />
          <el-option :label="t('erp.ui.finance.chartofaccount.chartOfAccount.gongTong')" :value="3" />
          <el-option :label="t('erp.ui.finance.chartofaccount.chartOfAccount.quanYi')" :value="4" />
          <el-option :label="t('erp.ui.finance.chartofaccount.chartOfAccount.chengBen')" :value="5" />
          <el-option :label="t('erp.ui.finance.chartofaccount.chartOfAccount.sunYi')" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:chart-of-account:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button type="danger" plain @click="toggleExpandAll">
          <Icon icon="ep:sort" class="mr-5px" /> {{ t('erp.ui.finance.chartofaccount.list.zhanKaiZheDie') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      row-key="id"
      :default-expand-all="isExpandAll"
      v-if="refreshTable"
      table-layout="auto"
    >
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuBianMa')" prop="accountCode" min-width="160" />
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuMingCheng')" prop="accountName" min-width="180" />
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.genLeiXing')" align="center" prop="rootType" min-width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.rootType === 1">资产</el-tag>
          <el-tag v-else-if="scope.row.rootType === 2" type="warning">负债</el-tag>
          <el-tag v-else-if="scope.row.rootType === 3" type="info">共同</el-tag>
          <el-tag v-else-if="scope.row.rootType === 4" type="success">权益</el-tag>
          <el-tag v-else-if="scope.row.rootType === 5" type="danger">成本</el-tag>
          <el-tag v-else-if="scope.row.rootType === 6" type="info">损益</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.yuEFangXiang')" align="center" prop="balanceDirection" min-width="90">
        <template #default="scope">
          {{ scope.row.balanceDirection === 1 ? '借' : '贷' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.chartofaccount.list.keMuZu')" align="center" prop="isGroup" min-width="80">
        <template #default="scope">
          <el-tag :type="scope.row.isGroup ? 'warning' : 'success'" size="small">
            {{ scope.row.isGroup ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.account.account.paiXu')" align="center" prop="sort" min-width="80" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="80">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" align="center" prop="remark" min-width="120" />
      <el-table-column :label="t('common.operate')" align="center" min-width="200">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('create', undefined, scope.row.id)"
            v-hasPermi="['erp:chart-of-account:create']"
          >{{ t('erp.ui.finance.chartofaccount.list.tianJiaZiKeMu') }}</el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:chart-of-account:update']"
          >{{ t('common.edit') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:chart-of-account:delete']"
          >{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <ChartOfAccountForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { handleTree } from '@/utils/tree'
import { ChartOfAccountApi, ChartOfAccountVO } from '@/api/erp/finance/chartofaccount'
import ChartOfAccountForm from './ChartOfAccountForm.vue'

defineOptions({ name: 'ErpChartOfAccount' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<ChartOfAccountVO[]>([])
const queryParams = reactive({
  accountName: undefined,
  accountCode: undefined,
  rootType: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await ChartOfAccountApi.getChartOfAccountList(queryParams)
    list.value = handleTree(data, 'id', 'parentId')
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number, parentId?: number) => {
  formRef.value.open(type, id, parentId)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ChartOfAccountApi.deleteChartOfAccount(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const isExpandAll = ref(true)
const refreshTable = ref(true)
const toggleExpandAll = async () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  await nextTick()
  refreshTable.value = true
}

onMounted(() => { getList() })
</script>
