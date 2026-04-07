<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.budget.budget.lbleb5d71')" prop="fiscalYearId">
        <el-select v-model="queryParams.fiscalYearId" :placeholder="t('erp.ui.finance.budget.budget.lblbad322')" clearable class="!w-200px" @change="onYearChange">
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.statistics.customer.list.lbl196891')" prop="startDate" v-if="needStartDate">
        <el-date-picker v-model="queryParams.startDate" type="date" value-format="YYYY-MM-DD"
          :placeholder="t('crm.ui.statistics.customer.list.lbl196891')" class="!w-180px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.report.list.lbl77f0b7')" prop="endDate">
        <el-date-picker v-model="queryParams.endDate" type="date" value-format="YYYY-MM-DD"
          :placeholder="t('erp.ui.finance.report.list.lbl77f0b7')" class="!w-180px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery" type="primary"><Icon icon="ep:search" class="mr-5px" /> {{ t('crm.ui.statistics.customer.list.lbl63c424') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="success" plain @click="handleExport" :loading="exportLoading">
          <Icon icon="ep:download" class="mr-5px" /> {{ t('crm.ui.product.list.lbl96795f') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-tabs v-model="activeTab" @tab-change="handleTabChange">
      <!-- ========== 1. 科目余额表 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lblda81a6')" name="accountBalance">
        <el-table v-loading="loading" :data="accountBalanceList" :stripe="true" show-summary :summary-method="getAccountBalanceSummary" table-layout="auto">
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="120" />
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="160" />
          <el-table-column :label="t('erp.ui.finance.opening.list.lbl3ccd06')" align="center" prop="rootType" min-width="90">
            <template #default="scope"><RootTypeTag :rootType="scope.row.rootType" /></template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl881cab')" align="right" prop="totalDebit" min-width="130">
            <template #default="scope">{{ fmt(scope.row.totalDebit) }}</template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lble01706')" align="right" prop="totalCredit" min-width="130">
            <template #default="scope">{{ fmt(scope.row.totalCredit) }}</template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl55073e')" align="right" prop="balance" min-width="130">
            <template #default="scope">
              <span :style="{ color: scope.row.balance < 0 ? '#F56C6C' : '' }">{{ fmt(scope.row.balance) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl531f32')" align="center" prop="balanceDirectionDisplay" min-width="80">
            <template #default="scope">
              <el-tag :type="scope.row.balanceDirection === 1 ? '' : 'warning'" size="small">
                {{ scope.row.balanceDirectionDisplay || (scope.row.balanceDirection === 1 ? '借' : '贷') }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- ========== 2. 试算平衡表 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lbld87823')" name="trialBalance">
        <el-table v-loading="loading" :data="trialBalanceList" :stripe="true" show-summary :summary-method="getTrialBalanceSummary" table-layout="auto">
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="120" />
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="150" />
          <el-table-column :label="t('erp.ui.finance.report.list.lbl611209')" align="center">
            <el-table-column :label="t('erp.ui.finance.report.list.lbl8c59d9')" align="right" prop="openingDebit" min-width="110">
              <template #default="scope">{{ fmtNonZero(scope.row.openingDebit) }}</template>
            </el-table-column>
            <el-table-column :label="t('erp.ui.finance.report.list.lbl0bf279')" align="right" prop="openingCredit" min-width="110">
              <template #default="scope">{{ fmtNonZero(scope.row.openingCredit) }}</template>
            </el-table-column>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl1c3f65')" align="center">
            <el-table-column :label="t('erp.ui.finance.report.list.lbl8c59d9')" align="right" prop="periodDebit" min-width="110">
              <template #default="scope">{{ fmtNonZero(scope.row.periodDebit) }}</template>
            </el-table-column>
            <el-table-column :label="t('erp.ui.finance.report.list.lbl0bf279')" align="right" prop="periodCredit" min-width="110">
              <template #default="scope">{{ fmtNonZero(scope.row.periodCredit) }}</template>
            </el-table-column>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbldcf3a7')" align="center">
            <el-table-column :label="t('erp.ui.finance.report.list.lbl8c59d9')" align="right" prop="closingDebit" min-width="110">
              <template #default="scope">{{ fmtNonZero(scope.row.closingDebit) }}</template>
            </el-table-column>
            <el-table-column :label="t('erp.ui.finance.report.list.lbl0bf279')" align="right" prop="closingCredit" min-width="110">
              <template #default="scope">{{ fmtNonZero(scope.row.closingCredit) }}</template>
            </el-table-column>
          </el-table-column>
        </el-table>
        <!-- 平衡校验 -->
        <el-row :gutter="16" style="margin-top: 16px" v-if="trialBalanceList.length > 0">
          <el-col :span="8"><el-statistic :title="t('erp.ui.finance.report.list.lbl140686')" :value="trialClosingDebitTotal" :precision="2" /></el-col>
          <el-col :span="8"><el-statistic :title="t('erp.ui.finance.report.list.lbldda2fe')" :value="trialClosingCreditTotal" :precision="2" /></el-col>
          <el-col :span="8">
            <el-statistic :title="t('erp.ui.finance.report.list.lblb3e0e5')" :value="trialDifference" :precision="2"
              :value-style="{ color: Math.abs(trialDifference) < 0.01 ? '#67C23A' : '#F56C6C' }" />
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- ========== 3. 利润表 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lbl9a32d1')" name="profitLoss">
        <template v-if="profitLossData">
          <el-divider content-position="left">一、营业收入</el-divider>
          <el-table :data="profitLossData.incomeItems" :stripe="true" size="small" show-summary :summary-method="getPLIncomeSummary" table-layout="auto">
            <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="120" />
            <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="200" />
            <el-table-column :label="t('erp.ui.finance.report.list.lbl0039bd')" align="right" prop="amount" min-width="150">
              <template #default="scope">{{ fmt(scope.row.amount) }}</template>
            </el-table-column>
          </el-table>

          <el-divider content-position="left">二、营业成本及费用</el-divider>
          <el-table :data="profitLossData.expenseItems" :stripe="true" size="small" show-summary :summary-method="getPLExpenseSummary" table-layout="auto">
            <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="120" />
            <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="200" />
            <el-table-column :label="t('erp.ui.finance.report.list.lbl0039bd')" align="right" prop="amount" min-width="150">
              <template #default="scope">{{ fmt(scope.row.amount) }}</template>
            </el-table-column>
          </el-table>

          <el-divider content-position="left">三、利润汇总</el-divider>
          <el-descriptions :column="3" border>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lblc404d3')">
              <span style="font-weight:bold;color:#67C23A">{{ fmt(profitLossData.totalIncome) }}</span>
            </el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lblcaa1ee')">
              <span style="font-weight:bold;color:#F56C6C">{{ fmt(profitLossData.totalCost) }}</span>
            </el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lbl0170e3')">
              <span style="font-weight:bold;color:#F56C6C">{{ fmt(profitLossData.totalExpense) }}</span>
            </el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lblf4d90a')">
              <span :style="{ fontWeight:'bold', color: profitLossData.operatingProfit >= 0 ? '#67C23A' : '#F56C6C' }">
                {{ fmt(profitLossData.operatingProfit) }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lbl6f97ca')">
              <span :style="{ fontWeight:'bold', color: profitLossData.totalProfit >= 0 ? '#67C23A' : '#F56C6C' }">
                {{ fmt(profitLossData.totalProfit) }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lblb3a316')">
              <span :style="{ fontWeight:'bold', fontSize:'16px', color: profitLossData.netProfit >= 0 ? '#67C23A' : '#F56C6C' }">
                {{ fmt(profitLossData.netProfit) }}
              </span>
            </el-descriptions-item>
          </el-descriptions>
        </template>
        <el-empty v-else-if="!loading" description="请选择会计年度后点击查询" />
      </el-tab-pane>

      <!-- ========== 4. 资产负债表 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lbl86e61d')" name="balanceSheet">
        <template v-if="balanceSheetData">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-divider content-position="left">资产</el-divider>
              <el-table :data="balanceSheetData.assetItems" :stripe="true" size="small" table-layout="auto">
                <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="100" />
                <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="140" />
                <el-table-column :label="t('erp.ui.finance.report.list.lbldcf3a7')" align="right" prop="balance" min-width="120">
                  <template #default="scope">{{ fmt(scope.row.balance) }}</template>
                </el-table-column>
              </el-table>
              <div style="text-align:right;padding:10px;font-weight:bold;font-size:15px">
                资产合计：{{ fmt(balanceSheetData.totalAsset) }}
              </div>
            </el-col>
            <el-col :span="12">
              <el-divider content-position="left">负债</el-divider>
              <el-table :data="balanceSheetData.liabilityItems" :stripe="true" size="small" table-layout="auto">
                <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="100" />
                <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="140" />
                <el-table-column :label="t('erp.ui.finance.report.list.lbldcf3a7')" align="right" prop="balance" min-width="120">
                  <template #default="scope">{{ fmt(scope.row.balance) }}</template>
                </el-table-column>
              </el-table>
              <div style="text-align:right;padding:5px;font-weight:bold">
                负债合计：{{ fmt(balanceSheetData.totalLiability) }}
              </div>

              <el-divider content-position="left">所有者权益</el-divider>
              <el-table :data="balanceSheetData.equityItems" :stripe="true" size="small" table-layout="auto">
                <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="100" />
                <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="140" />
                <el-table-column :label="t('erp.ui.finance.report.list.lbldcf3a7')" align="right" prop="balance" min-width="120">
                  <template #default="scope">{{ fmt(scope.row.balance) }}</template>
                </el-table-column>
              </el-table>
              <div style="text-align:right;padding:5px;font-weight:bold">
                权益合计：{{ fmt(balanceSheetData.totalEquity) }}
              </div>
              <div style="text-align:right;padding:10px;font-weight:bold;font-size:15px">
                负债及权益合计：{{ fmt(balanceSheetData.totalLiabilityAndEquity) }}
              </div>
            </el-col>
          </el-row>
          <!-- 平衡校验 -->
          <el-alert
            :title="balanceCheckText"
            :type="isBalanced ? 'success' : 'error'"
            :closable="false"
            show-icon
            style="margin-top: 10px"
          />
        </template>
        <el-empty v-else-if="!loading" description="请选择会计年度后点击查询" />
      </el-tab-pane>

      <!-- ========== 5. 现金流量表 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lblba0cb6')" name="cashFlow">
        <template v-if="cashFlowData">
          <el-divider content-position="left">一、经营活动产生的现金流量</el-divider>
          <el-table :data="cashFlowData.operatingItems" :stripe="true" size="small" table-layout="auto">
            <el-table-column :label="t('erp.ui.finance.report.list.lbl6e6b89')" prop="name" min-width="250" />
            <el-table-column :label="t('erp.ui.finance.bankstatement.list.lbl3c40c9')" align="right" prop="amount" min-width="150">
              <template #default="scope">
                <span :style="{ color: scope.row.amount < 0 ? '#F56C6C' : '#67C23A' }">{{ fmt(scope.row.amount) }}</span>
              </template>
            </el-table-column>
          </el-table>
          <div style="text-align:right;padding:8px;font-weight:bold">
            经营活动现金流量净额：<span :style="{ color: cashFlowData.netOperating >= 0 ? '#67C23A' : '#F56C6C' }">{{ fmt(cashFlowData.netOperating) }}</span>
          </div>

          <el-divider content-position="left">二、投资活动产生的现金流量</el-divider>
          <el-table :data="cashFlowData.investingItems" :stripe="true" size="small" table-layout="auto">
            <el-table-column :label="t('erp.ui.finance.report.list.lbl6e6b89')" prop="name" min-width="250" />
            <el-table-column :label="t('erp.ui.finance.bankstatement.list.lbl3c40c9')" align="right" prop="amount" min-width="150">
              <template #default="scope">
                <span :style="{ color: scope.row.amount < 0 ? '#F56C6C' : '#67C23A' }">{{ fmt(scope.row.amount) }}</span>
              </template>
            </el-table-column>
          </el-table>
          <div style="text-align:right;padding:8px;font-weight:bold">
            投资活动现金流量净额：<span :style="{ color: cashFlowData.netInvesting >= 0 ? '#67C23A' : '#F56C6C' }">{{ fmt(cashFlowData.netInvesting) }}</span>
          </div>

          <el-divider content-position="left">三、筹资活动产生的现金流量</el-divider>
          <el-table :data="cashFlowData.financingItems" :stripe="true" size="small" table-layout="auto">
            <el-table-column :label="t('erp.ui.finance.report.list.lbl6e6b89')" prop="name" min-width="250" />
            <el-table-column :label="t('erp.ui.finance.bankstatement.list.lbl3c40c9')" align="right" prop="amount" min-width="150">
              <template #default="scope">
                <span :style="{ color: scope.row.amount < 0 ? '#F56C6C' : '#67C23A' }">{{ fmt(scope.row.amount) }}</span>
              </template>
            </el-table-column>
          </el-table>
          <div style="text-align:right;padding:8px;font-weight:bold">
            筹资活动现金流量净额：<span :style="{ color: cashFlowData.netFinancing >= 0 ? '#67C23A' : '#F56C6C' }">{{ fmt(cashFlowData.netFinancing) }}</span>
          </div>

          <el-divider />
          <el-descriptions :column="4" border>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lblf7c0d1')">
              <span style="font-weight:bold;font-size:15px" :style="{ color: cashFlowData.netCashFlow >= 0 ? '#67C23A' : '#F56C6C' }">
                {{ fmt(cashFlowData.netCashFlow) }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lbl4c515c')">{{ fmt(cashFlowData.openingCash) }}</el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.report.list.lblc2e8dc')">
              <span style="font-weight:bold">{{ fmt(cashFlowData.closingCash) }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </template>
        <el-empty v-else-if="!loading" description="请选择会计年度后点击查询" />
      </el-tab-pane>

      <!-- ========== 6. 应收账龄 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lbl753421')" name="arAging">
        <el-table v-loading="loading" :data="arAgingList" :stripe="true" show-summary :summary-method="getAgingSummary" table-layout="auto">
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="120" />
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="160" />
          <el-table-column :label="t('crm.ui.business.components.businessProduct.lblbf71cb')" align="right" prop="total" min-width="120">
            <template #default="scope">{{ fmt(scope.row.total) }}</template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl045f37')" align="right" prop="current" min-width="110">
            <template #default="scope">{{ fmtNonZero(scope.row.current) }}</template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl2681dc')" align="right" prop="days31to60" min-width="110">
            <template #default="scope">
              <span :style="{ color: scope.row.days31to60 > 0 ? '#E6A23C' : '' }">{{ fmtNonZero(scope.row.days31to60) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lblef1c87')" align="right" prop="days61to90" min-width="110">
            <template #default="scope">
              <span :style="{ color: scope.row.days61to90 > 0 ? '#F56C6C' : '' }">{{ fmtNonZero(scope.row.days61to90) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl52710e')" align="right" prop="over90" min-width="110">
            <template #default="scope">
              <span :style="{ color: scope.row.over90 > 0 ? '#F56C6C' : '', fontWeight: scope.row.over90 > 0 ? 'bold' : '' }">
                {{ fmtNonZero(scope.row.over90) }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- ========== 7. 应付账龄 ========== -->
      <el-tab-pane :label="t('erp.ui.finance.report.list.lbl4a7eee')" name="apAging">
        <el-table v-loading="loading" :data="apAgingList" :stripe="true" show-summary :summary-method="getAgingSummary" table-layout="auto">
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lblc6b476')" align="center" prop="accountCode" min-width="120" />
          <el-table-column :label="t('erp.ui.finance.chartofaccount.chartOfAccount.lbl56c6f5')" prop="accountName" min-width="160" />
          <el-table-column :label="t('crm.ui.business.components.businessProduct.lblbf71cb')" align="right" prop="total" min-width="120">
            <template #default="scope">{{ fmt(scope.row.total) }}</template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl045f37')" align="right" prop="current" min-width="110">
            <template #default="scope">{{ fmtNonZero(scope.row.current) }}</template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl2681dc')" align="right" prop="days31to60" min-width="110">
            <template #default="scope">
              <span :style="{ color: scope.row.days31to60 > 0 ? '#E6A23C' : '' }">{{ fmtNonZero(scope.row.days31to60) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lblef1c87')" align="right" prop="days61to90" min-width="110">
            <template #default="scope">
              <span :style="{ color: scope.row.days61to90 > 0 ? '#F56C6C' : '' }">{{ fmtNonZero(scope.row.days61to90) }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.report.list.lbl52710e')" align="right" prop="over90" min-width="110">
            <template #default="scope">
              <span :style="{ color: scope.row.over90 > 0 ? '#F56C6C' : '', fontWeight: scope.row.over90 > 0 ? 'bold' : '' }">
                {{ fmtNonZero(scope.row.over90) }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
</template>

<script setup lang="ts">
import {
  FinanceReportApi, AccountBalanceVO, TrialBalanceVO,
  ProfitLossVO, BalanceSheetVO, CashFlowVO, AgingVO
} from '@/api/erp/finance/report'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ErpFinanceReport' })

const message = useMessage()

const loading = ref(false)
const exportLoading = ref(false)
const yearList = ref<any[]>([])
const activeTab = ref('accountBalance')
const queryParams = reactive({
  fiscalYearId: undefined as any,
  startDate: undefined as any,
  endDate: undefined as any
})
const queryFormRef = ref()

// 各报表数据
const accountBalanceList = ref<AccountBalanceVO[]>([])
const trialBalanceList = ref<TrialBalanceVO[]>([])
const profitLossData = ref<ProfitLossVO | null>(null)
const balanceSheetData = ref<BalanceSheetVO | null>(null)
const cashFlowData = ref<CashFlowVO | null>(null)
const arAgingList = ref<AgingVO[]>([])
const apAgingList = ref<AgingVO[]>([])

// 是否需要开始日期（试算平衡表、利润表、现金流量表需要）
const needStartDate = computed(() => ['trialBalance', 'profitLoss', 'cashFlow'].includes(activeTab.value))

// 科目类型标签组件（内联）
const RootTypeTag = defineComponent({
  props: { rootType: Number },
  setup(props) {
    const map: Record<number, { label: string; type: string }> = {
      1: { label: '资产', type: '' },
      2: { label: '负债', type: 'warning' },
      3: { label: '共同', type: 'info' },
      4: { label: '权益', type: 'success' },
      5: { label: '成本', type: 'danger' },
      6: { label: '损益', type: 'info' }
    }
    return () => {
      const cfg = map[props.rootType || 0]
      if (!cfg) return null
      return h(resolveComponent('el-tag'), { type: cfg.type, size: 'small' }, () => cfg.label)
    }
  }
})

const fmt = (val: number | null | undefined) => {
  if (val === null || val === undefined) return '0.00'
  return val.toFixed(2)
}
const fmtNonZero = (val: number | null | undefined) => {
  if (!val || val === 0) return ''
  return val.toFixed(2)
}

const onYearChange = () => {
  queryParams.startDate = undefined
  queryParams.endDate = undefined
}

const handleTabChange = () => {
  // 切换tab时清除数据，等用户点击查询
}

const handleQuery = async () => {
  const tab = activeTab.value
  if (tab === 'arAging' || tab === 'apAging') {
    // 账龄分析不需要会计年度
    loading.value = true
    try {
      const params = { endDate: queryParams.endDate }
      if (tab === 'arAging') {
        arAgingList.value = await FinanceReportApi.getArAging(params)
      } else {
        apAgingList.value = await FinanceReportApi.getApAging(params)
      }
    } catch {} finally { loading.value = false }
    return
  }

  if (!queryParams.fiscalYearId) { message.warning('请先选择会计年度'); return }
  loading.value = true
  try {
    const params = { ...queryParams }
    switch (tab) {
      case 'accountBalance':
        accountBalanceList.value = await FinanceReportApi.getAccountBalance(params)
        break
      case 'trialBalance':
        trialBalanceList.value = await FinanceReportApi.getTrialBalance(params)
        break
      case 'profitLoss':
        profitLossData.value = await FinanceReportApi.getProfitLoss(params)
        break
      case 'balanceSheet':
        balanceSheetData.value = await FinanceReportApi.getBalanceSheet(params)
        break
      case 'cashFlow':
        cashFlowData.value = await FinanceReportApi.getCashFlow(params)
        break
    }
  } catch {} finally { loading.value = false }
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  accountBalanceList.value = []
  trialBalanceList.value = []
  profitLossData.value = null
  balanceSheetData.value = null
  cashFlowData.value = null
  arAgingList.value = []
  apAgingList.value = []
}

// ========== 汇总方法 ==========
const getAccountBalanceSummary = ({ columns, data }: any) => {
  return buildSummary(columns, data, ['totalDebit', 'totalCredit', 'balance'])
}

const getTrialBalanceSummary = ({ columns, data }: any) => {
  return buildSummary(columns, data, ['openingDebit', 'openingCredit', 'periodDebit', 'periodCredit', 'closingDebit', 'closingCredit'])
}

const getPLIncomeSummary = ({ columns, data }: any) => buildSummary(columns, data, ['amount'])
const getPLExpenseSummary = ({ columns, data }: any) => buildSummary(columns, data, ['amount'])

const getAgingSummary = ({ columns, data }: any) => {
  return buildSummary(columns, data, ['total', 'current', 'days31to60', 'days61to90', 'over90'])
}

const buildSummary = (columns: any[], data: any[], sumFields: string[]) => {
  const sums: string[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) { sums[index] = '合计'; return }
    const field = column.property
    if (sumFields.includes(field)) {
      const total = data.reduce((sum: number, row: any) => sum + (row[field] || 0), 0)
      sums[index] = total.toFixed(2)
    } else { sums[index] = '' }
  })
  return sums
}

// 试算平衡表校验
const trialClosingDebitTotal = computed(() =>
  trialBalanceList.value.reduce((sum, r) => sum + (r.closingDebit || 0), 0)
)
const trialClosingCreditTotal = computed(() =>
  trialBalanceList.value.reduce((sum, r) => sum + (r.closingCredit || 0), 0)
)
const trialDifference = computed(() => trialClosingDebitTotal.value - trialClosingCreditTotal.value)

// 资产负债表校验
const isBalanced = computed(() => {
  if (!balanceSheetData.value) return false
  return Math.abs(balanceSheetData.value.totalAsset - balanceSheetData.value.totalLiabilityAndEquity) < 0.01
})
const balanceCheckText = computed(() => {
  if (!balanceSheetData.value) return ''
  if (isBalanced.value) return '资产负债表平衡：资产合计 = 负债及权益合计'
  const diff = (balanceSheetData.value.totalAsset - balanceSheetData.value.totalLiabilityAndEquity).toFixed(2)
  return `资产负债表不平衡！差额：${diff}`
})

// ========== 导出 ==========
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    let headers: string[] = []
    let rows: string[][] = []
    const tab = activeTab.value
    if (tab === 'accountBalance') {
      headers = ['科目编码', '科目名称', '借方发生额', '贷方发生额', '余额', '方向']
      rows = accountBalanceList.value.map(r => [
        r.accountCode, r.accountName, fmt(r.totalDebit), fmt(r.totalCredit), fmt(r.balance), r.balanceDirectionDisplay || ''
      ])
    } else if (tab === 'trialBalance') {
      headers = ['科目编码', '科目名称', '期初借方', '期初贷方', '本期借方', '本期贷方', '期末借方', '期末贷方']
      rows = trialBalanceList.value.map(r => [
        r.accountCode, r.accountName, fmt(r.openingDebit), fmt(r.openingCredit),
        fmt(r.periodDebit), fmt(r.periodCredit), fmt(r.closingDebit), fmt(r.closingCredit)
      ])
    } else if (tab === 'arAging' || tab === 'apAging') {
      headers = ['科目编码', '科目名称', '合计', '0-30天', '31-60天', '61-90天', '90天以上']
      const data = tab === 'arAging' ? arAgingList.value : apAgingList.value
      rows = data.map(r => [
        r.accountCode, r.accountName, fmt(r.total), fmt(r.current),
        fmt(r.days31to60), fmt(r.days61to90), fmt(r.over90)
      ])
    } else {
      message.warning('当前报表暂不支持导出'); return
    }
    const csvContent = '\ufeff' + [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const names: Record<string, string> = {
      accountBalance: '科目余额表', trialBalance: '试算平衡表',
      arAging: '应收账龄分析', apAging: '应付账龄分析'
    }
    a.download = (names[tab] || '报表') + '.csv'
    a.click()
    URL.revokeObjectURL(url)
  } catch {} finally { exportLoading.value = false }
}

onMounted(async () => { yearList.value = await FiscalYearApi.getFiscalYearSimpleList() })
</script>
