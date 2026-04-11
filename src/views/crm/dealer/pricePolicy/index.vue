<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" prop="dealerId">
        <GenericRemoteIdSelect
          v-model="queryParams.dealerId"
          :placeholder="t('crm.ui.compliance.dealerQualification.dealerQualification.qingXuanZeJingXiaoShang')"
          class="!w-240px"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:dealer-price-policy:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" align="center" prop="dealerName" min-width="160px" />
      <el-table-column :label="t('crm.ui.business.detail.list.chanPin')" align="center" prop="productName" min-width="160px" />
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.gongHuoJia')" align="center" prop="dealerPrice" min-width="120px" />
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.fanLiBiLi')" align="center" prop="rebatePercent" min-width="120px" />
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" align="center" prop="effectiveDate" min-width="120px" />
      <el-table-column :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shiXiaoRiQi')" align="center" prop="expiryDate" min-width="120px" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:dealer-price-policy:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:dealer-price-policy:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <PricePolicyForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DealerPricePolicyApi, DealerPricePolicyVO } from '@/api/crm/dealerPricePolicy'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import PricePolicyForm from './PricePolicyForm.vue'

defineOptions({ name: 'CrmDealerPricePolicy' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DealerPricePolicyVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await DealerPricePolicyApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DealerPricePolicyApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
})
</script>
