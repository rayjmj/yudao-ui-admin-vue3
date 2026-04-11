<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.laiYuanLeiXing')" prop="sourceType">
            <el-radio-group v-model="formData.sourceType" @change="formData.sourceId = undefined">
              <el-radio :value="1">经销商</el-radio>
              <el-radio :value="2">医院</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="sourceIdLabel" prop="sourceId">
            <GenericRemoteIdSelect
              v-if="formData.sourceType === 1"
              v-model="formData.sourceId"
              :placeholder="t('crm.ui.incentive.rebatePolicy.rebatePolicy.shuRuJingXiaoShangMingChengSouSuo')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="DealerApi.getDealerPage"
              :load-one="DealerApi.getDealer"
              :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
            />
            <GenericRemoteIdSelect
              v-else
              v-model="formData.sourceId"
              :placeholder="t('crm.ui.marketing.demoStock.demoStock.shuRuKeHuMingChengSouSuo')"
              :build-params="(kw) => ({ name: kw || undefined })"
              :load-page="getCustomerPage"
              :load-one="getCustomer"
              :label-formatter="(c) => c.name"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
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
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" prop="batchNo">
            <el-input v-model="formData.batchNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuPiCiHao')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.serviceQuality.complaint.complaint.touSuLeiXing')" prop="complaintType">
        <el-radio-group v-model="formData.complaintType">
          <el-radio :value="1">产品质量</el-radio>
          <el-radio :value="2">包装问题</el-radio>
          <el-radio :value="3">运输损坏</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.serviceQuality.complaint.complaint.wenTiMiaoShu')" prop="description">
        <el-input type="textarea" v-model="formData.description" :placeholder="t('crm.ui.serviceQuality.complaint.complaint.qingXiangXiMiaoShuWenTi')" :rows="4" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.serviceQuality.complaint.complaint.fuJianDiZhi')" prop="fileUrls">
        <el-input v-model="formData.fileUrls" :placeholder="t('crm.ui.serviceQuality.complaint.complaint.jSONURL')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.serviceQuality.complaint.complaint.chuLiJieGuo')" prop="handleResult">
            <el-select v-model="formData.handleResult" :placeholder="t('common.selectText')" clearable class="!w-1/1">
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.huanHuo')" :value="1" />
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.tuiKuan')" :value="2" />
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.peiChang')" :value="3" />
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.wuXiaoTouSu')" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-select v-model="formData.status" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.daiChuLi')" :value="0" />
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.chuLiZhong')" :value="1" />
              <el-option :label="t('crm.ui.serviceQuality.complaint.complaint.yiGuanBi')" :value="2" />
            </el-select>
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
import { QualityComplaintApi, QualityComplaintVO } from '@/api/crm/serviceQuality/complaint'
import { DealerApi } from '@/api/crm/dealer'
import { getCustomerPage, getCustomer } from '@/api/crm/customer'
import { getProductPage, getProduct } from '@/api/crm/product'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'ComplaintForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, sourceType: 1, sourceId: undefined, productId: undefined,
  batchNo: undefined, complaintType: undefined, description: undefined,
  fileUrls: undefined, handleResult: undefined, erpReturnId: undefined,
  erpPaymentId: undefined, status: 0
})
const formRules = reactive({
  sourceType: [{ required: true, message: '来源类型不能为空', trigger: 'change' }],
  sourceId: [{ required: true, message: '请选择来源', trigger: 'change' }],
  productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
  complaintType: [{ required: true, message: '投诉类型不能为空', trigger: 'change' }],
  description: [{ required: true, message: '问题描述不能为空', trigger: 'blur' }]
})
const formRef = ref()

const sourceIdLabel = computed(() =>
  formData.value.sourceType === 1
    ? t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')
    : t('crm.ui.compliance.adverseEvent.adverseEvent.yiYuan')
)

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await QualityComplaintApi.get(id)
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
    const data = formData.value as unknown as QualityComplaintVO
    if (formType.value === 'create') {
      await QualityComplaintApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await QualityComplaintApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, sourceType: 1, sourceId: undefined, productId: undefined,
    batchNo: undefined, complaintType: undefined, description: undefined,
    fileUrls: undefined, handleResult: undefined, erpReturnId: undefined,
    erpPaymentId: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
