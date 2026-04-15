<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" prop="fiscalYearId">
        <el-select v-model="queryParams.fiscalYearId" :placeholder="t('erp.ui.finance.budget.budget.qingXuanZeKuaiJiNianDu')" clearable class="!w-240px">
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery" type="primary"><Icon icon="ep:search" class="mr-5px" /> {{ t('crm.ui.statistics.customer.list.chaXun') }}</el-button>
        <el-button @click="handleAddRow" type="success" plain><Icon icon="ep:plus" class="mr-5px" /> {{ t('erp.ui.finance.journal.journalEntry.tianJiaXing') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-alert
      :title="t('erp.ui.finance.opening.list.qiChuYuEYongYuXiTongShangXianShiDaoRuLiShiKeMuYuEDaoRuHouJiangShengChengKaiZhang')"
      type="info"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    />

    <el-table :data="formItems" :stripe="true" show-summary :summary-method="getSummary" table-layout="auto">
      <el-table-column :label="t('crm.ui.business.components.businessProduct.xuHao')" type="index" min-width="60" align="center" />
      <el-table-column :label="t('erp.ui.finance.budget.budget.kuaiJiKeMu')" min-width="250">
        <template #default="scope">
          <el-select
            v-model="scope.row.accountId"
            :placeholder="t('erp.ui.finance.glentry.list.qingXuanZeKeMu')"
            filterable
            class="!w-full"
            @change="(val: any) => onAccountChange(scope.$index, val)"
          >
            <el-option
              v-for="item in accountList"
              :key="item.id"
              :label="`${item.accountCode} - ${item.accountName}`"
              :value="item.id"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuBianMa')" align="center" prop="accountCode" min-width="110" />
      <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.keMuMingCheng')" prop="accountName" min-width="150" />
      <el-table-column :label="t('erp.ui.finance.opening.list.keMuLeiXing')" align="center" min-width="90">
        <template #default="scope">
          <el-tag v-if="scope.row.rootType === 1" size="small">资产</el-tag>
          <el-tag v-else-if="scope.row.rootType === 2" type="warning" size="small">负债</el-tag>
          <el-tag v-else-if="scope.row.rootType === 4" type="success" size="small">权益</el-tag>
          <el-tag v-else-if="scope.row.rootType === 5" type="danger" size="small">成本</el-tag>
          <el-tag v-else-if="scope.row.rootType === 6" type="info" size="small">损益</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.glentry.list.jieFangJinE')" align="right" min-width="160">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.debitAmount"
            :min="0"
            :precision="2"
            :controls="false"
            class="!w-full"
            placeholder="0.00"
          />
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.glentry.list.daiFangJinE')" align="right" min-width="160">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.creditAmount"
            :min="0"
            :precision="2"
            :controls="false"
            class="!w-full"
            placeholder="0.00"
          />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" align="center" min-width="80">
        <template #default="scope">
          <el-button link type="danger" @click="handleDeleteRow(scope.$index)">
            <Icon icon="ep:delete" />
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 差额提示 -->
    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="8">
        <el-statistic :title="t('erp.ui.finance.journal.journalEntry.jieFangHeJi')" :value="totalDebit" :precision="2" />
      </el-col>
      <el-col :span="8">
        <el-statistic :title="t('erp.ui.finance.journal.journalEntry.daiFangHeJi')" :value="totalCredit" :precision="2" />
      </el-col>
      <el-col :span="8">
        <el-statistic
          :title="t('erp.ui.finance.journal.journalEntry.chaE')"
          :value="difference"
          :precision="2"
          :value-style="{ color: Math.abs(difference) < 0.01 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }"
        />
      </el-col>
    </el-row>

    <div style="margin-top: 20px; text-align: center">
      <el-button
        type="primary"
        size="large"
        @click="handleImport"
        :loading="importLoading"
        :disabled="formItems.length === 0 || Math.abs(difference) >= 0.01"
        v-hasPermi="['erp:opening-balance:create']"
      >
        <Icon icon="ep:upload" class="mr-5px" /> {{ t('erp.ui.finance.opening.list.daoRuQiChuYuE') }}
      </el-button>
    </div>
  </ContentWrap>
</template>

<script setup lang="ts">
import { OpeningBalanceApi } from '@/api/erp/finance/opening'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import { ChartOfAccountApi } from '@/api/erp/finance/chartofaccount'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ErpOpeningBalance' })

const message = useMessage()

const yearList = ref<any[]>([])
const accountList = ref<any[]>([])
const importLoading = ref(false)
const queryParams = reactive({ fiscalYearId: undefined as any })
const queryFormRef = ref()

interface FormItem {
  accountId: number | undefined
  accountCode: string
  accountName: string
  rootType: number | undefined
  debitAmount: number
  creditAmount: number
}

const formItems = ref<FormItem[]>([])

const totalDebit = computed(() => formItems.value.reduce((sum, r) => sum + (r.debitAmount || 0), 0))
const totalCredit = computed(() => formItems.value.reduce((sum, r) => sum + (r.creditAmount || 0), 0))
const difference = computed(() => totalDebit.value - totalCredit.value)

const handleQuery = async () => {
  if (!queryParams.fiscalYearId) { message.warning('请选择会计年度'); return }
  try {
    const data = await OpeningBalanceApi.getOpeningBalanceList(queryParams.fiscalYearId)
    if (data && data.length > 0) {
      formItems.value = data.map((item: any) => ({
        accountId: item.accountId,
        accountCode: item.accountCode,
        accountName: item.accountName,
        rootType: item.rootType,
        debitAmount: item.debitAmount || 0,
        creditAmount: item.creditAmount || 0
      }))
    } else {
      formItems.value = []
      message.info('该年度暂无期初余额数据，请添加行录入')
    }
  } catch {}
}

const handleAddRow = () => {
  formItems.value.push({
    accountId: undefined, accountCode: '', accountName: '',
    rootType: undefined, debitAmount: 0, creditAmount: 0
  })
}

const handleDeleteRow = (index: number) => {
  formItems.value.splice(index, 1)
}

const onAccountChange = (index: number, accountId: any) => {
  const account = accountList.value.find((a: any) => a.id === accountId)
  if (account) {
    formItems.value[index].accountCode = account.accountCode
    formItems.value[index].accountName = account.accountName
    formItems.value[index].rootType = account.rootType
  }
}

const handleImport = async () => {
  if (!queryParams.fiscalYearId) { message.warning('请选择会计年度'); return }
  const items = formItems.value
    .filter(r => r.accountId && (r.debitAmount > 0 || r.creditAmount > 0))
    .map(r => ({ accountId: r.accountId!, debitAmount: r.debitAmount, creditAmount: r.creditAmount }))
  if (items.length === 0) { message.warning('请至少录入一条有效数据'); return }

  try {
    await message.confirm('确认导入期初余额？如已存在将覆盖原数据。')
    importLoading.value = true
    await OpeningBalanceApi.importOpeningBalance({
      fiscalYearId: queryParams.fiscalYearId,
      items
    })
    message.success('期初余额导入成功')
  } catch {} finally { importLoading.value = false }
}

const getSummary = ({ columns, data }: any) => {
  const sums: string[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) { sums[index] = '合计'; return }
    const field = column.property
    if (field === 'debitAmount' || field === 'creditAmount') {
      // These are editable so we compute from formItems
    }
    sums[index] = ''
  })
  return sums
}

onMounted(async () => {
  yearList.value = await FiscalYearApi.getFiscalYearSimpleList()
  accountList.value = await ChartOfAccountApi.getChartOfAccountSimpleList()
})
</script>
