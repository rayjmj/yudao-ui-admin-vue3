<!-- ERP 产品库存明细列表 -->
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
      <el-form-item :label="t('erp.ui.finance.tax.taxTemplate.leiXing')" prop="bizType">
        <el-select
          v-model="queryParams.bizType"
          :placeholder="t('erp.ui.finance.tax.taxTemplate.qingXuanZeLeiXing')"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_STOCK_RECORD_BIZ_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.stock.record.list.yeWuDanHao')" prop="bizNo">
        <el-input
          v-model="queryParams.bizNo"
          :placeholder="t('erp.ui.stock.record.list.qingShuRuYeWuDanHao')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('common.createTime')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-:placeholder="t('crm.ui.statistics.customer.list.kaiShiRiQi')"
          end-:placeholder="t('crm.ui.statistics.customer.list.jieShuRiQi')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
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
          v-hasPermi="['erp:stock-record:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:stock-record:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> {{ t('common.export') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.business.components.businessProduct.chanPinMingCheng')" align="center" prop="productName" />
      <el-table-column :label="t('erp.ui.stock.record.list.chanPinFenLei')" align="center" prop="categoryName" />
      <el-table-column :label="t('crm.ui.business.detail.businessProductList.chanPinDanWei')" align="center" prop="unitName" />
      <el-table-column :label="t('erp.ui.stock.record.list.cangKuBianHao')" align="center" prop="warehouseName" />
      <el-table-column :label="t('erp.ui.finance.tax.taxTemplate.leiXing')" align="center" prop="bizType" min-width="100">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_STOCK_RECORD_BIZ_TYPE" :value="scope.row.bizType" />
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.stock.record.list.chuRuKuDanHao')" align="center" prop="bizNo" min-width="200" />
      <el-table-column
        :label="t('erp.ui.stock.record.list.chuRuKuRiQi')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px" />
      <el-table-column
        :label="t('erp.ui.stock.record.list.chuRuKuShuLiang')"
        align="center"
        prop="count"
        :formatter="erpCountTableColumnFormatter" />
      <el-table-column
        :label="t('erp.ui.stock.record.list.kuCunLiang')"
        align="center"
        prop="totalCount"
        :formatter="erpCountTableColumnFormatter" />
      <el-table-column :label="t('erp.ui.stock.record.list.caoZuoRen')" align="center" prop="creatorName" />
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { StockRecordApi, StockRecordVO } from '@/api/erp/stock/record'
import { ProductApi } from '@/api/erp/product/product'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import { erpCountTableColumnFormatter } from '@/utils'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

/** ERP 产品库存明细列表 */
defineOptions({ name: 'ErpStockRecord' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<StockRecordVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  productId: undefined,
  warehouseId: undefined,
  bizType: undefined,
  bizNo: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await StockRecordApi.getStockRecordPage(queryParams)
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
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await StockRecordApi.deleteStockRecord(id)
    message.success(t('common.delSuccess'))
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
    const data = await StockRecordApi.exportStockRecord(queryParams)
    download.excel(data, t('erp.stock.record.exportFileName'))
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onActivated(() => {
  getList()
})

onMounted(async () => {
  await getList()
})
</script>
