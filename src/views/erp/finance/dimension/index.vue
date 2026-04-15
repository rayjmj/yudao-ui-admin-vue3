<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.product.category.productCategory.mingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.ui.product.category.productCategory.qingShuRuMingCheng')" clearable @keyup.enter="handleQuery" class="!w-200px" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.incentive.commissionRule.list.qiYong')" :value="0" />
          <el-option :label="t('erp.ui.finance.dimension.dimension.tingYong')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:accounting-dimension:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('erp.ui.finance.dimension.list.xinZengWeiDu') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      @row-click="handleRowClick"
      highlight-current-row
      style="cursor: pointer"
      table-layout="auto"
    >
      <el-table-column :label="t('erp.ui.finance.dimension.dimension.weiDuMingCheng')" prop="name" min-width="160" />
      <el-table-column :label="t('erp.ui.finance.dimension.dimension.weiDuBianMa')" prop="code" min-width="140" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" size="small">启用</el-tag>
          <el-tag v-else type="danger" size="small">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="150">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click.stop="openForm('update', scope.row.id)"
            v-hasPermi="['erp:accounting-dimension:update']"
          >{{ t('common.edit') }}</el-button>
          <el-button
            link
            type="danger"
            @click.stop="handleDelete(scope.row.id)"
            v-hasPermi="['erp:accounting-dimension:delete']"
          >{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <!-- 维度值 -->
  <ContentWrap v-if="currentDimension" :title="t('erp.ui.finance.dimension.list.weiDuZhiGuanLi')">
    <template #header>
      <div class="flex items-center justify-between w-full">
        <span>{{ currentDimension.name }} - 维度值</span>
        <el-button
          type="primary"
          plain
          size="small"
          @click="openValueForm('create')"
          v-hasPermi="['erp:accounting-dimension:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('erp.ui.finance.dimension.list.xinZengZhi') }}
        </el-button>
      </div>
    </template>
    <el-table v-loading="valueLoading" :data="valueList" :stripe="true" table-layout="auto">
      <el-table-column :label="t('erp.ui.finance.dimension.dimensionValue.zhiMingCheng')" prop="value" min-width="160" />
      <el-table-column :label="t('erp.ui.finance.dimension.dimensionValue.zhiBianMa')" prop="code" min-width="140" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" size="small">启用</el-tag>
          <el-tag v-else type="danger" size="small">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="150">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openValueForm('update', scope.row)"
            v-hasPermi="['erp:accounting-dimension:update']"
          >{{ t('common.edit') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDeleteValue(scope.row.id)"
            v-hasPermi="['erp:accounting-dimension:delete']"
          >{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="valueTotal" v-model:page="valueQueryParams.pageNo" v-model:limit="valueQueryParams.pageSize" @pagination="getValueList" />
  </ContentWrap>

  <DimensionForm ref="formRef" @success="getList" />
  <DimensionValueForm ref="valueFormRef" @success="getValueList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { AccountingDimensionApi, AccountingDimensionVO, AccountingDimensionValueVO } from '@/api/erp/finance/dimension'
import DimensionForm from './DimensionForm.vue'
import DimensionValueForm from './DimensionValueForm.vue'

defineOptions({ name: 'ErpAccountingDimension' })

const message = useMessage()
const { t } = useI18n()

// ========== 维度列表 ==========
const loading = ref(true)
const list = ref<AccountingDimensionVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AccountingDimensionApi.getDimensionPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await AccountingDimensionApi.deleteDimension(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

// ========== 维度值列表 ==========
const currentDimension = ref<AccountingDimensionVO | null>(null)
const valueLoading = ref(false)
const valueList = ref<AccountingDimensionValueVO[]>([])
const valueTotal = ref(0)
const valueQueryParams = reactive({ pageNo: 1, pageSize: 10 })

const handleRowClick = (row: AccountingDimensionVO) => {
  currentDimension.value = row
  valueQueryParams.pageNo = 1
  getValueList()
}

const getValueList = async () => {
  if (!currentDimension.value) return
  valueLoading.value = true
  try {
    const data = await AccountingDimensionApi.getDimensionValuePage({
      ...valueQueryParams, dimensionId: currentDimension.value.id
    })
    valueList.value = data.list
    valueTotal.value = data.total
  } finally { valueLoading.value = false }
}

const valueFormRef = ref()
const openValueForm = (type: string, row?: any) => {
  valueFormRef.value.open(type, currentDimension.value!.id, row)
}

const handleDeleteValue = async (id: number) => {
  try { await message.delConfirm(); await AccountingDimensionApi.deleteDimensionValue(id); message.success(t('common.delSuccess')); await getValueList() } catch {}
}

onMounted(() => { getList() })
</script>
