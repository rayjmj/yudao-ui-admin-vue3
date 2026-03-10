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
    <el-table :data="formData" class="-mt-10px" :max-height="400">
      <el-table-column :label="t('crm.order.product.index')" type="index" align="center" width="50" fixed="left" />
      <el-table-column :label="t('crm.order.product.name')" min-width="180" fixed="left">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.productId`" :rules="formRules.productId" class="mb-0px!">
            <el-select
              v-model="row.productId"
              clearable
              filterable
              @change="onChangeProduct($event, row)"
              :placeholder="t('crm.order.product.productPlaceholder')"
            >
              <el-option
                v-for="item in productList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.no')" min-width="120">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.productNo" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.specModel')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.specModel" :placeholder="t('crm.order.product.specPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.eyeSide')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-select v-model="row.eyeSide" :placeholder="t('crm.order.product.selectPlaceholder')" clearable>
              <el-option :label="t('crm.order.product.leftEye')" value="L" />
              <el-option :label="t('crm.order.product.rightEye')" value="R" />
            </el-select>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.bc')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.bc" :placeholder="t('crm.order.product.bcPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.power')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.power" :placeholder="t('crm.order.product.powerPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.dia')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.dia" :placeholder="t('crm.order.product.diaPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.cyl')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.cyl" :placeholder="t('crm.order.product.cylPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.axis')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.axis" :placeholder="t('crm.order.product.axisPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.useType')" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-select v-model="row.useType" :placeholder="t('crm.order.product.selectPlaceholder')" clearable>
              <el-option :label="t('crm.order.product.useTypeDaily')" value="日抛" />
              <el-option :label="t('crm.order.product.useTypeMonthly')" value="月抛" />
              <el-option :label="t('crm.order.product.useTypeQuarterly')" value="季抛" />
              <el-option :label="t('crm.order.product.useTypeYearly')" value="年抛" />
              <el-option :label="t('crm.order.product.useTypeLongTerm')" value="长期" />
            </el-select>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.manufacturer')" min-width="150">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.manufacturer" :placeholder="t('crm.order.product.manufacturerPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.batchNo')" min-width="120">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.batchNo" :placeholder="t('crm.order.product.batchNoPlaceholder')" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.productPrice')" min-width="120" fixed="right">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.productPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.orderPrice')" min-width="130" fixed="right">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.orderPrice`" class="mb-0px!">
            <el-input-number
              v-model="row.orderPrice"
              controls-position="right"
              :min="0"
              :precision="2"
              class="!w-100%"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.count')" prop="count" min-width="100" fixed="right">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.count`" :rules="formRules.count" class="mb-0px!">
            <el-input-number
              v-model="row.count"
              controls-position="right"
              :min="1"
              :precision="0"
              class="!w-100%"
            />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.order.product.totalPrice')" prop="totalPrice" min-width="120" fixed="right">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column align="center" fixed="right" :label="t('common.operate')" width="60">
        <template #default="{ $index }">
          <el-button @click="handleDelete($index)" link type="danger">
            {{ t('action.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-form>
  <el-row justify="center" class="mt-3" v-if="!disabled">
    <el-button @click="handleAdd" round type="primary">
      {{ t('crm.order.product.add') }}
    </el-button>
  </el-row>
</template>
<script setup lang="ts">
import * as ProductApi from '@/api/crm/product'
import { erpPriceInputFormatter, erpPriceMultiply } from '@/utils'

const { t } = useI18n()

const props = defineProps<{
  products: undefined
  disabled: false
}>()
const formLoading = ref(false)
const formData = ref([])
const formRules = reactive({
  productId: [
    { required: true, message: t('crm.order.product.rules.productRequired'), trigger: 'blur' }
  ],
  count: [
    { required: true, message: t('crm.order.product.rules.countRequired'), trigger: 'blur' }
  ]
})
const formRef = ref()
const productList = ref<ProductApi.ProductVO[]>([])

/** 初始化设置产品项 */
watch(
  () => props.products,
  async (val) => {
    formData.value = val
  },
  { immediate: true }
)

/** 监听产品变化，计算产品总价 */
watch(
  () => formData.value,
  (val) => {
    if (!val || val.length === 0) {
      return
    }
    val.forEach((item) => {
      const price = item.orderPrice != null ? item.orderPrice : item.productPrice
      if (price != null && item.count != null) {
        item.totalPrice = erpPriceMultiply(price, item.count)
      } else {
        item.totalPrice = undefined
      }
    })
  },
  { deep: true }
)

/** 新增按钮操作 */
const handleAdd = () => {
  const row = {
    id: undefined,
    productId: undefined,
    productName: undefined,
    productNo: undefined,
    productUnit: undefined,
    productPrice: undefined,
    orderPrice: undefined,
    count: 1,
    totalPrice: undefined,
    specModel: undefined,
    bc: undefined,
    power: undefined,
    dia: undefined,
    axis: undefined,
    cyl: undefined,
    eyeSide: undefined,
    useType: undefined,
    manufacturer: undefined,
    batchNo: undefined,
    remark: undefined
  }
  formData.value.push(row)
}

/** 删除按钮操作 */
const handleDelete = (index: number) => {
  formData.value.splice(index, 1)
}

/** 处理产品变更 */
const onChangeProduct = (productId, row) => {
  const product = productList.value.find((item) => item.id === productId)
  if (product) {
    row.productName = product.name
    row.productNo = product.no
    row.productUnit = product.unit
    row.productPrice = product.price
    row.orderPrice = product.price
  }
}

/** 表单校验 */
const validate = () => {
  return formRef.value?.validate()
}
defineExpose({ validate })

/** 初始化 */
onMounted(async () => {
  productList.value = await ProductApi.getProductSimpleList()
})
</script>
