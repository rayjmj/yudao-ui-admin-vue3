<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.product.category.productCategory.mingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.ui.product.category.productCategory.qingShuRuMingCheng')" clearable @keyup.enter="handleQuery" class="!w-200px" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.tax.taxTemplate.leiXing')" prop="type">
        <el-select v-model="queryParams.type" :placeholder="t('erp.ui.finance.tax.taxTemplate.qingXuanZeLeiXing')" clearable class="!w-240px">
          <el-option :label="t('erp.ui.finance.tax.taxTemplate.xiaoXiangShui')" value="sales" />
          <el-option :label="t('erp.ui.finance.tax.taxTemplate.jinXiangShui')" value="purchase" />
        </el-select>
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
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:tax-template:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column :label="t('erp.ui.finance.tax.taxTemplate.muBanMingCheng')" prop="name" min-width="160" />
      <el-table-column :label="t('erp.ui.finance.tax.list.shuiLV2')" align="right" prop="taxRate" min-width="100">
        <template #default="scope">{{ scope.row.taxRate }}%</template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.finance.tax.taxTemplate.leiXing')" align="center" prop="type" min-width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.type === 'sales'" type="success" size="small">销项税</el-tag>
          <el-tag v-else-if="scope.row.type === 'purchase'" type="warning" size="small">进项税</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="80">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" size="small">启用</el-tag>
          <el-tag v-else type="danger" size="small">停用</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark" min-width="140" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180" />
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="150">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:tax-template:update']"
          >{{ t('common.edit') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['erp:tax-template:delete']"
          >{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>

  <TaxTemplateForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { TaxTemplateApi, TaxTemplateVO } from '@/api/erp/finance/tax'
import TaxTemplateForm from './TaxTemplateForm.vue'

defineOptions({ name: 'ErpTaxTemplate' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<TaxTemplateVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, type: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await TaxTemplateApi.getTaxTemplatePage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await TaxTemplateApi.deleteTaxTemplate(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

onMounted(() => { getList() })
</script>
