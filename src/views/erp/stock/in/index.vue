<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('erp.ui.stock.in.stockIn.ruKuDanHao')" prop="no">
        <el-input
          v-model="queryParams.no"
          :placeholder="t('erp.ui.stock.in.list.qingShuRuRuKuDanHao')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
        <GenericRemoteIdSelect
          v-model="queryParams.productId"
          class="!w-240px"
          :placeholder="t('crm.ui.business.components.businessProduct.qingXuanZeChanPin')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.stock.in.stockIn.ruKuShiJian')" prop="inTime">
        <el-date-picker
          v-model="queryParams.inTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-:placeholder="t('crm.ui.statistics.customer.list.kaiShiRiQi')"
          end-:placeholder="t('crm.ui.statistics.customer.list.jieShuRiQi')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.payment.financePayment.gongYingShang')" prop="supplierId">
        <GenericRemoteIdSelect
          v-model="queryParams.supplierId"
          class="!w-240px"
          :placeholder="t('erp.ui.finance.payment.financePayment.qingXuanZeGongYingShang')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="SupplierApi.getSupplierPage"
          :load-one="SupplierApi.getSupplier"
          :label-formatter="(s) => s.name"
        />
      </el-form-item>
      <el-form-item v-show="showAdvanced" :label="t('erp.ui.stock.check.list.cangKu')" prop="warehouseId">
        <GenericRemoteIdSelect
          v-model="queryParams.warehouseId"
          class="!w-240px"
          :placeholder="t('erp.ui.stock.check.list.qingXuanZeCangKu')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="WarehouseApi.getWarehousePage"
          :load-one="WarehouseApi.getWarehouse"
          :label-formatter="(w) => w.name"
        />
      </el-form-item>
      <el-form-item v-show="showAdvanced" :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')" prop="creator">
        <GenericRemoteIdSelect
          v-model="queryParams.creator"
          class="!w-240px"
          :placeholder="t('erp.ui.stock.check.list.qingXuanZeChuangJianRen')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="getUserPage"
          :load-one="getUser"
          :label-formatter="(u) => u.nickname || u.username"
        />
      </el-form-item>
      <el-form-item v-show="showAdvanced" :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_AUDIT_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-show="showAdvanced" :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input
          v-model="queryParams.remark"
          :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:stock-in:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:stock-in:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('crm.ui.product.list.daoChu') }}
        </el-button>
        <el-button
          type="danger"
          plain
          @click="handleDelete(selectionList.map((item) => item.id))"
          v-hasPermi="['erp:stock-in:delete']"
          :disabled="selectionList.length === 0"
        >
          <Icon icon="ep:delete" class="mr-5px" /> {{ t('common.delete') }}
        </el-button>
        <el-button link type="primary" @click="showAdvanced = !showAdvanced">
          {{ showAdvanced ? '收起' : '展开' }}
          <Icon :icon="showAdvanced ? 'ep:arrow-up' : 'ep:arrow-down'" class="ml-5px" />
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      @selection-change="handleSelectionChange" table-layout="auto">
      <el-table-column width="30" :label="t('crm.ui.sign.signRecord.xuanZe')" type="selection" />
      <el-table-column min-width="180" :label="t('erp.ui.stock.in.stockIn.ruKuDanHao')" prop="no" />
      <el-table-column :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.chanPinXinXi')" prop="productNames" min-width="200" />
      <el-table-column :label="t('erp.ui.finance.payment.financePayment.gongYingShang')" prop="supplierName" />
      <el-table-column
        :label="t('erp.ui.stock.in.stockIn.ruKuShiJian')"
        align="center"
        prop="inTime"
        :formatter="dateFormatter2"
        width="120px" />
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')" prop="creatorName" />
      <el-table-column
        :label="t('crm.ui.business.components.businessProduct.shuLiang')"
        align="right"
        prop="totalCount"
        :formatter="erpCountTableColumnFormatter" />
      <el-table-column
        :label="t('erp.ui.finance.bankstatement.list.jinE')"
        align="right"
        prop="totalPrice"
        :formatter="erpPriceTableColumnFormatter" />
      <el-table-column :label="t('common.status')" align="center" fixed="right" min-width="90" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_AUDIT_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.operate')" align="center" fixed="right" min-width="220">
        <template #default="scope">
          <el-button
            link
            @click="openForm('detail', scope.row.id)"
            v-hasPermi="['erp:stock-in:query']"
          >
            {{ t('erp.ui.finance.budget.list.xiangQing') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:stock-in:update']"
            :disabled="scope.row.status === 20"
          >
            {{ t('common.edit') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleUpdateStatus(scope.row.id, 20)"
            v-hasPermi="['erp:stock-in:update-status']"
            v-if="scope.row.status === 10"
          >
            {{ t('erp.ui.finance.budget.list.shenPi') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleUpdateStatus(scope.row.id, 10)"
            v-hasPermi="['erp:stock-in:update-status']"
            v-else
          >
            {{ t('erp.ui.finance.payment.list.fanShenPi') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete([scope.row.id])"
            v-hasPermi="['erp:stock-in:delete']"
          >
            {{ t('common.delete') }}
          </el-button>
        </template>
      </el-table-column>
      <template #empty>
        <el-empty description="暂无数据" />
      </template>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <StockInForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import { StockInApi, StockInVO } from '@/api/erp/stock/in'
import StockInForm from './StockInForm.vue'
import { ProductApi } from '@/api/erp/product/product'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import { SupplierApi } from '@/api/erp/purchase/supplier'
import { erpCountTableColumnFormatter, erpPriceTableColumnFormatter } from '@/utils'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { getUser, getUserPage } from '@/api/system/user'

/** ERP 其它入库单列表 */
defineOptions({ name: 'ErpStockIn' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<StockInVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined,
  productId: undefined,
  supplierId: undefined,
  inTime: [],
  status: undefined,
  remark: undefined,
  creator: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const showAdvanced = ref(false) // 高级搜索展开/收起

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await StockInApi.getStockInPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (ids: number[]) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await StockInApi.deleteStockIn(ids)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
    selectionList.value = selectionList.value.filter((item) => !ids.includes(item.id))
  } catch {}
}

/** 审批/反审批操作 */
const handleUpdateStatus = async (id: number, status: number) => {
  try {
    // 审批的二次确认
    await message.confirm(
      status === 20
        ? t('erp.stock.in.approveConfirm')
        : t('erp.stock.in.unapproveConfirm')
    )
    // 发起审批
    await StockInApi.updateStockInStatus(id, status)
    message.success(
      status === 20
        ? t('erp.stock.in.approveSuccess')
        : t('erp.stock.in.unapproveSuccess')
    )
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await StockInApi.exportStockIn(queryParams)
    download.excel(data, t('erp.stock.in.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 选中操作 */
const selectionList = ref<StockInVO[]>([])
const handleSelectionChange = (rows: StockInVO[]) => {
  selectionList.value = rows
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
