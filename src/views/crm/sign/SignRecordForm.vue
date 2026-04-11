<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.sign.signRecord.yeWuLeiXing')" prop="bizType">
            <el-select v-model="formData.bizType" :placeholder="t('common.selectText')" class="!w-1/1" @change="onBizTypeChange">
              <el-option :label="t('crm.ui.sign.signRecord.heTongQianShu')" value="contract" />
              <el-option :label="t('crm.ui.sign.signRecord.dingDanQueRen')" value="order" />
              <el-option :label="t('crm.ui.sign.signRecord.shouHuoQueRen')" value="receipt" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.sign.signRecord.yeWuDanJu')" prop="bizId">
            <div class="flex w-full gap-8px">
              <el-input readonly class="flex-1" :model-value="bizDisplayText" :placeholder="t('crm.ui.sign.signRecord.qingXianXuanYeWuLeiXingZaiDianJiXuanZe')" />
              <el-button type="primary" @click="openBizPicker">{{ t('crm.ui.sign.signRecord.xuanZe') }}</el-button>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.sign.signRecord.fuWuShang')" prop="provider">
            <el-select v-model="formData.provider" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.sign.signRecord.e')" value="esign" />
              <el-option :label="t('crm.ui.sign.signRecord.faDaDa')" value="fadada" />
              <el-option :label="t('crm.ui.sign.signRecord.shangShangQian')" value="bestsign" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.sign.signRecord.qianShuZhuangTai')" prop="status">
            <el-select v-model="formData.status" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.sign.signRecord.daiQianShu')" :value="0" />
              <el-option :label="t('crm.ui.sign.signRecord.qianShuZhong')" :value="1" />
              <el-option :label="t('crm.ui.serviceQuality.recall.list.yiWanCheng')" :value="2" />
              <el-option :label="t('crm.ui.sign.signRecord.yiJuQian')" :value="3" />
              <el-option :label="t('crm.ui.sign.signRecord.yiCheHui')" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.sign.signRecord.iD')" prop="flowId">
        <el-input v-model="formData.flowId" :placeholder="t('crm.ui.sign.signRecord.iD2')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.sign.signRecord.wenJianDiZhi')" prop="documentUrl">
        <el-input v-model="formData.documentUrl" :placeholder="t('crm.ui.sign.signRecord.qingShuRuDaiQianShuWenJianDiZhi')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.contract.detail.contractDetailsInfo.qianShuWenJian')" prop="signedUrl">
        <el-input v-model="formData.signedUrl" :placeholder="t('crm.ui.sign.signRecord.qianShuWanChengHouDeWenJianDiZhi')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.sign.signRecord.qianShuRen')" prop="signers">
        <el-input type="textarea" v-model="formData.signers" :placeholder="t('crm.ui.sign.signRecord.jSON')" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>

  <BizDocumentPickerDialog
    v-model="bizPickerVisible"
    :biz-type="bizPickerType"
    @confirm="onBizDocumentPicked"
  />
</template>

<script setup lang="ts">
import { ElectronicSignRecordApi, ElectronicSignRecordVO } from '@/api/system/sign'
import { getContract } from '@/api/crm/contract'
import { SaleOrderApi } from '@/api/erp/sale/order'
import { SaleOutApi } from '@/api/erp/sale/out'
import BizDocumentPickerDialog from '@/components/DocumentPicker/BizDocumentPickerDialog.vue'

defineOptions({ name: 'SignRecordForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, bizType: undefined, bizId: undefined, provider: undefined,
  flowId: undefined, documentUrl: undefined, signedUrl: undefined,
  signers: undefined, status: 0
})
const bizDisplayText = ref('')
const bizPickerVisible = ref(false)

const bizPickerType = computed(() => {
  const t = formData.value.bizType
  if (t === 'contract' || t === 'order' || t === 'receipt') return t
  return ''
})

const openBizPicker = () => {
  if (!formData.value.bizType) {
    message.warning('请先选择业务类型')
    return
  }
  bizPickerVisible.value = true
}

const onBizDocumentPicked = (payload: { id: number; label: string }) => {
  formData.value.bizId = payload.id
  bizDisplayText.value = payload.label
}

const onBizTypeChange = () => {
  formData.value.bizId = undefined
  bizDisplayText.value = ''
}

const hydrateBizDisplay = async () => {
  const bt = formData.value.bizType
  const id = formData.value.bizId
  if (!bt || id == null) {
    bizDisplayText.value = ''
    return
  }
  try {
    if (bt === 'contract') {
      const c = await getContract(id)
      bizDisplayText.value = `${c.name}（${c.no}）`
    } else if (bt === 'order') {
      const o = await SaleOrderApi.getSaleOrder(id)
      bizDisplayText.value = `${o.no}（¥${o.totalPrice != null ? Number(o.totalPrice).toFixed(2) : '-'}）`
    } else if (bt === 'receipt') {
      const s = await SaleOutApi.getSaleOut(id)
      bizDisplayText.value = `${s.no}（¥${s.totalPrice != null ? Number(s.totalPrice).toFixed(2) : '-'}）`
    }
  } catch {
    bizDisplayText.value = `#${id}`
  }
}

const formRules = reactive({
  bizType: [{ required: true, message: '业务类型不能为空', trigger: 'change' }],
  bizId: [{ required: true, message: '请选择业务单据', trigger: 'change' }],
  provider: [{ required: true, message: '服务商不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  formLoading.value = true
  try {
    if (id) {
      formData.value = await ElectronicSignRecordApi.get(id)
      await hydrateBizDisplay()
    }
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as ElectronicSignRecordVO
    if (formType.value === 'create') {
      await ElectronicSignRecordApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await ElectronicSignRecordApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  bizDisplayText.value = ''
  formData.value = {
    id: undefined, bizType: undefined, bizId: undefined, provider: undefined,
    flowId: undefined, documentUrl: undefined, signedUrl: undefined,
    signers: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
