<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="900px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderReturn.form.order')" prop="orderId">
            <el-select
              v-model="formData.orderId"
              :placeholder="t('crm.orderReturn.form.orderPlaceholder')"
              filterable
              class="!w-full"
              @change="handleOrderChange"
            >
              <el-option
                v-for="order in orderList"
                :key="order.id"
                :label="`${order.no} - ${order.customerName}`"
                :value="order.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderReturn.returnDate')" prop="returnDate">
            <el-date-picker
              v-model="formData.returnDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="t('crm.orderReturn.returnDatePlaceholder')"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderReturn.returnType')" prop="returnType">
            <el-select
              v-model="formData.returnType"
              :placeholder="t('crm.orderReturn.returnTypePlaceholder')"
              class="!w-full"
            >
              <el-option :label="t('crm.orderReturn.typeQuality')" :value="1" />
              <el-option :label="t('crm.orderReturn.typeOrderError')" :value="2" />
              <el-option :label="t('crm.orderReturn.typeCustomer')" :value="3" />
              <el-option :label="t('crm.orderReturn.typeOther')" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderReturn.returnChannel')" prop="returnChannel">
            <el-input
              v-model="formData.returnChannel"
              :placeholder="t('crm.orderReturn.returnChannelPlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderReturn.returnCategory')" prop="returnCategory">
            <el-input
              v-model="formData.returnCategory"
              :placeholder="t('crm.orderReturn.returnCategoryPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderReturn.returnAmount')">
            <el-input-number
              v-model="formData.returnAmount"
              :precision="2"
              :min="0"
              disabled
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.orderReturn.returnReason')" prop="returnReason">
        <el-input
          v-model="formData.returnReason"
          type="textarea"
          :rows="2"
          :placeholder="t('crm.orderReturn.returnReasonPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderReturn.remark')" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="2"
          :placeholder="t('crm.orderReturn.remarkPlaceholder')"
        />
      </el-form-item>

      <!-- 退货产品列表 -->
      <el-divider :content-position="'left'">
        {{ t('crm.orderReturn.productTitle') }}
      </el-divider>
      <el-table :data="formData.products" border class="mb-4">
        <el-table-column
          :label="t('crm.orderReturn.productName')"
          prop="productName"
          min-width="150"
        >
          <template #default="scope">
            <el-select
              v-model="scope.row.productId"
              :placeholder="t('crm.orderReturn.productPlaceholder')"
              filterable
              class="!w-full"
              @change="(val: any) => handleProductChange(scope.$index, val)"
            >
              <el-option
                v-for="product in orderProductList"
                :key="product.id"
                :label="product.productName"
                :value="product.productId"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column
          :label="t('crm.orderReturn.productNo')"
          prop="productNo"
          width="120"
        />
        <el-table-column
          :label="t('crm.orderReturn.specModel')"
          prop="specModel"
          width="120"
        />
        <el-table-column
          :label="t('crm.orderReturn.productReturnCount')"
          prop="returnCount"
          width="120"
        >
          <template #default="scope">
            <el-input-number
              v-model="scope.row.returnCount"
              :min="1"
              :precision="0"
              controls-position="right"
              class="!w-full"
              @change="calculateRowTotal(scope.$index)"
            />
          </template>
        </el-table-column>
        <el-table-column
          :label="t('crm.orderReturn.productReturnPrice')"
          prop="returnPrice"
          width="120"
        >
          <template #default="scope">
            <el-input-number
              v-model="scope.row.returnPrice"
              :min="0"
              :precision="2"
              controls-position="right"
              class="!w-full"
              @change="calculateRowTotal(scope.$index)"
            />
          </template>
        </el-table-column>
        <el-table-column
          :label="t('crm.orderReturn.productReturnTotalPrice')"
          prop="returnTotalPrice"
          width="120"
        >
          <template #default="scope">
            <span class="text-red-500">{{ scope.row.returnTotalPrice?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="t('common.operate')" width="80" align="center">
          <template #default="scope">
            <el-button link type="danger" @click="removeProduct(scope.$index)">
              {{ t('action.delete') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-button type="primary" plain @click="addProduct">
        <Icon icon="ep:plus" class="mr-5px" />
        {{ t('crm.orderReturn.addProduct') }}
      </el-button>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">
        {{ t('common.ok') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import * as OrderReturnApi from '@/api/crm/order/return'
import * as OrderApi from '@/api/crm/order'

defineOptions({ name: 'OrderReturnForm' })

const emit = defineEmits(['success'])
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()

// 订单列表
const orderList = ref<any[]>([])
// 订单产品列表
const orderProductList = ref<any[]>([])

// 表单数据
const formData = reactive<OrderReturnApi.OrderReturnVO & { returnAmount?: number }>({
  id: undefined,
  orderId: undefined as any,
  orderNo: undefined,
  returnChannel: undefined,
  returnCategory: undefined,
  returnDate: undefined,
  returnType: 1,
  returnReason: undefined,
  returnAmount: 0,
  remark: undefined,
  products: []
})

// 表单验证规则
const formRules = {
  orderId: [{ required: true, message: t('crm.orderReturn.rules.orderRequired'), trigger: 'change' }],
  returnType: [
    { required: true, message: t('crm.orderReturn.rules.returnTypeRequired'), trigger: 'change' }
  ]
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value =
    type === 'create' ? t('crm.orderReturn.dialogTitleCreate') : t('crm.orderReturn.dialogTitleUpdate')
  formType.value = type
  resetForm()

  // 加载订单列表
  await loadOrderList()

  if (id) {
    formLoading.value = true
    try {
      const data = await OrderReturnApi.getOrderReturn(id)
      Object.assign(formData, data)
      // 加载订单产品
      if (data.orderId) {
        await loadOrderProducts(data.orderId)
      }
    } finally {
      formLoading.value = false
    }
  }
}

/** 加载订单列表 */
const loadOrderList = async () => {
  try {
    const data = await OrderApi.getOrderPage({ pageNo: 1, pageSize: 100 })
    orderList.value = data.list
  } catch {}
}

/** 订单变更 */
const handleOrderChange = async (orderId: number) => {
  const order = orderList.value.find((o) => o.id === orderId)
  if (order) {
    formData.orderNo = order.no
    await loadOrderProducts(orderId)
  }
}

/** 加载订单产品 */
const loadOrderProducts = async (orderId: number) => {
  try {
    const data = await OrderApi.getOrder(orderId)
    orderProductList.value = data.products || []
  } catch {}
}

/** 产品变更 */
const handleProductChange = (index: number, productId: number) => {
  const product = orderProductList.value.find((p) => p.productId === productId)
  if (product) {
    formData.products![index] = {
      ...formData.products![index],
      productId: product.productId,
      productName: product.productName,
      productNo: product.productNo,
      specModel: product.specModel,
      returnPrice: product.orderPrice || product.productPrice,
      orderProductId: product.id
    }
    calculateRowTotal(index)
  }
}

/** 计算行总价 */
const calculateRowTotal = (index: number) => {
  const row = formData.products![index]
  const price = row.returnPrice || 0
  const count = row.returnCount || 0
  row.returnTotalPrice = price * count
  calculateTotalAmount()
}

/** 计算退货总金额 */
const calculateTotalAmount = () => {
  formData.returnAmount = formData.products?.reduce((sum, item) => {
    return sum + (item.returnTotalPrice || 0)
  }, 0) || 0
}

/** 添加产品 */
const addProduct = () => {
  formData.products = formData.products || []
  formData.products.push({
    productId: undefined as any,
    productName: undefined,
    productNo: undefined,
    specModel: undefined,
    returnCount: 1,
    returnPrice: 0,
    returnTotalPrice: 0
  })
}

/** 删除产品 */
const removeProduct = (index: number) => {
  formData.products?.splice(index, 1)
  calculateTotalAmount()
}

/** 提交表单 */
const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    const data = { ...formData }
    if (formType.value === 'create') {
      await OrderReturnApi.createOrderReturn(data)
      ElMessage.success(t('common.addSuccess'))
    } else {
      await OrderReturnApi.updateOrderReturn(data)
      ElMessage.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.id = undefined
  formData.orderId = undefined as any
  formData.orderNo = undefined
  formData.returnChannel = undefined
  formData.returnCategory = undefined
  formData.returnDate = undefined
  formData.returnType = 1
  formData.returnReason = undefined
  formData.returnAmount = 0
  formData.remark = undefined
  formData.products = []
  orderProductList.value = []
  formRef.value?.resetFields()
}

defineExpose({ open })
</script>
