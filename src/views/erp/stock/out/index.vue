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
      <el-form-item :label="t('erp.ui.stock.out.stockOut.chuKuDanHao')" prop="no">
        <el-input
          v-model="queryParams.no"
          :placeholder="t('erp.ui.stock.out.list.qingShuRuChuKuDanHao')"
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
      <el-form-item :label="t('erp.ui.stock.out.stockOut.chuKuShiJian')" prop="outTime">
        <el-date-picker
          v-model="queryParams.outTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-:placeholder="t('crm.ui.statistics.customer.list.kaiShiRiQi')"
          end-:placeholder="t('crm.ui.statistics.customer.list.jieShuRiQi')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.doctor.list.keHu')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="queryParams.customerId"
          class="!w-240px"
          :placeholder="t('erp.ui.stock.out.list.qingXuanZeGongKeHu')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
      <el-form-item :label="t('erp.ui.stock.check.list.cangKu')" prop="warehouseId">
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
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')" prop="creator">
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
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_AUDIT_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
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
          v-hasPermi="['erp:stock-out:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:stock-out:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('crm.ui.product.list.daoChu') }}
        </el-button>
        <el-button
          type="danger"
          plain
          @click="handleDelete(selectionList.map((item) => item.id))"
          v-hasPermi="['erp:stock-out:delete']"
          :disabled="selectionList.length === 0"
        >
          <Icon icon="ep:delete" class="mr-5px" /> {{ t('common.delete') }}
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
      <el-table-column min-width="180" :label="t('erp.ui.stock.out.stockOut.chuKuDanHao')" align="center" prop="no" />
      <el-table-column :label="t('erp.ui.purchase.return.components.purchaseReturnRefundEnableList.chanPinXinXi')" align="center" prop="productNames" min-width="200" />
      <el-table-column :label="t('crm.ui.doctor.list.keHu')" align="center" prop="customerName" />
      <el-table-column
        :label="t('erp.ui.stock.out.stockOut.chuKuShiJian')"
        align="center"
        prop="outTime"
        :formatter="dateFormatter2"
        width="120px" />
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.chuangJianRen')" align="center" prop="creatorName" />
      <el-table-column
        :label="t('crm.ui.business.components.businessProduct.shuLiang')"
        align="center"
        prop="totalCount"
        :formatter="erpCountTableColumnFormatter" />
      <el-table-column
        :label="t('erp.ui.finance.bankstatement.list.jinE')"
        align="center"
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
            v-hasPermi="['erp:stock-out:query']"
          >
            {{ t('erp.ui.finance.budget.list.xiangQing') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:stock-out:update']"
            :disabled="scope.row.status === 20"
          >
            {{ t('common.edit') }}
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleUpdateStatus(scope.row.id, 20)"
            v-hasPermi="['erp:stock-out:update-status']"
            v-if="scope.row.status === 10"
          >
            {{ t('erp.ui.finance.budget.list.shenPi') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleUpdateStatus(scope.row.id, 10)"
            v-hasPermi="['erp:stock-out:update-status']"
            v-else
          >
            {{ t('erp.ui.finance.payment.list.fanShenPi') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete([scope.row.id])"
            v-hasPermi="['erp:stock-out:delete']"
          >
            {{ t('common.delete') }}
          </el-button>
        </template>
      </el-table-column>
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
  <StockOutForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import { StockOutApi, StockOutVO } from '@/api/erp/stock/out'
import StockOutForm from './StockOutForm.vue'
import { ProductApi } from '@/api/erp/product/product'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import { erpCountTableColumnFormatter, erpPriceTableColumnFormatter } from '@/utils'
import { CustomerApi } from '@/api/erp/sale/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { getUser, getUserPage } from '@/api/system/user'

/** ERP 其它出库单列表 */
defineOptions({ name: 'ErpStockOut' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<StockOutVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined,
  productId: undefined,
  customerId: undefined,
  warehouseId: undefined,
  outTime: [],
  status: undefined,
  remark: undefined,
  creator: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await StockOutApi.getStockOutPage(queryParams)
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
    await StockOutApi.deleteStockOut(ids)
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
        ? t('erp.stock.out.approveConfirm')
        : t('erp.stock.out.unapproveConfirm')
    )
    // 发起审批
    await StockOutApi.updateStockOutStatus(id, status)
    message.success(
      status === 20
        ? t('erp.stock.out.approveSuccess')
        : t('erp.stock.out.unapproveSuccess')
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
    const data = await StockOutApi.exportStockOut(queryParams)
    download.excel(data, t('erp.stock.out.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 选中操作 */
const selectionList = ref<StockOutVO[]>([])
const handleSelectionChange = (rows: StockOutVO[]) => {
  selectionList.value = rows
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
