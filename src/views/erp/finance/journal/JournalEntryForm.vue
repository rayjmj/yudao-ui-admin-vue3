<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1080">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading" :disabled="disabled">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.glentry.list.pingZhengHao')" prop="no">
            <el-input disabled v-model="formData.no" :placeholder="t('crm.ui.contract.contract.baoCunShiZiDongShengCheng')" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.bankstatement.list.pingZhengLeiXing')" prop="voucherType">
            <el-select v-model="formData.voucherType" :placeholder="t('erp.ui.finance.bankstatement.list.qingXuanZePingZhengLeiXing')" class="!w-full">
              <el-option :label="t('erp.ui.finance.glentry.list.jiZhangPingZheng')" :value="1" />
              <el-option :label="t('erp.ui.finance.journal.journalEntry.shouKuanPingZheng')" :value="2" />
              <el-option :label="t('erp.ui.finance.journal.journalEntry.fuKuanPingZheng')" :value="3" />
              <el-option :label="t('erp.ui.finance.journal.journalEntry.zhuanZhangPingZheng')" :value="4" />
              <el-option :label="t('erp.ui.finance.journal.journalEntry.jieXiangTongZhiDan')" :value="5" />
              <el-option :label="t('erp.ui.finance.journal.journalEntry.daiXiangTongZhiDan')" :value="6" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.journal.journalEntry.jiZhangRiQi')" prop="postingDate">
            <el-date-picker
              v-model="formData.postingDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="t('erp.ui.finance.journal.journalEntry.xuanZeJiZhangRiQi')"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" prop="fiscalYearId">
            <el-select
              v-model="formData.fiscalYearId"
              :placeholder="t('erp.ui.finance.budget.budget.qingXuanZeKuaiJiNianDu')"
              class="!w-full"
              @change="onYearChange"
            >
              <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.closing.list.kuaiJiQiJian')" prop="fiscalPeriodId">
            <el-select v-model="formData.fiscalPeriodId" :placeholder="t('erp.ui.finance.closing.list.qingXuanZeKuaiJiQiJian')" class="!w-full">
              <el-option v-for="item in periodList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('erp.ui.finance.journal.journalEntry.zhiDanRen')" prop="financeUserId">
            <GenericRemoteIdSelect
              v-model="formData.financeUserId"
              :placeholder="t('erp.ui.finance.journal.journalEntry.qingXuanZeZhiDanRen')"
              :build-params="(kw) => ({ keyword: kw || undefined })"
              :load-page="UserApi.getUserPage"
              :load-one="UserApi.getUser"
              :label-formatter="(u) => `${u.nickname}（${u.username}）`"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
            <el-input type="textarea" v-model="formData.remark" :rows="1" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.ui.followup.list.fuJian')" prop="attachmentUrl">
            <UploadFile :is-show-tip="false" v-model="formData.attachmentUrl" :limit="1" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 分录明细 -->
      <ContentWrap>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px">
          <span style="font-weight: bold">分录明细</span>
          <el-button type="primary" size="small" @click="addItem" v-if="!disabled">{{ t('erp.ui.finance.journal.journalEntry.tianJiaXing') }}</el-button>
        </div>
        <el-table :data="formData.items" :stripe="true" show-summary :summary-method="getItemSummary" table-layout="auto">
          <el-table-column :label="t('crm.ui.business.components.businessProduct.xuHao')" type="index" min-width="55" align="center" />
          <el-table-column :label="t('erp.ui.finance.glentry.list.zhaiYao')" min-width="160">
            <template #default="{ row }"><el-input v-model="row.summary" :placeholder="t('erp.ui.finance.glentry.list.zhaiYao')" /></template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.budget.budget.kuaiJiKeMu')" min-width="200">
            <template #default="{ row }">
              <el-select v-model="row.accountId" :placeholder="t('erp.ui.finance.journal.journalEntry.xuanZeKeMu')" filterable class="!w-full">
                <el-option
                v-for="item in accountList"
                :key="item.id"
                :label="`${item.accountCode} - ${item.accountName}`"
                :value="item.id"
              />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.budget.budget.chengBenZhongXin')" min-width="140">
            <template #default="{ row }">
              <el-select v-model="row.costCenterId" :placeholder="t('erp.ui.finance.budget.budget.chengBenZhongXin')" clearable filterable class="!w-full">
                <el-option v-for="item in centerList" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.glentry.list.jieFangJinE')" min-width="140" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.debitAmount"
                :precision="2"
                :min="0"
                :controls="false"
                @change="onDebitChange(row)"
                class="!w-full"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('erp.ui.finance.glentry.list.daiFangJinE')" min-width="140" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.creditAmount"
                :precision="2"
                :min="0"
                :controls="false"
                @change="onCreditChange(row)"
                class="!w-full"
              />
            </template>
          </el-table-column>
          <el-table-column :label="t('common.operate')" min-width="80" align="center" v-if="!disabled">
            <template #default="{ $index }">
              <el-button link type="danger" @click="removeItem($index)">{{ t('common.delete') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </ContentWrap>
      <!-- 借贷平衡提示 -->
      <el-row :gutter="20" style="margin-top: 10px">
        <el-col :span="8">
          <el-statistic :title="t('erp.ui.finance.journal.journalEntry.jieFangHeJi')" :value="totalDebit" :precision="2" />
        </el-col>
        <el-col :span="8">
          <el-statistic :title="t('erp.ui.finance.journal.journalEntry.daiFangHeJi')" :value="totalCredit" :precision="2" />
        </el-col>
        <el-col :span="8">
          <el-statistic :title="t('erp.ui.finance.journal.journalEntry.chaE')">
            <template #value>
              <span :style="{ color: Math.abs(totalDebit - totalCredit) > 0.01 ? '#F56C6C' : '#67C23A' }">
                {{ (totalDebit - totalCredit).toFixed(2) }}
              </span>
            </template>
          </el-statistic>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading" v-if="!disabled">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ disabled ? '关闭' : '取消' }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { JournalEntryApi, JournalEntryVO } from '@/api/erp/finance/journal'
import { ChartOfAccountApi } from '@/api/erp/finance/chartofaccount'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import { CostCenterApi } from '@/api/erp/finance/costcenter'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'JournalEntryForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const disabled = computed(() => formType.value === 'detail')

const accountList = ref<any[]>([])
const yearList = ref<any[]>([])
const periodList = ref<any[]>([])
const centerList = ref<any[]>([])

const formData = ref({
  id: undefined as any,
  no: undefined as any,
  voucherType: 1,
  postingDate: undefined as any,
  fiscalYearId: undefined as any,
  fiscalPeriodId: undefined as any,
  financeUserId: undefined as any,
  attachmentUrl: '' as any,
  remark: undefined as any,
  items: [] as any[]
})
const formRules = reactive({
  voucherType: [{ required: true, message: '凭证类型不能为空', trigger: 'change' }],
  postingDate: [{ required: true, message: '记账日期不能为空', trigger: 'change' }],
  fiscalYearId: [{ required: true, message: '会计年度不能为空', trigger: 'change' }]
})
const formRef = ref()

const totalDebit = computed(() => (formData.value.items || []).reduce((sum: number, item: any) => sum + (item.debitAmount || 0), 0))
const totalCredit = computed(() => (formData.value.items || []).reduce((sum: number, item: any) => sum + (item.creditAmount || 0), 0))

const addItem = () => {
  formData.value.items.push({
    summary: '', accountId: undefined, costCenterId: undefined, debitAmount: 0, creditAmount: 0
  })
}
const removeItem = (index: number) => { formData.value.items.splice(index, 1) }
const onDebitChange = (row: any) => { if (row.debitAmount > 0) row.creditAmount = 0 }
const onCreditChange = (row: any) => { if (row.creditAmount > 0) row.debitAmount = 0 }

/** 分录合计行 */
const getItemSummary = ({ columns, data }: any) => {
  const sums: string[] = []
  columns.forEach((column: any, index: number) => {
    if (index === 0) { sums[index] = '合计'; return }
    const field = column.property
    if (field === 'debitAmount' || field === 'creditAmount') {
      sums[index] = data.reduce((sum: number, row: any) => sum + (row[field] || 0), 0).toFixed(2)
    } else { sums[index] = '' }
  })
  return sums
}

/** 年度变更加载期间 */
const onYearChange = async (yearId: number) => {
  formData.value.fiscalPeriodId = undefined
  if (yearId) {
    periodList.value = await FiscalYearApi.getPeriodList(yearId)
  } else {
    periodList.value = []
  }
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'detail' ? '凭证详情' : t('action.' + type)
  formType.value = type
  resetForm()
  // 加载基础数据
  accountList.value = await ChartOfAccountApi.getChartOfAccountSimpleList()
  yearList.value = await FiscalYearApi.getFiscalYearSimpleList()
  centerList.value = await CostCenterApi.getCostCenterSimpleList()
  if (id) {
    formLoading.value = true
    try {
      const data = await JournalEntryApi.getJournalEntry(id)
      formData.value = data
      // 加载对应年度的期间
      if (data.fiscalYearId) {
        periodList.value = await FiscalYearApi.getPeriodList(data.fiscalYearId)
      }
    } finally { formLoading.value = false }
  } else {
    // 新增模式：默认设置最新年度
    if (yearList.value.length > 0) {
      const latestYear = yearList.value[yearList.value.length - 1]
      formData.value.fiscalYearId = latestYear.id
      periodList.value = await FiscalYearApi.getPeriodList(latestYear.id)
    }
    addItem()
    addItem()
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  if (formData.value.items.length === 0) { message.warning('请至少添加一行分录'); return }
  if (Math.abs(totalDebit.value - totalCredit.value) > 0.01) { message.warning('借贷不平衡，请检查分录金额'); return }
  // 验证每行分录
  for (let i = 0; i < formData.value.items.length; i++) {
    const item = formData.value.items[i]
    if (!item.accountId) { message.warning(`第 ${i + 1} 行未选择会计科目`); return }
    if ((item.debitAmount || 0) === 0 && (item.creditAmount || 0) === 0) {
      message.warning(`第 ${i + 1} 行借方和贷方金额不能同时为0`); return
    }
  }
  formLoading.value = true
  try {
    const data = formData.value as unknown as JournalEntryVO
    if (formType.value === 'create') {
      await JournalEntryApi.createJournalEntry(data)
      message.success(t('common.createSuccess'))
    } else {
      await JournalEntryApi.updateJournalEntry(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, no: undefined, voucherType: 1, postingDate: undefined,
    fiscalYearId: undefined, fiscalPeriodId: undefined, financeUserId: undefined,
    attachmentUrl: '', remark: undefined, items: []
  }
  formRef.value?.resetFields()
}
</script>
