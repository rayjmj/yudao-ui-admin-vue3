<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="900" align-center>
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="80px">
      <el-form-item :label="t('hr.announcement.title')" prop="title">
        <el-input
          v-model="formData.title"
          :placeholder="t('hr.announcement.form.titleRequired')"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      <el-form-item :label="t('hr.announcement.form.content')" prop="content">
        <Editor v-model="formData.content" height="400px" />
        <div class="form-tip">{{ t('hr.announcement.form.contentTip') }}</div>
      </el-form-item>
      <el-form-item :label="t('hr.announcement.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('hr.announcement.statusPlaceholder')" class="!w-full">
          <el-option :label="t('hr.announcement.statusEnabled')" :value="1" />
          <el-option :label="t('hr.announcement.statusDisabled')" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.announcement.form.remark')" prop="remark">
        <el-input
          v-model="formData.remark"
          :placeholder="t('hr.announcement.form.remark')"
          type="textarea"
          :rows="2"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as AnnouncementApi from '@/api/hr/announcement'
import Editor from '@/components/Editor/src/Editor.vue'

defineOptions({ name: 'HrAnnouncementForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<AnnouncementApi.AnnouncementVO>({
  id: undefined,
  title: '',
  content: '',
  status: 1,
  remark: ''
})
const TITLE_MAX = 200
const REMARK_MAX = 500
const CONTENT_MAX = 20000

const formRules = reactive({
  title: [
    { required: true, message: t('hr.announcement.form.titleRequired'), trigger: 'blur' },
    {
      max: TITLE_MAX,
      message: t('hr.announcement.form.titleTooLong', { max: TITLE_MAX }),
      trigger: 'blur'
    }
  ],
  status: [{ required: true, message: t('hr.announcement.form.statusRequired'), trigger: 'change' }],
  content: [
    { required: true, message: t('hr.announcement.form.contentRequired'), trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: (e?: Error) => void) => {
        if (value && value.length > CONTENT_MAX) {
          callback(new Error(t('hr.announcement.form.contentTooLong', { max: CONTENT_MAX })))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  remark: [
    {
      max: REMARK_MAX,
      message: t('hr.announcement.form.remarkTooLong', { max: REMARK_MAX }),
      trigger: 'blur'
    }
  ]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? t('hr.announcement.add') : t('hr.announcement.edit')
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const data = await AnnouncementApi.getAnnouncement(id)
      formData.value = { ...data }
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    const data = formData.value as AnnouncementApi.AnnouncementVO
    if (formType.value === 'create') {
      await AnnouncementApi.createAnnouncement(data)
      message.success(t('common.createSuccess'))
    } else {
      await AnnouncementApi.updateAnnouncement(data)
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
    title: '',
    content: '',
    status: 1,
    remark: ''
  }
  formRef.value?.resetFields()
}
</script>

<style scoped>
.form-tip {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}
</style>
