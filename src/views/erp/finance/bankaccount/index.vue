<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="账户名称" prop="bankAccountName">
        <el-input v-model="queryParams.bankAccountName" placeholder="请输入账户名称" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-150px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:bank-account:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="账户号" align="center" prop="bankAccountNo" min-width="180" />
      <el-table-column label="账户名称" align="center" prop="bankAccountName" min-width="140" />
      <el-table-column label="开户行" align="center" prop="bankName" width="130" />
      <el-table-column label="支行名称" align="center" prop="bankBranchName" width="140" />
      <el-table-column label="币种" align="center" prop="currency" width="80" />
      <el-table-column label="关联渠道" align="center" prop="channelName" width="120">
        <template #default="scope">
          <span v-if="scope.row.channelId">
            {{ channelMap[scope.row.channelId] || '-' }}
          </span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:bank-account:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:bank-account:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <BankAccountForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { BankAccountApi, BankAccountVO } from '@/api/erp/finance/bankaccount'
import { BankChannelApi } from '@/api/erp/finance/bankchannel'
import BankAccountForm from './BankAccountForm.vue'

defineOptions({ name: 'ErpBankAccount' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<BankAccountVO[]>([])
const total = ref(0)
const channelMap = ref<Record<number, string>>({})
const queryParams = reactive({ pageNo: 1, pageSize: 10, bankAccountName: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await BankAccountApi.getBankAccountPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await BankAccountApi.deleteBankAccount(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

onMounted(async () => {
  // 加载渠道映射
  const channels = await BankChannelApi.getBankChannelSimpleList()
  channelMap.value = channels.reduce((map: Record<number, string>, item: any) => {
    map[item.id] = item.bankName
    return map
  }, {})
  getList()
})
</script>
