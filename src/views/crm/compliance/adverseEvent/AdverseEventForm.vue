<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lblbb9ed7')" prop="eventNo">
        <el-input v-model="formData.eventNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.lblfd6607')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl034a3d')" prop="batchNo">
            <el-input v-model="formData.batchNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl26f8c1')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl497abb')" prop="sourceType">
            <el-select v-model="formData.sourceType" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl7beb54')" class="!w-1/1">
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl6a62cc')" :value="1" />
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lblb73412')" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lble4778a')" prop="severity">
        <el-radio-group v-model="formData.severity">
          <el-radio :value="1">一般</el-radio>
          <el-radio :value="2">严重</el-radio>
          <el-radio :value="3">危急</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl7deb77')" prop="description">
        <el-input type="textarea" :rows="3" v-model="formData.description" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.lblc99cd8')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lblabb829')" prop="triggerRecall">
            <el-switch v-model="formData.triggerRecall" active-text="是" inactive-text="否" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl4cfd80')" prop="nmpaReportStatus">
            <el-select v-model="formData.nmpaReportStatus" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl7e32e8')" :value="0" />
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl6da2c4')" :value="1" />
              <el-option :label="t('crm.ui.compliance.adverseEvent.adverseEvent.lbl1a3523')" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.lbl09d957')" />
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
