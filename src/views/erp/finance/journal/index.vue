<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.glentry.list.pingZhengHao')" prop="no">
        <el-input v-model="queryParams.no" :placeholder="t('erp.ui.finance.journal.list.qingShuRuPingZhengHao')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankstatement.list.pingZhengLeiXing')" prop="voucherType">
        <el-select v-model="queryParams.voucherType" :placeholder="t('erp.ui.finance.bankstatement.list.qingXuanZePingZhengLeiXing')" clearable class="!w-240px">
          <el-option :label="t('erp.ui.finance.glentry.list.jiZhangPingZheng')" :value="1" />
          <el-option :label="t('erp.ui.finance.journal.journalEntry.shouKuanPingZheng')" :value="2" />
          <el-option :label="t('erp.ui.finance.journal.journalEntry.fuKuanPingZheng')" :value="3" />
          <el-option :label="t('erp.ui.finance.journal.journalEntry.zhuanZhangPingZheng')" :value="4" />
          <el-option :label="t('erp.ui.finance.journal.journalEntry.jieXiangTongZhiDan')" :value="5" />
          <el-option :label="t('erp.ui.finance.journal.journalEntry.daiXiangTongZhiDan')" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.journal.journalEntry.jiZhangRiQi')" prop="postingDate">
        <el-date-picker
          v-model="postingDateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-:placeholder="t('crm.ui.statistics.customer.list.kaiShiRiQi')"
          end-:placeholder="t('crm.ui.statistics.customer.list.jieShuRiQi')"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" prop="fiscalYearId">
        <el-select v-model="queryParams.fiscalYearId" :placeholder="t('erp.ui.finance.budget.budget.qingXuanZeKuaiJiNianDu')" clearable filterable class="!w-240px">
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option :label="t('erp.ui.finance.journal.list.weiShenHe')" :value="10" />
          <el-option :label="t('erp.ui.finance.journal.list.yiShenHe')" :value="20" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:journal-entry:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button type="success" plain @click="handleExport" :loading="exportLoading" v-hasPermi="['erp:journal-entry:export']">
          <Icon icon="ep:download" class="mr-5px" /> {{ t('crm.ui.product.list.daoChu') }}
        </el-button>
        <el-button
          type="danger"
          plain
          @click="handleDelete(selectionList.map(item => item.id))"
          v-hasPermi="['erp:journal-entry:delete']"
          :disabled="selectionList.length === 0"
        >
          <Icon icon="ep:delete" class="mr-5px" /> {{ t('erp.ui.finance.journal.list.piLiangShanChu') }}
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
      @selection-change="handleSelectionChange"
      table-layout="auto"
    >
      <el-table-column width="30" :label="t('crm.ui.sign.signRecord.xuanZe')" type="selection" />
      <el-table-column :label="t('erp.ui.finance.glentry.list.pingZhengHao')" align="center" prop="no" min-width="140" />
      <el-table-column :label="t('erp.ui.finance.bankstatement.list.pingZhengLeiXing')" align="center" prop="voucherType" min-width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.voucherType === 1">记账</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 2" type="success">收款</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 3" type="danger">付款</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 4" type="warning">转账</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 5" type="info">借项通知</el-tag>
          <el-tag v-else-if="scope.row.voucherType === 6" type="info">贷项通知</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.journal.journalEntry.jiZhangRiQi')" align="center" prop="postingDate" min-width="120" />
      <el-table-column :label="t('erp.ui.finance.journal.journalEntry.jieFangHeJi')" align="right" prop="totalDebit" min-width="120">
        <template #default="scope">{{ scope.row.totalDebit?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.journal.journalEntry.daiFangHeJi')" align="right" prop="totalCredit" min-width="120">
        <template #default="scope">{{ scope.row.totalCredit?.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.journal.journalEntry.zhiDanRen')" align="center" prop="financeUserName" min-width="100" />
      <el-table-column :label="t('erp.ui.finance.journal.list.shenHeRen')" align="center" prop="auditorName" min-width="100" />
      <el-table-column :label="t('common.status')" align="center" fixed="right" min-width="90" prop="status">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">未审核</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="success">已审核</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="220">
        <template #default="scope">
          <el-button link @click="openForm('detail', scope.row.id)" v-hasPermi="['erp:journal-entry:query']">
            {{ t('erp.ui.finance.budget.list.xiangQing') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:journal-entry:update']"
            :disabled="scope.row.status === 20"
          >
            {{ t('common.edit') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleUpdateStatus(scope.row.id, 20)"
            v-hasPermi="['erp:journal-entry:update-status']"
            v-if="scope.row.status === 10"
          >
            {{ t('erp.ui.finance.journal.list.shenHe') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleUpdateStatus(scope.row.id, 10)"
            v-hasPermi="['erp:journal-entry:update-status']"
            v-else
          >
            {{ t('erp.ui.finance.journal.list.fanShenHe') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete([scope.row.id])"
            v-hasPermi="['erp:journal-entry:delete']"
          >
            {{ t('common.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <JournalEntryForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { JournalEntryApi, JournalEntryVO } from '@/api/erp/finance/journal'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import JournalEntryForm from './JournalEntryForm.vue'

defineOptions({ name: 'ErpJournalEntry' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<JournalEntryVO[]>([])
const total = ref(0)
const exportLoading = ref(false)
const yearList = ref<any[]>([])
const postingDateRange = ref<string[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, no: undefined, voucherType: undefined,
  status: undefined, fiscalYearId: undefined,
  postingDateStart: undefined as string | undefined,
  postingDateEnd: undefined as string | undefined
})
const queryFormRef = ref()

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    // 处理日期范围
    if (postingDateRange.value && postingDateRange.value.length === 2) {
      queryParams.postingDateStart = postingDateRange.value[0]
      queryParams.postingDateEnd = postingDateRange.value[1]
    } else {
      queryParams.postingDateStart = undefined
      queryParams.postingDateEnd = undefined
    }
    const data = await JournalEntryApi.getJournalEntryPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

/** 搜索 */
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryFormRef.value.resetFields()
  postingDateRange.value = []
  handleQuery()
}

/** 新增/修改/详情 */
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

/** 批量删除 */
const handleDelete = async (ids: number[]) => {
  try {
    await message.delConfirm()
    await JournalEntryApi.deleteJournalEntry(ids)
    message.success(t('common.delSuccess'))
    await getList()
    selectionList.value = selectionList.value.filter(item => !ids.includes(item.id))
  } catch {}
}

/** 审核/反审核 */
const handleUpdateStatus = async (id: number, status: number) => {
  try {
    await message.confirm(status === 20 ? '确认审核该凭证？审核后将不可修改。' : '确认反审核该凭证？反审核后可重新编辑。')
    await JournalEntryApi.updateJournalEntryStatus(id, status)
    message.success(status === 20 ? '审核成功' : '反审核成功')
    await getList()
  } catch {}
}

/** 导出 */
const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await JournalEntryApi.exportJournalEntry(queryParams)
    download.excel(data, '记账凭证.xls')
  } catch {} finally { exportLoading.value = false }
}

/** 批量选中 */
const selectionList = ref<JournalEntryVO[]>([])
const handleSelectionChange = (rows: JournalEntryVO[]) => { selectionList.value = rows }

/** 初始化 */
onMounted(async () => {
  await getList()
  yearList.value = await FiscalYearApi.getFiscalYearSimpleList()
})
</script>
