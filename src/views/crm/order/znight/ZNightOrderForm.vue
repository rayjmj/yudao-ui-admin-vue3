<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1400">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="120px"
    >
      <el-alert
        :title="t('crm.order.znight.formAlertTitle')"
        type="success"
        :description="t('crm.order.znight.formAlertDesc')"
        show-icon
        :closable="false"
        class="mb-15px"
      />
      <el-row>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.no')" prop="no">
            <el-input
              disabled
              v-model="formData.no"
              :placeholder="t('crm.order.form.noPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.type')" prop="type">
            <el-tag type="success" size="large">
              {{ t('crm.order.typeZNight') }}
            </el-tag>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.ownerUserName')" prop="ownerUserId">
            <el-select
              v-model="formData.ownerUserId"
              :disabled="formType !== 'create'"
              class="w-1/1"
            >
              <el-option
                v-for="item in userOptions"
                :key="item.id"
                :label="item.nickname"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.customerName')" prop="customerId">
            <el-select
              v-model="formData.customerId"
              :placeholder="t('crm.order.customerNamePlaceholder')"
              class="w-1/1"
              filterable
              @change="handleCustomerChange"
            >
              <el-option
                v-for="item in customerList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.contactName')" prop="contactId">
            <el-select
              v-model="formData.contactId"
              :disabled="!formData.customerId"
              :placeholder="t('crm.order.form.contactPlaceholder')"
              class="w-1/1"
            >
              <el-option
                v-for="item in getContactOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.orderDate')" prop="orderDate">
            <el-date-picker
              v-model="formData.orderDate"
              :placeholder="t('crm.order.form.orderDatePlaceholder')"
              type="date"
              value-format="x"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.deliveryDate')" prop="deliveryDate">
            <el-date-picker
              v-model="formData.deliveryDate"
              :placeholder="t('crm.order.form.deliveryDatePlaceholder')"
              type="date"
              value-format="x"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item :label="t('crm.order.form.deliveryAddress')" prop="deliveryAddress">
            <el-input
              v-model="formData.deliveryAddress"
              :placeholder="t('crm.order.form.deliveryAddressPlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item :label="t('crm.order.remark')" prop="remark">
            <el-input
              v-model="formData.remark"
              :placeholder="t('crm.order.form.remarkPlaceholder')"
              type="textarea"
              :rows="2"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 产品列表 - Z Night特殊参数 -->
      <ContentWrap>
        <el-tabs v-model="subTabsName" class="-mt-15px -mb-10px">
          <el-tab-pane :label="t('crm.order.znight.productTab')" name="product">
            <ZNightProductForm
              ref="productFormRef"
              :products="formData.products"
              :disabled="disabled"
            />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <el-row>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.form.totalProductPrice')" prop="totalProductPrice">
            <el-input
              disabled
              v-model="formData.totalProductPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.form.discountPercent')" prop="discountPercent">
            <el-input-number
              v-model="formData.discountPercent"
              :placeholder="t('crm.order.form.discountPercentPlaceholder')"
              controls-position="right"
              :min="0"
              :max="100"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item :label="t('crm.order.totalPrice')" prop="totalPrice">
            <el-input
              disabled
              v-model="formData.totalPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">
        {{ t('common.save') }}
      </el-button>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import * as CustomerApi from '@/api/crm/customer'
import * as OrderApi from '@/api/crm/order'
import * as UserApi from '@/api/system/user'
import * as ContactApi from '@/api/crm/contact'
import { erpPriceMultiply, erpPriceInputFormatter } from '@/utils'
import { useUserStore } from '@/store/modules/user'
import ZNightProductForm from './ZNightProductForm.vue'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined,
  no: undefined,
  type: 3, // Z Night订单
  customerId: undefined,
  contactId: undefined,
  ownerUserId: undefined,
  orderDate: undefined,
  deliveryDate: undefined,
  deliveryAddress: undefined,
  discountPercent: 100,
  totalProductPrice: 0,
  totalPrice: 0,
  remark: undefined,
  products: []
})
const formRules = reactive({
  customerId: [
    { required: true, message: t('crm.order.form.rules.customerRequired'), trigger: 'blur' }
  ],
  orderDate: [
    { required: true, message: t('crm.order.form.rules.orderDateRequired'), trigger: 'blur' }
  ],
  ownerUserId: [
    { required: true, message: t('crm.order.form.rules.ownerRequired'), trigger: 'blur' }
  ]
})
const formRef = ref()
const userOptions = ref<UserApi.UserVO[]>([])
const customerList = ref([])
const contactList = ref<ContactApi.ContactVO[]>([])

const subTabsName = ref('product')
const productFormRef = ref()
const disabled = ref(false)

/** 计算价格 */
watch(
  () => formData.value,
  (val) => {
    if (!val) return
    const totalProductPrice = val.products.reduce((prev, curr) => prev + (curr.totalPrice || 0), 0)
    const discountPercent = val.discountPercent != null ? val.discountPercent : 100
    const totalPrice = erpPriceMultiply(totalProductPrice, discountPercent / 100.0)
    formData.value.totalProductPrice = totalProductPrice
    formData.value.totalPrice = totalPrice
  },
  { deep: true }
)

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value =
    type === 'create' ? t('crm.order.znight.dialogTitleCreate') : t('crm.order.znight.dialogTitleUpdate')
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await OrderApi.getOrder(id)
    } finally {
      formLoading.value = false
    }
  }
  customerList.value = await CustomerApi.getCustomerSimpleList()
  userOptions.value = await UserApi.getSimpleUserList()
  if (formType.value === 'create') {
    formData.value.ownerUserId = useUserStore().getUser.id
  }
  contactList.value = await ContactApi.getSimpleContactList()
}
defineExpose({ open })

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  if (productFormRef.value) {
    productFormRef.value.validate()
  }
  formLoading.value = true
  try {
    const data = unref(formData.value) as unknown as OrderApi.OrderVO
    data.type = 3 // 确保是Z Night订单
    if (formType.value === 'create') {
      await OrderApi.createOrder(data)
      message.success(t('common.createSuccess'))
    } else {
      await OrderApi.updateOrder(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    no: undefined,
    type: 3,
    customerId: undefined,
    contactId: undefined,
    ownerUserId: undefined,
    orderDate: undefined,
    deliveryDate: undefined,
    deliveryAddress: undefined,
    discountPercent: 100,
    totalProductPrice: 0,
    totalPrice: 0,
    remark: undefined,
    products: []
  }
  formRef.value?.resetFields()
}

/** 处理切换客户 */
const handleCustomerChange = () => {
  formData.value.contactId = undefined
  formData.value.products = []
}

/** 动态获取客户联系人 */
const getContactOptions = computed(() =>
  contactList.value.filter((item) => item.customerId == formData.value.customerId)
)
</script>
