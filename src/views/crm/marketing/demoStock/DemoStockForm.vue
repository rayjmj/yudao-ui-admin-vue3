<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
        <GenericRemoteIdSelect
          v-model="formData.productId"
          :placeholder="t('crm.ui.marketing.demoStock.demoStock.shuRuChanPinMingChengSouSuo')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="getProductPage"
          :load-one="getProduct"
          :label-formatter="(p) => `${p.name}（${p.no}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.marketing.demo.list.guiGeCanShu')" prop="specParams">
        <el-input type="textarea" v-model="formData.specParams" placeholder="JSON格式，如 {&quot;BC&quot;:8.6,&quot;DIA&quot;:14.2,&quot;Power&quot;:-3.00}" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.business.components.businessProduct.shuLiang')" prop="quantity">
        <el-input-number v-model="formData.quantity" :min="0" class="!w-1/1" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.marketing.demoStock.demoStock.weiZhiLeiXing')" prop="locationType">
        <el-radio-group v-model="formData.locationType">
          <el-radio :value="1">公司</el-radio>
          <el-radio :value="2">已铺到医院</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yiYuan')" prop="customerId" v-if="formData.locationType === 2">
        <GenericRemoteIdSelect
          v-model="formData.customerId"
          :placeholder="t('crm.ui.marketing.demoStock.demoStock.shuRuKeHuMingChengSouSuo')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="getCustomerPage"
          :load-one="getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DemoStockApi, DemoStockVO } from '@/api/crm/marketing/demo'
import { getProductPage, getProduct } from '@/api/crm/product'
import { getCustomerPage, getCustomer } from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'DemoStockForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, specParams: undefined,
  quantity: 0, locationType: 1, customerId: undefined
})
const formRules = reactive({
  productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
  quantity: [{ required: true, message: '数量不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DemoStockApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DemoStockVO
    if (formType.value === 'create') {
      await DemoStockApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DemoStockApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, productId: undefined, specParams: undefined, quantity: 0, locationType: 1, customerId: undefined }
  formRef.value?.resetFields()
}
</script>
