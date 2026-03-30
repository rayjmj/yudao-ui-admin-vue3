<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item label="源币种" prop="fromCurrency">
        <el-input v-model="queryParams.fromCurrency" placeholder="如 USD" clearable class="!w-150px" />
      </el-form-item>
      <el-form-item label="目标币种" prop="toCurrency">
        <el-input v-model="queryParams.toCurrency" placeholder="如 CNY" clearable class="!w-150px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:currency-exchange:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="源币种" align="center" prop="fromCurrency" width="100" />
      <el-table-column label="目标币种" align="center" prop="toCurrency" width="100" />
      <el-table-column label="汇率" align="right" prop="exchangeRate" width="150">
        <template #default="scope">{{ scope.row.exchangeRate?.toFixed(6) }}</template>
      </el-table-column>
      <el-table-column label="生效日期" align="center" prop="effectiveDate" width="130" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" fixed="right" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:currency-exchange:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:currency-exchange:delete']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <CurrencyForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { CurrencyExchangeApi, CurrencyExchangeRateVO } from '@/api/erp/finance/currency'
import CurrencyForm from './CurrencyForm.vue'

defineOptions({ name: 'ErpCurrencyExchange' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<CurrencyExchangeRateVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1, pageSize: 10, fromCurrency: undefined, toCurrency: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await CurrencyExchangeApi.getCurrencyExchangePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await CurrencyExchangeApi.deleteCurrencyExchange(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

onMounted(() => { getList() })
</script>
