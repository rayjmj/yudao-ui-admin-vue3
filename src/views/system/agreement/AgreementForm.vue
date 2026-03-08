<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="协议类型" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择协议类型"
          :disabled="formType === 'update'"
          class="w-full"
        >
          <el-option label="软件许可及服务协议" value="software_agreement" />
          <el-option label="隐私政策" value="privacy_policy" />
          <el-option label="联系人权限" value="privacy_contacts" />
          <el-option label="个人信息与权限" value="privacy_info" />
          <el-option label="个人信息收集清单" value="privacy_collection" />
          <el-option label="第三方信息共享清单" value="privacy_third_party" />
        </el-select>
      </el-form-item>
      <el-form-item label="协议标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入协议标题" />
      </el-form-item>
      <el-form-item label="协议内容" prop="content">
        <Editor v-model="formData.content" height="300px" />
      </el-form-item>
      <el-form-item label="版本号" prop="version">
        <el-input v-model="formData.version" placeholder="请输入版本号，如 1.0" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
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
  type: [{ required: true, message: '协议类型不能为空', trigger: 'change' }],
  title: [{ required: true, message: '协议标题不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '协议内容不能为空', trigger: 'blur' }]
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
