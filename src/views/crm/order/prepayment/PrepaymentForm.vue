<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderPrepayment.customerName')" prop="customerId">
            <el-select
              v-model="formData.customerId"
              :placeholder="t('crm.orderPrepayment.customerNamePlaceholder')"
              filterable
              class="!w-full"
            >
              <el-option
                v-for="customer in customerList"
                :key="customer.id"
                :label="customer.name"
                :value="customer.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderPrepayment.paymentType')" prop="paymentType">
            <el-select
              v-model="formData.paymentType"
              :placeholder="t('crm.orderPrepayment.paymentTypePlaceholder')"
              class="!w-full"
            >
              <el-option :label="t('crm.orderPrepayment.typeAdvance')" :value="1" />
              <el-option :label="t('crm.orderPrepayment.typeLens')" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderPrepayment.paymentAmount')" prop="paymentAmount">
            <el-input-number
              v-model="formData.paymentAmount"
              :precision="2"
              :min="0"
              class="!w-full"
              :placeholder="t('crm.orderPrepayment.paymentAmountPlaceholder')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderPrepayment.advanceAmount')" prop="advanceAmount">
            <el-input-number
              v-model="formData.advanceAmount"
              :precision="2"
              :min="0"
              class="!w-full"
              :placeholder="t('crm.orderPrepayment.advanceAmountPlaceholder')"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderPrepayment.paymentMethod')" prop="paymentMethod">
            <el-select
              v-model="formData.paymentMethod"
              :placeholder="t('crm.orderPrepayment.paymentMethodPlaceholder')"
              class="!w-full"
            >
              <el-option :label="t('crm.orderPrepayment.methodBank')" :value="1" />
              <el-option :label="t('crm.orderPrepayment.methodAlipay')" :value="2" />
              <el-option :label="t('crm.orderPrepayment.methodWechat')" :value="3" />
              <el-option :label="t('crm.orderPrepayment.methodCash')" :value="4" />
              <el-option :label="t('crm.orderPrepayment.methodOther')" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.orderPrepayment.paymentDate')" prop="paymentDate">
            <el-date-picker
              v-model="formData.paymentDate"
              type="date"
              value-format="YYYY-MM-DD"
              :placeholder="t('crm.orderPrepayment.paymentDatePlaceholder')"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.orderPrepayment.paymentImages')" prop="paymentImages">
        <el-input
          v-model="formData.paymentImages"
          :placeholder="t('crm.orderPrepayment.paymentImagesPlaceholder')"
        />
      </el-form-item>
      <el-form-item :label="t('crm.orderPrepayment.remark')" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          :placeholder="t('crm.orderPrepayment.remarkPlaceholder')"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">
        {{ t('common.confirm') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import * as PrepaymentApi from '@/api/crm/order/prepayment'
import * as CustomerApi from '@/api/crm/customer'

defineOptions({ name: 'PrepaymentForm' })

const { t } = useI18n()

const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formRef = ref()

// 客户列表
const customerList = ref<any[]>([])

// 表单数据
const formData = reactive<PrepaymentApi.OrderPrepaymentVO>({
  id: undefined,
  customerId: undefined as any,
  paymentType: 1,
  paymentAmount: 0,
  advanceAmount: 0,
  paymentMethod: 1,
  paymentDate: undefined,
  paymentImages: undefined,
  remark: undefined
})

// 表单验证规则
const formRules = {
  customerId: [
    { required: true, message: t('crm.orderPrepayment.customerNamePlaceholder'), trigger: 'change' }
  ],
  paymentType: [
    { required: true, message: t('crm.orderPrepayment.paymentTypePlaceholder'), trigger: 'change' }
  ],
  paymentAmount: [
    { required: true, message: t('crm.orderPrepayment.paymentAmountPlaceholder'), trigger: 'blur' }
  ]
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value =
    type === 'create'
      ? t('crm.orderPrepayment.createTitle')
      : t('crm.orderPrepayment.updateTitle')
  formType.value = type
  resetForm()

  // 加载客户列表
  await loadCustomerList()

  if (id) {
    formLoading.value = true
    try {
      const data = await PrepaymentApi.getOrderPrepayment(id)
      Object.assign(formData, data)
    } finally {
      formLoading.value = false
    }
  }
}

/** 加载客户列表 */
const loadCustomerList = async () => {
  try {
    const data = await CustomerApi.getCustomerPage({ pageNo: 1, pageSize: 100 })
    customerList.value = data.list
  } catch {}
}

/** 提交表单 */
const submitForm = async () => {
  await formRef.value?.validate()
  formLoading.value = true
  try {
    const data = { ...formData }
    if (formType.value === 'create') {
      await PrepaymentApi.createOrderPrepayment(data)
      ElMessage.success(t('crm.orderPrepayment.createSuccess'))
    } else {
      await PrepaymentApi.updateOrderPrepayment(data)
      ElMessage.success(t('crm.orderPrepayment.updateSuccess'))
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
  formData.customerId = undefined as any
  formData.paymentType = 1
  formData.paymentAmount = 0
  formData.advanceAmount = 0
  formData.paymentMethod = 1
  formData.paymentDate = undefined
  formData.paymentImages = undefined
  formData.remark = undefined
  formRef.value?.resetFields()
}

defineExpose({ open })
</script>
