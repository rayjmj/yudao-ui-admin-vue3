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
      <el-form-item :label="t('crm.ui.dealer.projectFiling.projectFiling.muBiaoYiYuan')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="formData.customerId"
          :placeholder="t('crm.ui.dealer.projectFiling.projectFiling.qingXuanZeMuBiaoYiYuan')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="getCustomerPage"
          :load-one="getCustomer"
          :label-formatter="(c) => c.name"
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
      <el-form-item :label="t('crm.ui.dealer.projectFiling.projectFiling.baoBeiBianHao')" prop="filingNo">
        <el-input v-model="formData.filingNo" :placeholder="t('crm.ui.dealer.projectFiling.projectFiling.qingShuRuBaoBeiBianHao')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.dealer.projectFiling.projectFiling.baoHuQiJieZhi')" prop="protectEndDate">
        <el-date-picker v-model="formData.protectEndDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DealerProjectFilingApi, DealerProjectFilingVO } from '@/api/crm/dealerProjectFiling'
import { DealerApi } from '@/api/crm/dealer'
import { ProductApi } from '@/api/erp/product/product'
import { getCustomerPage, getCustomer } from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'ProjectFilingForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, dealerId: undefined, customerId: undefined, productId: undefined,
  filingNo: undefined, protectEndDate: undefined, remark: undefined
})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商不能为空', trigger: 'change' }],
  customerId: [{ required: true, message: '目标医院不能为空', trigger: 'change' }],
  productId: [{ required: true, message: '产品不能为空', trigger: 'change' }],
  filingNo: [{ required: true, message: '报备编号不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerProjectFilingApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerProjectFilingVO
    if (formType.value === 'create') {
      await DealerProjectFilingApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerProjectFilingApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, dealerId: undefined, customerId: undefined, productId: undefined,
    filingNo: undefined, protectEndDate: undefined, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
