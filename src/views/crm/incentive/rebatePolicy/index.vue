<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.zhengCeMingCheng')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.ui.incentive.rebatePolicy.list.qingShuRu')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.fanLiLeiXing')" prop="rebateType">
        <el-select v-model="queryParams.rebateType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.incentive.rebatePolicy.list.nianFan')" :value="1" />
          <el-option :label="t('crm.ui.incentive.rebatePolicy.list.jiFan')" :value="2" />
          <el-option :label="t('crm.ui.incentive.rebatePolicy.list.daLiangJiang')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.incentive.commissionRule.list.qiYong')" :value="0" />
          <el-option :label="t('crm.ui.incentive.commissionRule.list.jinYong')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:incentive:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column label="ID" align="center" prop="id" min-width="72" />
      <el-table-column :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.zhengCeMingCheng')" align="center" prop="name" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.fanLiLeiXing')" align="center" prop="rebateType" min-width="120">
        <template #default="{ row }">
          <el-tag v-if="row.rebateType === 1">年返</el-tag>
          <el-tag v-else-if="row.rebateType === 2" type="success">季返</el-tag>
          <el-tag v-else type="warning">达量奖</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.incentive.rebatePolicy.rebatePolicy.jingXiaoShangJiBie')" align="center" prop="dealerLevel" min-width="120" />
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" align="center" prop="effectiveDate" min-width="130" />
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shiXiaoRiQi')" align="center" prop="expiryDate" min-width="130" />
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">启用</el-tag>
          <el-tag v-else type="danger">禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:incentive:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:incentive:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RebatePolicyForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { RebatePolicyApi, RebatePolicyVO } from '@/api/crm/incentive'
import RebatePolicyForm from './RebatePolicyForm.vue'

defineOptions({ name: 'CrmRebatePolicy' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<RebatePolicyVO[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10, name: undefined, rebateType: undefined, status: undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await RebatePolicyApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => {
  queryParams.name = undefined; queryParams.rebateType = undefined; queryParams.status = undefined
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await RebatePolicyApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
