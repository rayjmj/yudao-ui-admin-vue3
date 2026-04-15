<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.currency.currency.yuanBiZhong')" prop="fromCurrency">
        <el-input v-model="queryParams.fromCurrency" :placeholder="t('erp.ui.finance.currency.list.uSD')" clearable class="!w-150px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.currency.currency.muBiaoBiZhong')" prop="toCurrency">
        <el-input v-model="queryParams.toCurrency" :placeholder="t('erp.ui.finance.currency.currency.cNY')" clearable class="!w-150px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:currency-exchange:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column :label="t('erp.ui.finance.currency.currency.yuanBiZhong')" align="center" prop="fromCurrency" min-width="100" />
      <el-table-column :label="t('erp.ui.finance.currency.currency.muBiaoBiZhong')" align="center" prop="toCurrency" min-width="100" />
      <el-table-column :label="t('erp.ui.finance.currency.currency.huiL')" align="right" prop="exchangeRate" min-width="150">
        <template #default="scope">{{ scope.row.exchangeRate?.toFixed(6) }}</template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" align="center" prop="effectiveDate" min-width="130" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="150">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:currency-exchange:update']"
          >{{ t('common.edit') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:currency-exchange:delete']"
          >{{ t('common.delete') }}</el-button>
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
  } catch {} finally { loading.value = false }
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
