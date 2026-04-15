<template>
  <ContentWrap>
    <el-form ref="queryFormRef" :inline="true" :model="queryParams" class="-mb-15px" label-width="68px">
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" class="!w-200px" clearable :placeholder="t('common.selectText')">
          <el-option :label="t('erp.ui.sale.deliveryConfirmation.list.daiQianShou')" :value="0" />
          <el-option :label="t('erp.ui.sale.deliveryConfirmation.list.yiQianShou')" :value="1" />
          <el-option :label="t('crm.ui.compliance.dealerQualification.list.yiGuoQi')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon class="mr-5px" icon="ep:search" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon class="mr-5px" icon="ep:refresh" /> {{ t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" table-layout="auto">
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouDanHao')" prop="confirmationNo" min-width="180" />
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.iD')" prop="saleOutId" min-width="120" />
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.iD2')" prop="customerId" min-width="120" />
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouFangShi')" prop="confirmMethod" min-width="140">
        <template #default="{ row }">
          {{ row.confirmMethod === 1 ? 'H5签收' : row.confirmMethod === 2 ? '销售代确认' : '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouRen')" prop="signerName" min-width="120" />
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouShiJian')" prop="confirmTime" min-width="170" />
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.zhangQiTianShu')" prop="creditTermDays" min-width="120" />
      <el-table-column align="center" :label="t('erp.ui.sale.deliveryConfirmation.list.yingShouRiQi')" prop="dueDate" min-width="130" />
      <el-table-column align="center" :label="t('common.status')" prop="status" min-width="110">
        <template #default="{ row }">
          <el-tag :type="statusTagType[row.status]">{{ statusMap[row.status] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column align="center" :label="t('common.operate')" min-width="200">
        <template #default="{ row }">
          <el-button v-hasPermi="['erp:delivery-confirmation:query']" link type="primary" @click="handleDetail(row)">
            {{ t('erp.ui.finance.budget.list.xiangQing') }}
          </el-button>
          <el-button
            v-if="row.status === 0"
            v-hasPermi="['erp:delivery-confirmation:update']"
            link
            type="success"
            @click="handleConfirm(row)"
          >
            {{ t('erp.ui.sale.deliveryConfirmation.list.daiQueRen') }}
          </el-button>
          <el-button v-if="row.status === 0" link type="warning" @click="copyLink(row)">
            {{ t('erp.ui.sale.deliveryConfirmation.list.fuZhiQianShouLianJie') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination v-model:limit="queryParams.pageSize" v-model:page="queryParams.pageNo" :total="total" @pagination="getList" />
  </ContentWrap>

  <!-- 详情弹窗 -->
  <Dialog :title="t('erp.ui.sale.deliveryConfirmation.list.qianShouQueRenXiangQing')" v-model="detailVisible" width="600px">
    <el-descriptions :column="2" border v-if="detailData">
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouDanHao')">{{ detailData.confirmationNo }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.iD')">{{ detailData.saleOutId }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.iD2')">{{ detailData.customerId }}</el-descriptions-item>
      <el-descriptions-item :label="t('common.status')">
        <el-tag :type="statusTagType[detailData.status]">{{ statusMap[detailData.status] }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouFangShi')">{{ detailData.confirmMethod === 1 ? 'H5签收' : detailData.confirmMethod === 2 ? '销售代确认' : '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouRen')">{{ detailData.signerName || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouRenDianHua')">{{ detailData.signerPhone || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouShiJian')">{{ detailData.confirmTime || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.zhangQiTianShu')">{{ detailData.creditTermDays }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.yingShouRiQi')">{{ detailData.dueDate || '-' }}</el-descriptions-item>
      <el-descriptions-item :label="t('erp.ui.sale.deliveryConfirmation.list.qianShouLingPai')" :span="2">{{ detailData.confirmationToken }}</el-descriptions-item>
    </el-descriptions>
  </Dialog>
</template>

<script setup lang="ts">
import { DeliveryConfirmationApi } from '@/api/erp/sale/deliveryConfirmation'
import type { DeliveryConfirmationVO } from '@/api/erp/sale/deliveryConfirmation'
import { useClipboard } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ErpDeliveryConfirmation' })

const message = useMessage()
const { copy } = useClipboard()

const loading = ref(true)
const total = ref(0)
const list = ref<any[]>([])
const queryParams = reactive({
  pageNo: 1, pageSize: 10,
  status: undefined as number | undefined
})
const queryFormRef = ref()

const statusMap: Record<number, string> = { 0: '待签收', 1: '已签收', 2: '已过期' }
const statusTagType: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }

const detailVisible = ref(false)
const detailData = ref<DeliveryConfirmationVO | null>(null)

const getList = async () => {
  loading.value = true
  try {
    const data = await DeliveryConfirmationApi.getConfirmationPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value?.resetFields(); handleQuery() }

const handleDetail = async (row: any) => {
  detailData.value = await DeliveryConfirmationApi.getConfirmation(row.id)
  detailVisible.value = true
}

const handleConfirm = async (row: any) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入签收人姓名', '销售代确认签收', {
      confirmButtonText: '确认签收',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '签收人姓名不能为空'
    })
    await DeliveryConfirmationApi.confirmBySales(row.id, value)
    message.success('签收成功')
    await getList()
  } catch {}
}

const copyLink = (row: any) => {
  const link = `${window.location.origin}/app/delivery-confirm/${row.confirmationToken}`
  copy(link)
  message.success('签收链接已复制到剪贴板')
}

onMounted(() => { getList() })
</script>
