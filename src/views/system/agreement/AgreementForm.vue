<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item :label="t('agreement.type')" prop="type">
        <el-select
          v-model="formData.type"
          :placeholder="t('agreement.typePlaceholder')"
          :disabled="formType === 'update'"
          class="w-full"
        >
          <el-option :label="t('agreement.typeSoftware')" value="software_agreement" />
          <el-option :label="t('agreement.typePrivacy')" value="privacy_policy" />
          <el-option :label="t('agreement.typeContacts')" value="privacy_contacts" />
          <el-option :label="t('agreement.typeInfo')" value="privacy_info" />
          <el-option :label="t('agreement.typeCollection')" value="privacy_collection" />
          <el-option :label="t('agreement.typeThirdParty')" value="privacy_third_party" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('agreement.title')" prop="title">
        <el-input v-model="formData.title" :placeholder="t('agreement.titlePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('agreement.content')" prop="content">
        <Editor v-model="formData.content" height="300px" />
      </el-form-item>
      <el-form-item :label="t('agreement.version')" prop="version">
        <el-input v-model="formData.version" :placeholder="t('agreement.versionPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import Editor from '@/components/Editor/src/Editor.vue'
import * as AgreementApi from '@/api/system/agreement'

defineOptions({ name: 'SystemAgreementForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined,
  type: '',
  title: '',
  content: '',
  version: '1.0'
})
const formRules = reactive({
  type: [{ required: true, message: '', trigger: 'change' }],
  title: [{ required: true, message: '', trigger: 'blur' }],
  content: [{ required: true, message: '', trigger: 'blur' }]
})
// 注入校验文案（reactive 后 t 可用）
formRules.type[0].message = t('agreement.typeRequired')
formRules.title[0].message = t('agreement.titleRequired')
formRules.content[0].message = t('agreement.contentRequired')
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AgreementApi.getAgreement(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    const data = formData.value as unknown as AgreementApi.AgreementVO
    if (formType.value === 'create') {
      await AgreementApi.createAgreement(data)
      message.success(t('common.createSuccess'))
    } else {
      await AgreementApi.updateAgreement(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    type: '',
    title: '',
    content: '',
    version: '1.0'
  }
  formRef.value?.resetFields()
}
</script>
