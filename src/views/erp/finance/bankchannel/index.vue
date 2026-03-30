<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="银行名称" prop="bankName">
        <el-input v-model="queryParams.bankName" placeholder="请输入银行名称" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-150px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:bank-channel:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="银行编码" align="center" prop="bankCode" width="120" />
      <el-table-column label="银行名称" align="center" prop="bankName" min-width="140" />
      <el-table-column label="商户号" align="center" prop="merchantId" width="160" />
      <el-table-column label="API地址" align="center" prop="apiBaseUrl" min-width="200" />
      <el-table-column label="状态" align="center" prop="status" width="90">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:bank-channel:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:bank-channel:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <BankChannelForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { BankChannelApi, BankChannelVO } from '@/api/erp/finance/bankchannel'
import BankChannelForm from './BankChannelForm.vue'

defineOptions({ name: 'ErpBankChannel' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<BankChannelVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, bankName: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try { const data = await BankChannelApi.getBankChannelPage(queryParams); list.value = data.list; total.value = data.total } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await BankChannelApi.deleteBankChannel(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

onMounted(() => { getList() })
</script>
