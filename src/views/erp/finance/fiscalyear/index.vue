<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.fiscalyear.fiscalYear.nianDuMingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('erp.ui.finance.fiscalyear.list.qingShuRuNianDuMingCheng')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:fiscal-year:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column type="expand">
        <template #default="scope">
          <el-table :data="scope.row.periods" :stripe="true" style="margin: 10px 50px" table-layout="auto">
            <el-table-column :label="t('erp.ui.finance.fiscalyear.list.qiJianMingCheng')" align="center" prop="name" />
            <el-table-column :label="t('crm.ui.statistics.customer.list.kaiShiRiQi')" align="center" prop="startDate" />
            <el-table-column :label="t('crm.ui.statistics.customer.list.jieShuRiQi')" align="center" prop="endDate" />
            <el-table-column :label="t('crm.ui.serviceQuality.complaint.complaint.yiGuanBi')" align="center" prop="closed">
              <template #default="{ row }">
                <el-switch v-model="row.closed" @change="handlePeriodClosedChange(row)" v-hasPermi="['erp:fiscal-year:update']" />
              </template>
            </el-table-column>
          </el-table>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.fiscalyear.fiscalYear.nianDuMingCheng')" align="center" prop="name" />
      <el-table-column :label="t('crm.ui.statistics.customer.list.kaiShiRiQi')" align="center" prop="startDate" />
      <el-table-column :label="t('crm.ui.statistics.customer.list.jieShuRiQi')" align="center" prop="endDate" />
      <el-table-column :label="t('crm.ui.serviceQuality.complaint.complaint.yiGuanBi')" align="center" prop="closed">
        <template #default="scope">
          <el-switch v-model="scope.row.closed" @change="handleClosedChange(scope.row)" v-hasPermi="['erp:fiscal-year:update']" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" align="center" prop="remark" />
      <el-table-column :label="t('common.operate')" align="center">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:fiscal-year:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:fiscal-year:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <FiscalYearForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { FiscalYearApi, FiscalYearVO } from '@/api/erp/finance/fiscalyear'
import FiscalYearForm from './FiscalYearForm.vue'

defineOptions({ name: 'ErpFiscalYear' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<any[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await FiscalYearApi.getFiscalYearPage(queryParams)
    const rows = data.list || []
    for (const row of rows) {
      try { row.periods = await FiscalYearApi.getPeriodList(row.id) } catch { row.periods = [] }
    }
    list.value = rows
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await FiscalYearApi.deleteFiscalYear(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const handleClosedChange = async (row: any) => {
  try { await FiscalYearApi.updateFiscalYearClosed(row.id, row.closed); message.success('操作成功') } catch { row.closed = !row.closed }
}

const handlePeriodClosedChange = async (row: any) => {
  try { await FiscalYearApi.updatePeriodClosed(row.id, row.closed); message.success('操作成功') } catch { row.closed = !row.closed }
}

onMounted(() => { getList() })
</script>
