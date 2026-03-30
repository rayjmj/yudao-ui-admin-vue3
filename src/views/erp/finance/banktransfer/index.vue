<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="编号" prop="no">
        <el-input v-model="queryParams.no" placeholder="请输入编号" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-150px">
          <el-option label="待提交" :value="10" />
          <el-option label="已提交" :value="20" />
          <el-option label="处理中" :value="30" />
          <el-option label="成功" :value="40" />
          <el-option label="失败" :value="60" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:bank-transfer:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column type="expand">
        <template #default="scope">
          <div style="padding: 10px 50px" v-if="scope.row.items && scope.row.items.length > 0">
            <el-table :data="scope.row.items" :stripe="true" size="small">
              <el-table-column label="收款账号" prop="payeeAccountNo" min-width="180" />
              <el-table-column label="收款人" prop="payeeName" width="120" />
              <el-table-column label="收款行" prop="payeeBankName" width="140" />
              <el-table-column label="金额" prop="amount" width="120" align="right">
                <template #default="{ row }">{{ row.amount?.toFixed(2) }}</template>
              </el-table-column>
              <el-table-column label="用途" prop="purpose" min-width="140" />
            </el-table>
          </div>
          <el-empty v-else description="暂无明细" :image-size="40" />
        </template>
      </el-table-column>
      <el-table-column label="编号" align="center" prop="no" min-width="140" />
      <el-table-column label="总金额" align="right" prop="totalAmount" width="120">
        <template #default="scope">
          <span style="font-weight: bold">{{ scope.row.totalAmount?.toFixed(2) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="笔数" align="center" prop="totalCount" width="70" />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 10">待提交</el-tag>
          <el-tag v-else-if="scope.row.status === 20" type="warning">已提交</el-tag>
          <el-tag v-else-if="scope.row.status === 30" type="warning">处理中</el-tag>
          <el-tag v-else-if="scope.row.status === 40" type="success">成功</el-tag>
          <el-tag v-else-if="scope.row.status === 60" type="danger">失败</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="银行流水号" align="center" prop="bankSerialNo" width="160" />
      <el-table-column label="提交时间" align="center" prop="submitTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="完成时间" align="center" prop="finishTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="失败原因" align="center" prop="failReason" min-width="140">
        <template #default="scope">
          <span v-if="scope.row.failReason" style="color: #F56C6C">{{ scope.row.failReason }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="250px">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:bank-transfer:update']" v-if="scope.row.status === 10">编辑</el-button>
          <el-button link type="success" @click="handleSubmit(scope.row.id)"
            v-hasPermi="['erp:bank-transfer:submit']" v-if="scope.row.status === 10">提交</el-button>
          <el-button link type="warning" @click="handleRefresh(scope.row.id)"
            v-if="scope.row.status === 20 || scope.row.status === 30">刷新状态</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:bank-transfer:delete']" v-if="scope.row.status === 10">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <BankTransferForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { BankTransferApi, BankTransferVO } from '@/api/erp/finance/banktransfer'
import BankTransferForm from './BankTransferForm.vue'

defineOptions({ name: 'ErpBankTransfer' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<BankTransferVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, no: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await BankTransferApi.getBankTransferPage(queryParams)
    // 加载每条记录的明细
    const rows = data.list || []
    for (const row of rows) {
      try {
        const detail = await BankTransferApi.getBankTransfer(row.id)
        row.items = detail.items || []
      } catch { row.items = [] }
    }
    list.value = rows
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await BankTransferApi.deleteBankTransfer(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleSubmit = async (id: number) => {
  try {
    await message.confirm('确认提交转账指令？提交后将调用银行接口发起转账。')
    await BankTransferApi.submitBankTransfer(id)
    message.success('提交成功')
    await getList()
  } catch {}
}

const handleRefresh = async (id: number) => {
  try {
    await BankTransferApi.refreshBankTransferStatus(id)
    message.success('状态已刷新')
    await getList()
  } catch {}
}

onMounted(() => { getList() })
</script>
