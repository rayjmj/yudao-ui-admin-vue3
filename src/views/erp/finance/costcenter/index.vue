<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.product.category.productCategory.mingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.ui.product.category.productCategory.qingShuRuMingCheng')" clearable @keyup.enter="handleQuery" class="!w-240px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['erp:cost-center:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button type="danger" plain @click="toggleExpandAll">
          <Icon icon="ep:sort" class="mr-5px" /> {{ t('erp.ui.finance.chartofaccount.list.zhanKaiZheDie') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      row-key="id"
      :default-expand-all="isExpandAll"
      v-if="refreshTable"
      table-layout="auto"
    >
      <el-table-column :label="t('erp.ui.finance.account.account.bianMa')" align="center" prop="code" />
      <el-table-column :label="t('crm.ui.product.category.productCategory.mingCheng')" align="center" prop="name" />
      <el-table-column :label="t('common.status')" align="center" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" align="center" prop="remark" />
      <el-table-column :label="t('common.operate')" align="center">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['erp:cost-center:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['erp:cost-center:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <CostCenterForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { handleTree } from '@/utils/tree'
import { CostCenterApi, CostCenterVO } from '@/api/erp/finance/costcenter'
import CostCenterForm from './CostCenterForm.vue'

defineOptions({ name: 'ErpCostCenter' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const list = ref<CostCenterVO[]>([])
const queryParams = reactive({ name: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await CostCenterApi.getCostCenterList(queryParams)
    list.value = handleTree(data, 'id', 'parentId')
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try { await message.delConfirm(); await CostCenterApi.deleteCostCenter(id); message.success(t('common.delSuccess')); await getList() } catch {}
}

const isExpandAll = ref(true)
const refreshTable = ref(true)
const toggleExpandAll = async () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  await nextTick()
  refreshTable.value = true
}

onMounted(() => { getList() })
</script>
