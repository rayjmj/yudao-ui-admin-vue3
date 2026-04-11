<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.zhangHuMingCheng')" prop="bankAccountName">
        <el-input v-model="queryParams.bankAccountName" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingShuRuZhangHuMingCheng')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.incentive.salesTarget.salesTarget.quanBu')" clearable class="!w-150px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:bank-account:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('erp.ui.finance.bankaccount.bankAccount.zhangHuHao')" align="center" prop="bankAccountNo" min-width="180" />
      <el-table-column :label="t('erp.ui.finance.bankaccount.bankAccount.zhangHuMingCheng')" align="center" prop="bankAccountName" min-width="140" />
      <el-table-column :label="t('erp.ui.finance.bankaccount.bankAccount.kaiHuHang')" align="center" prop="bankName" min-width="130" />
      <el-table-column :label="t('erp.ui.finance.bankaccount.bankAccount.zhiHangMingCheng')" align="center" prop="bankBranchName" min-width="140" />
      <el-table-column :label="t('erp.ui.finance.bankaccount.bankAccount.biZhong')" align="center" prop="currency" min-width="80" />
      <el-table-column :label="t('erp.ui.finance.bankaccount.list.guanLianQuDao')" align="center" prop="channelName" min-width="120">
        <template #default="scope">
          <span v-if="scope.row.channelId">
            {{ channelMap[scope.row.channelId] || '-' }}
          </span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="90">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:bank-account:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:bank-account:delete']">{{ t('common.delete') }}</el-button>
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
  try { const data = await BankAccountApi.getBankAccountPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false }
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
