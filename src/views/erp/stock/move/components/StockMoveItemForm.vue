<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="formRules"
    v-loading="formLoading"
    label-width="0px"
    :inline-message="true"
    :disabled="disabled"
  >
    <el-table :data="formData" show-summary :summary-method="getSummaries" class="-mt-10px" table-layout="auto">
      <el-table-column :label="t('crm.ui.business.components.businessProduct.xuHao')" type="index" align="center" min-width="60" />
      <el-table-column :label="t('erp.ui.stock.move.components.stockMoveItem.tiaoChuCangKu')" min-width="125">
        <template #default="{ row, $index }">
          <el-form-item
            :prop="`${$index}.fromWarehouseId`"
            :rules="formRules.fromWarehouseId"
            class="mb-0px!"
          >
            <GenericRemoteIdSelect
              v-model="row.fromWarehouseId"
              :placeholder="t('erp.ui.stock.move.components.stockMoveItem.qingXuanZeTiaoChuCangKu')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="WarehouseApi.getWarehousePage"
              :load-one="WarehouseApi.getWarehouse"
              :label-formatter="(w) => w.name"
              @update:model-value="(v) => onChangeWarehouse(v, row)"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.stock.move.components.stockMoveItem.tiaoRuCangKu')" min-width="125">
        <template #default="{ row, $index }">
          <el-form-item
            :prop="`${$index}.toWarehouseId`"
            :rules="formRules.toWarehouseId"
            class="mb-0px!"
          >
            <GenericRemoteIdSelect
              v-model="row.toWarehouseId"
              :placeholder="t('erp.ui.stock.move.components.stockMoveItem.qingXuanZeTiaoRuCangKu')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="WarehouseApi.getWarehousePage"
              :load-one="WarehouseApi.getWarehouse"
              :label-formatter="(w) => w.name"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.business.components.businessProduct.chanPinMingCheng')" min-width="180">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.productId`" :rules="formRules.productId" class="mb-0px!">
            <GenericRemoteIdSelect
              v-model="row.productId"
              :placeholder="t('crm.ui.business.components.businessProduct.qingXuanZeChanPin')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="ProductApi.getProductPage"
              :load-one="ProductApi.getProduct"
              :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
              @update:model-value="(v) => onChangeProduct(v, row)"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.purchase.order.components.purchaseOrderItem.kuCun')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.stockCount" :formatter="erpCountInputFormatter" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.business.components.businessProduct.tiaoMa')" min-width="150">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.productBarCode" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.business.components.businessProduct.danWei')" min-width="80">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.productUnitName" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.business.components.businessProduct.shuLiang')" prop="count" fixed="right" min-width="140">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.count`" :rules="formRules.count" class="mb-0px!">
            <el-input-number
              v-model="row.count"
              controls-position="right"
              :min="0.001"
              :precision="3"
              class="!w-100%"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.purchase.order.components.purchaseOrderItem.chanPinDanJia')" fixed="right" min-width="120">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.productPrice`" class="mb-0px!">
            <el-input-number
              v-model="row.productPrice"
              controls-position="right"
              :min="0.01"
              :precision="2"
              class="!w-100%"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('erp.ui.stock.check.components.stockCheckItem.heJiJinE')" prop="totalPrice" fixed="right" min-width="100">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.totalPrice`" class="mb-0px!">
            <el-input disabled v-model="row.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" min-width="150">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.remark`" class="mb-0px!">
            <el-input v-model="row.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column align="center" fixed="right" :label="t('common.operate')" min-width="60">
        <template #default="{ $index }">
          <el-button @click="handleDelete($index)" link>—</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-form>
  <el-row justify="center" class="mt-3" v-if="!disabled">
    <el-button @click="handleAdd" round>{{ t('erp.ui.stock.move.components.stockMoveItem.tianJiaDiaoDuChanPin') }}</el-button>
  </el-row>
</template>
<script setup lang="ts">
import { ProductApi } from '@/api/erp/product/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { WarehouseApi } from '@/api/erp/stock/warehouse'
import { StockApi } from '@/api/erp/stock/stock'
import {
  erpCountInputFormatter,
  erpPriceInputFormatter,
  erpPriceMultiply,
  getSumValue
} from '@/utils'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  items: undefined
  disabled: false
}>()
const formLoading = ref(false) // 表单的加载中
const formData = ref([])
const formRules = reactive({
  inId: [{ required: true, message: '调度编号不能为空', trigger: 'blur' }],
  fromWarehouseId: [{ required: true, message: '调出仓库不能为空', trigger: 'blur' }],
  toWarehouseId: [{ required: true, message: '调入仓库不能为空', trigger: 'blur' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'blur' }],
  count: [{ required: true, message: '产品数量不能为空', trigger: 'blur' }]
})
const formRef = ref([]) // 表单 Ref
const defaultWarehouseId = ref<number>() // 默认仓库 id（首屏分页内 defaultStatus）

/** 初始化设置调度项 */
watch(
  () => props.items,
  async (val) => {
    formData.value = val
  },
  { immediate: true }
)

/** 监听合同产品变化，计算合同产品总价 */
watch(
  () => formData.value,
  (val) => {
    if (!val || val.length === 0) {
      return
    }
    // 循环处理
    val.forEach((item) => {
      item.totalPrice = erpPriceMultiply(item.productPrice, item.count)
    })
  },
  { deep: true }
)

/** 合计 */
const getSummaries = (param: SummaryMethodProps) => {
  const { columns, data } = param
  const sums: string[] = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (['count', 'totalPrice'].includes(column.property)) {
      const sum = getSumValue(data.map((item) => Number(item[column.property])))
      sums[index] =
        column.property === 'count' ? erpCountInputFormatter(sum) : erpPriceInputFormatter(sum)
    } else {
      sums[index] = ''
    }
  })

  return sums
}

/** 新增按钮操作 */
const handleAdd = () => {
  const row = {
    id: undefined,
    fromWarehouseId: defaultWarehouseId.value,
    toWarehouseId: undefined,
    productId: undefined,
    productUnitName: undefined, // 产品单位
    productBarCode: undefined, // 产品条码
    productPrice: undefined,
    stockCount: undefined,
    count: 1,
    totalPrice: undefined,
    remark: undefined
  }
  formData.value.push(row)
}

/** 删除按钮操作 */
const handleDelete = (index) => {
  formData.value.splice(index, 1)
}

/** 处理仓库变更 */
const onChangeWarehouse = (warehouseId, row) => {
  // 加载库存
  setStockCount(row)
}

/** 处理产品变更 */
const onChangeProduct = async (productId, row) => {
  if (!productId) {
    row.productUnitName = undefined
    row.productBarCode = undefined
    row.productPrice = undefined
    row.stockCount = undefined
    return
  }
  try {
    const product = await ProductApi.getProduct(productId)
    row.productUnitName = product.unitName
    row.productBarCode = product.barCode
    row.productPrice = product.minPrice
    await setStockCount(row)
  } catch {
    // ignore
  }
}

/** 加载库存 */
const setStockCount = async (row) => {
  if (!row.productId || !row.fromWarehouseId) {
    return
  }
  const stock = await StockApi.getStock2(row.productId, row.fromWarehouseId)
  row.stockCount = stock ? stock.count : 0
}

/** 表单校验 */
const validate = () => {
  return formRef.value.validate()
}
defineExpose({ validate })

/** 初始化 */
onMounted(async () => {
  try {
    const { list } = await WarehouseApi.getWarehousePage({ pageNo: 1, pageSize: 100 })
    defaultWarehouseId.value = list.find((item) => item.defaultStatus)?.id
  } catch {
    /* 后端每页条数上限（如 100） */
  }
  if (formData.value.length === 0) {
    handleAdd()
  }
})
</script>
