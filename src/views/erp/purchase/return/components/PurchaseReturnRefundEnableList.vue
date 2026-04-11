<!-- 可退款的采购退货单列表 -->
<template>
  <Dialog
    :title="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.xuanZeCaiGouTuiHuoJinZhanShiKeTuiKuan')"
    v-model="dialogVisible"
    :appendToBody="true"
    :scroll="true"
    width="1080"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        class="-mb-15px"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="68px"
      >
        <el-form-item :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.tuiHuoDanHao')" prop="no">
          <el-input
            v-model="queryParams.no"
            :placeholder="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.qingShuRuTuiHuoDanHao')"
            clearable
            @keyup.enter="handleQuery"
            class="!w-160px"
          />
        </el-form-item>
        <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
          <GenericRemoteIdSelect
            v-model="queryParams.productId"
            class="!w-160px"
            :placeholder="t('crm.ui.business.components.businessProduct.qingXuanZeChanPin')"
            :build-params="(kw) => ({ name: kw || undefined })"
            :load-page="ProductApi.getProductPage"
            :load-one="ProductApi.getProduct"
            :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
          />
        </el-form-item>
        <el-form-item :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.tuiHuoShiJian')" prop="orderTime">
          <el-date-picker
            v-model="queryParams.returnTime"
            value-format="YYYY-MM-DD HH:mm:ss"
            type="daterange"
            start-:placeholder="t('crm.ui.statistics.customer.list.kaiShiRiQi')"
            end-:placeholder="t('crm.ui.statistics.customer.list.jieShuRiQi')"
            :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
            class="!w-160px"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <el-table
        v-loading="loading"
        :data="list"
        :show-overflow-tooltip="true"
        :stripe="true"
        @selection-change="handleSelectionChange" table-layout="auto">
        <el-table-column width="30" :label="t('crm.ui.sign.signRecord.xuanZe')" type="selection" />
        <el-table-column min-width="180" :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.tuiHuoDanHao')" align="center" prop="no" />
        <el-table-column :label="t('erp.ui.finance.payment.financePayment.gongYingShang')" align="center" prop="supplierName" />
        <el-table-column :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.chanPinXinXi')" align="center" prop="productNames" min-width="200" />
        <el-table-column
          :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.tuiHuoShiJian')"
          align="center"
          prop="returnTime"
          :formatter="dateFormatter2"
          width="120px" />
        <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')" align="center" prop="creatorName" />
        <el-table-column
          :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.yingTuiJinE')"
          align="center"
          prop="totalPrice"
          :formatter="erpPriceTableColumnFormatter" />
        <el-table-column
          :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.yiTuiJinE')"
          align="center"
          prop="refundPrice"
          :formatter="erpPriceTableColumnFormatter" />
        <el-table-column :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.weiTuiJinE')" align="center">
          <template #default="scope">
            <span v-if="scope.row.refundPrice === scope.row.totalPrice">0</span>
            <el-tag type="danger" v-else>
              {{ erpPriceInputFormatter(scope.row.totalPrice - scope.row.refundPrice) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>
    <template #footer>
      <el-button :disabled="!selectionList.length" type="primary" @click="submitForm">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ElTable } from 'element-plus'
import { dateFormatter2 } from '@/utils/formatTime'
import { erpPriceInputFormatter, erpPriceTableColumnFormatter } from '@/utils'
import { ProductApi } from '@/api/erp/product/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { PurchaseReturnApi, PurchaseReturnVO } from '@/api/erp/purchase/return'
import { SaleReturnVO } from '@/api/erp/sale/return'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'PurchaseInPaymentEnableList' })

const list = ref<PurchaseReturnVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const loading = ref(false) // 列表的加载中
const dialogVisible = ref(false) // 弹窗的是否展示
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined,
  productId: undefined,
  returnTime: [],
  refundEnable: true,
  supplierId: undefined
})
const queryFormRef = ref() // 搜索的表单

/** 选中操作 */
const selectionList = ref<SaleReturnVO[]>([])
const handleSelectionChange = (rows: SaleReturnVO[]) => {
  selectionList.value = rows
}

/** 打开弹窗 */
const open = async (supplierId: number) => {
  dialogVisible.value = true
  await nextTick() // 等待，避免 queryFormRef 为空
  // 加载列表
  queryParams.supplierId = supplierId
  await resetQuery()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交选择 */
const emits = defineEmits<{
  (e: 'success', value: SaleReturnVO[]): void
}>()
const submitForm = () => {
  try {
    emits('success', selectionList.value)
  } finally {
    // 关闭弹窗
    dialogVisible.value = false
  }
}

/** 加载列表  */
const getList = async () => {
  loading.value = true
  try {
    const data = await PurchaseReturnApi.getPurchaseReturnPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  selectionList.value = []
  getList()
}
</script>
