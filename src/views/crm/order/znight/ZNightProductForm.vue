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
      <el-table-column label="序号" type="index" align="center" width="50" fixed="left" />
      <el-table-column label="产品名称" min-width="180" fixed="left">
        <template #default="{ row, $index }">
          <el-form-item :prop="`${$index}.productId`" :rules="formRules.productId" class="mb-0px!">
            <el-select
              v-model="row.productId"
              clearable
              filterable
              @change="onChangeProduct($event, row)"
              placeholder="请选择产品"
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
      <el-table-column label="左/右眼" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-select v-model="row.eyeSide" placeholder="选择">
              <el-option label="左眼(OS)" value="L" />
              <el-option label="右眼(OD)" value="R" />
            </el-select>
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="基弧BC(mm)" min-width="110">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.bc" placeholder="如8.0-9.0" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="屈光度(D)" min-width="110">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.power" placeholder="如-4.00" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="直径DIA(mm)" min-width="110">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.dia" placeholder="如10.6" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="散光CYL(D)" min-width="110">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.cyl" placeholder="如-1.50" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="轴向AXIS(°)" min-width="110">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.axis" placeholder="如180" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="AC值" min-width="100">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.specModel" placeholder="AC值" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="生产厂家" min-width="150">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.manufacturer" placeholder="厂家" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="批号" min-width="120">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input v-model="row.batchNo" placeholder="批号" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="单价（元）" min-width="120" fixed="right">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.productPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column label="订单价（元）" min-width="130" fixed="right">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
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
      <el-table-column label="数量" prop="count" min-width="100" fixed="right">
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
      <el-table-column label="小计" prop="totalPrice" min-width="120" fixed="right">
        <template #default="{ row }">
          <el-form-item class="mb-0px!">
            <el-input disabled v-model="row.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </template>
      </el-table-column>
      <el-table-column align="center" fixed="right" label="操作" width="60">
        <template #default="{ $index }">
          <el-button @click="handleDelete($index)" link type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-form>
  <el-row justify="center" class="mt-3" v-if="!disabled">
    <el-button @click="handleAdd" round type="success">+ 添加Z Night镜片</el-button>
  </el-row>
</template>

<script setup lang="ts">
import * as ProductApi from '@/api/crm/product'
import { erpPriceInputFormatter, erpPriceMultiply } from '@/utils'

const props = defineProps<{
  products: undefined
  disabled: false
}>()
const formLoading = ref(false)
const formData = ref([])
const formRules = reactive({
  productId: [{ required: true, message: '产品不能为空', trigger: 'blur' }],
  count: [{ required: true, message: '数量不能为空', trigger: 'blur' }]
})
const formRef = ref()
const productList = ref<ProductApi.ProductVO[]>([])

watch(
  () => props.products,
  async (val) => {
    formData.value = val
  },
  { immediate: true }
)

watch(
  () => formData.value,
  (val) => {
    if (!val || val.length === 0) return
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
    specModel: undefined, // AC值
    bc: undefined,
    power: undefined,
    dia: undefined,
    axis: undefined,
    cyl: undefined,
    eyeSide: undefined,
    useType: '长期', // Z Night默认长期使用
    manufacturer: undefined,
    batchNo: undefined,
    remark: undefined
  }
  formData.value.push(row)
}

const handleDelete = (index: number) => {
  formData.value.splice(index, 1)
}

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

const validate = () => {
  return formRef.value?.validate()
}
defineExpose({ validate })

onMounted(async () => {
  productList.value = await ProductApi.getProductSimpleList()
})
</script>
