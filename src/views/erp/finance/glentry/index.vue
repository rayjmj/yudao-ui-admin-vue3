<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.glentry.list.keMu')" prop="accountId">
        <el-select v-model="queryParams.accountId" :placeholder="t('erp.ui.finance.glentry.list.qingXuanZeKeMu')" clearable filterable class="!w-240px">
          <el-option v-for="item in accountList" :key="item.id" :label="`${item.accountCode} - ${item.accountName}`" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankstatement.list.pingZhengLeiXing')" prop="voucherType">
        <el-select v-model="queryParams.voucherType" :placeholder="t('erp.ui.finance.bankstatement.list.qingXuanZePingZhengLeiXing')" clearable class="!w-150px">
          <el-option :label="t('erp.ui.finance.glentry.list.jiZhangPingZheng')" value="journal" />
          <el-option :label="t('erp.ui.finance.glentry.list.yinHangZhuanZhang')" value="transfer" />
          <el-option :label="t('erp.ui.finance.bankstatement.list.fuKuanDan')" value="payment" />
          <el-option :label="t('erp.ui.finance.bankstatement.list.shouKuanDan')" value="receipt" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.glentry.list.guoZhangRiQi')" prop="postingDate">
        <el-date-picker
          v-model="postingDateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          :start-placeholder="t('crm.ui.statistics.customer.list.kaiShiRiQi')"
          :end-placeholder="t('crm.ui.statistics.customer.list.jieShuRiQi')"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" prop="fiscalYearId">
        <el-select
          v-model="queryParams.fiscalYearId"
          :placeholder="t('common.selectText')"
          clearable
          filterable
          class="!w-200px"
          @change="onYearChange"
        >
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.closing.list.kuaiJiQiJian')" prop="fiscalPeriodId">
        <el-select v-model="queryParams.fiscalPeriodId" :placeholder="t('common.selectText')" clearable class="!w-200px">
          <el-option v-for="item in periodList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      :show-summary="list.length > 0"
      :summary-method="getSummary"
      table-layout="auto"
    >
      <el-table-column :label="t('erp.ui.finance.glentry.list.guoZhangRiQi')" align="center" prop="postingDate" min-width="110" />
      <el-table-column :label="t('erp.ui.finance.glentry.list.pingZhengHao')" align="center" prop="voucherNo" min-width="140" />
      <el-table-column :label="t('erp.ui.finance.bankstatement.list.pingZhengLeiXing')" align="center" prop="voucherType" min-width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.voucherType === 'journal'">记账凭证</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 'transfer'" type="warning">银行转账</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 'payment'" type="danger">付款单</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 'receipt'" type="success">收款单</el-tag>
          <el-tag v-else type="info">{{ scope.row.voucherType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuBianMa')" align="center" prop="accountCode" min-width="110" />
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuMingCheng')" align="center" prop="accountName" min-width="140" />
      <el-table-column :label="t('erp.ui.finance.glentry.list.zhaiYao')" align="center" prop="remark" min-width="160" />
      <el-table-column :label="t('erp.ui.finance.glentry.list.jieFangJinE')" align="right" prop="debitAmount" min-width="120">
        <template #default="scope">
          <span v-if="scope.row.debitAmount > 0">{{ scope.row.debitAmount.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.glentry.list.daiFangJinE')" align="right" prop="creditAmount" min-width="120">
        <template #default="scope">
          <span v-if="scope.row.creditAmount > 0">{{ scope.row.creditAmount.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { GlEntryApi, GlEntryVO } from '@/api/erp/finance/glentry'
import { ChartOfAccountApi } from '@/api/erp/finance/chartofaccount'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ErpGlEntry' })

const loading = ref(true)
const list = ref<GlEntryVO[]>([])
const total = ref(0)
const accountList = ref<any[]>([])
const yearList = ref<any[]>([])
const periodList = ref<any[]>([])
const postingDateRange = ref<string[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, accountId: undefined, voucherType: undefined,
  fiscalYearId: undefined as any, fiscalPeriodId: undefined as any,
  postingDateStart: undefined as string | undefined,
  postingDateEnd: undefined as string | undefined
})
const queryFormRef = ref()

const onYearChange = async (yearId: number) => {
  queryParams.fiscalPeriodId = undefined
  if (yearId) { periodList.value = await FiscalYearApi.getPeriodList(yearId) }
  else { periodList.value = [] }
}

const getList = async () => {
  loading.value = true
  try {
    if (postingDateRange.value && postingDateRange.value.length === 2) {
      queryParams.postingDateStart = postingDateRange.value[0]
      queryParams.postingDateEnd = postingDateRange.value[1]
    } else {
      queryParams.postingDateStart = undefined
      queryParams.postingDateEnd = undefined
    }
    const data = await GlEntryApi.getGlEntryPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryFormRef.value.resetFields()
  postingDateRange.value = []
  handleQuery()
}

/** 表格底部合计行（第一列为文案，借/贷列汇总本页金额） */
const getSummary = ({ columns, data }: any) => {
  const sums: string[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) {
      sums[index] = t('erp.ui.finance.glentry.list.lblPageSubtotal')
      return
    }
    const field = column.property
    if (field === 'debitAmount' || field === 'creditAmount') {
      sums[index] = data.reduce((sum: number, row: any) => sum + (row[field] || 0), 0).toFixed(2)
    } else { sums[index] = '' }
  })
  return sums
}

onMounted(async () => {
  accountList.value = await ChartOfAccountApi.getChartOfAccountSimpleList()
  yearList.value = await FiscalYearApi.getFiscalYearSimpleList()
  getList()
})
</script>
