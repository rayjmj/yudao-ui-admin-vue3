<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="100px">
      <el-form-item label="银行账户" prop="bankAccountId">
        <el-select v-model="queryParams.bankAccountId" placeholder="请选择银行账户" clearable class="!w-240px">
          <el-option v-for="item in accountList" :key="item.id" :label="`${item.bankAccountName} (${item.bankAccountNo})`" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="对账状态" prop="reconcileStatus">
        <el-select v-model="queryParams.reconcileStatus" placeholder="请选择" clearable class="!w-150px">
          <el-option label="未对账" :value="0" />
          <el-option label="已对账" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="交易日期" prop="transactionDate">
        <el-date-picker v-model="transDateRange" type="daterange" value-format="YYYY-MM-DD"
          start-placeholder="开始日期" end-placeholder="结束日期" class="!w-240px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="handleFetch" v-hasPermi="['erp:bank-statement:fetch']">
          <Icon icon="ep:download" class="mr-5px" /> 拉取流水
        </el-button>
        <el-button type="success" plain @click="handleAutoReconcile" v-hasPermi="['erp:bank-statement:reconcile']">
          <Icon icon="ep:check" class="mr-5px" /> 自动对账
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 统计卡片 -->
  <el-row :gutter="16" style="margin-bottom: 16px; padding: 0 16px" v-if="list.length > 0">
    <el-col :span="6">
      <el-card shadow="never">
        <el-statistic title="总笔数" :value="total" />
      </el-card>
    </el-col>
    <el-col :span="6">
      <el-card shadow="never">
        <el-statistic title="收入金额" :value="summaryIncome" :precision="2" value-style="color: #67C23A" />
      </el-card>
    </el-col>
    <el-col :span="6">
      <el-card shadow="never">
        <el-statistic title="支出金额" :value="summaryExpense" :precision="2" value-style="color: #F56C6C" />
      </el-card>
    </el-col>
    <el-col :span="6">
      <el-card shadow="never">
        <el-statistic title="未对账笔数" :value="summaryUnreconciled" />
      </el-card>
    </el-col>
  </el-row>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="交易日期" align="center" prop="transactionDate" width="110" />
      <el-table-column label="金额" align="right" prop="amount" width="120">
        <template #default="scope">
          <span :style="{ color: scope.row.direction === 1 ? '#67C23A' : '#F56C6C', fontWeight: 'bold' }">
            {{ scope.row.direction === 2 ? '-' : '' }}{{ scope.row.amount?.toFixed(2) }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="收支" align="center" prop="direction" width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.direction === 1" type="success" size="small">收入</el-tag>
          <el-tag v-else-if="scope.row.direction === 2" type="danger" size="small">支出</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="对方户名" align="center" prop="counterpartyName" min-width="140" />
      <el-table-column label="对方账号" align="center" prop="counterpartyAccountNo" min-width="180" />
      <el-table-column label="用途" align="center" prop="purpose" min-width="140" />
      <el-table-column label="银行流水号" align="center" prop="bankSerialNo" min-width="160" />
      <el-table-column label="对账状态" align="center" prop="reconcileStatus" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.reconcileStatus === 0" type="warning" size="small">未对账</el-tag>
          <el-tag v-else-if="scope.row.reconcileStatus === 1" type="success" size="small">已对账</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="150px">
        <template #default="scope">
          <el-button link type="primary" @click="handleManualReconcile(scope.row)"
            v-hasPermi="['erp:bank-statement:reconcile']" v-if="scope.row.reconcileStatus === 0">手动对账</el-button>
          <el-button link type="warning" @click="handleCancelReconcile(scope.row.id)"
            v-hasPermi="['erp:bank-statement:reconcile']" v-if="scope.row.reconcileStatus === 1">取消对账</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 拉取流水弹窗 -->
  <Dialog title="拉取银行流水" v-model="fetchDialogVisible">
    <el-form ref="fetchFormRef" :model="fetchData" :rules="fetchRules" label-width="100px">
      <el-form-item label="银行账户" prop="bankAccountId">
        <el-select v-model="fetchData.bankAccountId" placeholder="请选择银行账户" class="!w-full">
          <el-option v-for="item in accountList" :key="item.id" :label="`${item.bankAccountName} (${item.bankAccountNo})`" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="日期范围">
        <el-row :gutter="10" style="width: 100%">
          <el-col :span="12">
            <el-form-item prop="startDate" style="margin-bottom: 0">
              <el-date-picker v-model="fetchData.startDate" type="date" value-format="YYYY-MM-DD" placeholder="开始日期" class="!w-full" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item prop="endDate" style="margin-bottom: 0">
              <el-date-picker v-model="fetchData.endDate" type="date" value-format="YYYY-MM-DD" placeholder="结束日期" class="!w-full" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="doFetch" type="primary" :loading="fetchLoading">确 定</el-button>
      <el-button @click="fetchDialogVisible = false">取 消</el-button>
    </template>
  </Dialog>

  <!-- 手动对账弹窗 -->
  <Dialog title="手动对账" v-model="reconcileDialogVisible">
    <el-descriptions :column="2" border style="margin-bottom: 15px">
      <el-descriptions-item label="交易日期">{{ currentStatement?.transactionDate }}</el-descriptions-item>
      <el-descriptions-item label="金额">{{ currentStatement?.amount?.toFixed(2) }}</el-descriptions-item>
      <el-descriptions-item label="对方户名">{{ currentStatement?.counterpartyName }}</el-descriptions-item>
      <el-descriptions-item label="用途">{{ currentStatement?.purpose }}</el-descriptions-item>
    </el-descriptions>
    <el-form ref="reconcileFormRef" :model="reconcileData" :rules="reconcileRules" label-width="100px">
      <el-form-item label="凭证类型" prop="voucherType">
        <el-select v-model="reconcileData.voucherType" placeholder="请选择凭证类型" class="!w-full">
          <el-option label="付款单" value="payment" />
          <el-option label="收款单" value="receipt" />
        </el-select>
      </el-form-item>
      <el-form-item label="凭证ID" prop="voucherId">
        <el-input-number v-model="reconcileData.voucherId" :min="1" :controls="false" class="!w-full" placeholder="请输入对应的付款单/收款单ID" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="doManualReconcile" type="primary" :loading="reconcileLoading">确 定</el-button>
      <el-button @click="reconcileDialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { BankStatementApi, BankStatementVO } from '@/api/erp/finance/bankstatement'
import { BankAccountApi } from '@/api/erp/finance/bankaccount'

defineOptions({ name: 'ErpBankStatement' })

const message = useMessage()

const loading = ref(true)
const list = ref<BankStatementVO[]>([])
const total = ref(0)
const accountList = ref<any[]>([])
const transDateRange = ref<string[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, bankAccountId: undefined, reconcileStatus: undefined,
  transactionDateStart: undefined as string | undefined,
  transactionDateEnd: undefined as string | undefined
})
const queryFormRef = ref()

