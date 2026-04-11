<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" prop="dealerId">
        <GenericRemoteIdSelect
          v-model="formData.dealerId"
          :placeholder="t('crm.ui.compliance.dealerQualification.dealerQualification.qingXuanZeJingXiaoShang')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.business.detail.list.chanPin')" prop="productId">
        <GenericRemoteIdSelect
          v-model="formData.productId"
          :placeholder="t('crm.ui.business.components.businessProduct.qingXuanZeChanPin')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="ProductApi.getProductPage"
          :load-one="ProductApi.getProduct"
          :label-formatter="(p) => (p.barCode ? `${p.name}（${p.barCode}）` : p.name)"
        />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.gongHuoJia')" prop="dealerPrice">
            <el-input-number v-model="formData.dealerPrice" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.fanLiBiLi')" prop="rebatePercent">
            <el-input-number v-model="formData.rebatePercent" :min="0" :max="100" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" prop="effectiveDate">
            <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shiXiaoRiQi')" prop="expiryDate">
            <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DealerPricePolicyApi, DealerPricePolicyVO } from '@/api/crm/dealerPricePolicy'
import { DealerApi } from '@/api/crm/dealer'
import { ProductApi } from '@/api/erp/product/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'PricePolicyForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, dealerId: undefined, productId: undefined,
  dealerPrice: undefined, rebatePercent: undefined, effectiveDate: undefined, expiryDate: undefined
})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商不能为空', trigger: 'change' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  dealerPrice: [{ required: true, message: '供货价不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerPricePolicyApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerPricePolicyVO
    if (formType.value === 'create') {
      await DealerPricePolicyApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerPricePolicyApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, dealerId: undefined, productId: undefined,
    dealerPrice: undefined, rebatePercent: undefined, effectiveDate: undefined, expiryDate: undefined
  }
  formRef.value?.resetFields()
}
</script>
