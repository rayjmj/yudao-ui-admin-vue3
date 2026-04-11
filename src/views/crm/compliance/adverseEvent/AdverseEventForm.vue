<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shiJianBianHao')" prop="eventNo">
        <el-input v-model="formData.eventNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuShiJianBianHao')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" prop="batchNo">
            <el-input v-model="formData.batchNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuPiCiHao')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.laiYuanLeiXing')" prop="sourceType">
            <el-select v-model="formData.sourceType" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingXuanZeLaiYuanLeiXing')" class="!w-1/1">
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" :value="1" />
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yiYuan')" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yanZhongChengDu')" prop="severity">
        <el-radio-group v-model="formData.severity">
          <el-radio :value="1">一般</el-radio>
          <el-radio :value="2">严重</el-radio>
          <el-radio :value="3">危急</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shiJianMiaoShu')" prop="description">
        <el-input type="textarea" :rows="3" v-model="formData.description" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuShiJianMiaoShu')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.chuFaZhaoHui')" prop="triggerRecall">
            <el-switch v-model="formData.triggerRecall" active-text="是" inactive-text="否" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.shangBaoZhuangTai')" prop="nmpaReportStatus">
            <el-select v-model="formData.nmpaReportStatus" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.weiShangBao')" :value="0" />
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.yiShangBao')" :value="1" />
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.fanKuiYiShou')" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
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
import { AdverseEventApi, AdverseEventVO } from '@/api/crm/compliance/adverseEvent'

defineOptions({ name: 'AdverseEventForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, eventNo: undefined, productId: undefined, batchNo: undefined,
  sourceType: undefined, sourceId: undefined, description: undefined,
  severity: 1, triggerRecall: false, nmpaReportStatus: 0, remark: undefined
})
const formRules = reactive({
  eventNo: [{ required: true, message: '事件编号不能为空', trigger: 'blur' }],
  sourceType: [{ required: true, message: '来源类型不能为空', trigger: 'change' }],
  severity: [{ required: true, message: '严重程度不能为空', trigger: 'change' }],
  description: [{ required: true, message: '事件描述不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await AdverseEventApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as AdverseEventVO
    if (formType.value === 'create') {
      await AdverseEventApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await AdverseEventApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, eventNo: undefined, productId: undefined, batchNo: undefined,
    sourceType: undefined, sourceId: undefined, description: undefined,
    severity: 1, triggerRecall: false, nmpaReportStatus: 0, remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