/** 统计数据 */
const summaryIncome = computed(() => list.value.filter(r => r.direction === 1).reduce((sum, r) => sum + (r.amount || 0), 0))
const summaryExpense = computed(() => list.value.filter(r => r.direction === 2).reduce((sum, r) => sum + (r.amount || 0), 0))
const summaryUnreconciled = computed(() => list.value.filter(r => r.reconcileStatus === 0).length)

// 拉取流水
const fetchDialogVisible = ref(false)
const fetchLoading = ref(false)
const fetchData = ref({ bankAccountId: undefined as any, startDate: undefined as any, endDate: undefined as any })
const fetchRules = reactive({
  bankAccountId: [{ required: true, message: '请选择银行账户', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
})
const fetchFormRef = ref()

// 手动对账
const reconcileDialogVisible = ref(false)
const reconcileLoading = ref(false)
const currentStatementId = ref<number>()
const currentStatement = ref<any>(null)
const reconcileData = ref({ voucherType: undefined as any, voucherId: undefined as any })
const reconcileRules = reactive({
  voucherType: [{ required: true, message: '请选择凭证类型', trigger: 'change' }],
  voucherId: [{ required: true, message: '请输入凭证ID', trigger: 'blur' }]
})
const reconcileFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    if (transDateRange.value && transDateRange.value.length === 2) {
      queryParams.transactionDateStart = transDateRange.value[0]
      queryParams.transactionDateEnd = transDateRange.value[1]
    } else {
      queryParams.transactionDateStart = undefined
      queryParams.transactionDateEnd = undefined
    }
    const data = await BankStatementApi.getBankStatementPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryFormRef.value.resetFields()
  transDateRange.value = []
  handleQuery()
}

const handleFetch = () => {
  fetchData.value = { bankAccountId: queryParams.bankAccountId, startDate: undefined, endDate: undefined }
  fetchDialogVisible.value = true
}

const doFetch = async () => {
  await fetchFormRef.value.validate()
  fetchLoading.value = true
  try {
    const count = await BankStatementApi.fetchStatements(fetchData.value.bankAccountId!, fetchData.value.startDate!, fetchData.value.endDate!)
    message.success(`成功拉取 ${count} 条流水`)
    fetchDialogVisible.value = false
    await getList()
  } finally { fetchLoading.value = false }
}

const handleAutoReconcile = async () => {
  if (!queryParams.bankAccountId) { message.warning('请先选择银行账户'); return }
  try {
    await message.confirm('确认对该账户执行自动对账？系统将自动匹配金额和日期相近的付款单/收款单。')
    const count = await BankStatementApi.autoReconcile(queryParams.bankAccountId)
    message.success(`自动对账完成，匹配 ${count} 条`)
    await getList()
  } catch {}
}

const handleManualReconcile = (row: any) => {
  currentStatementId.value = row.id
  currentStatement.value = row
  reconcileData.value = { voucherType: row.direction === 2 ? 'payment' : 'receipt', voucherId: undefined }
  reconcileDialogVisible.value = true
}

const doManualReconcile = async () => {
  await reconcileFormRef.value.validate()
  reconcileLoading.value = true
  try {
    await BankStatementApi.manualReconcile(currentStatementId.value!, reconcileData.value.voucherType!, reconcileData.value.voucherId!)
    message.success('对账成功')
    reconcileDialogVisible.value = false
    await getList()
  } finally { reconcileLoading.value = false }
}

const handleCancelReconcile = async (id: number) => {
  try {
    await message.confirm('确认取消该流水的对账？')
    await BankStatementApi.cancelReconcile(id)
    message.success('已取消对账')
    await getList()
  } catch {}
}

onMounted(async () => {
  accountList.value = await BankAccountApi.getBankAccountSimpleList()
  getList()
})
</script>
