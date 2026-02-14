<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="900" align-center>
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="80px">
      <el-form-item label="新闻标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入新闻标题（限200字，列表与App单行展示）"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="摘要" prop="summary">
        <el-input
          v-model="formData.summary"
          placeholder="请输入摘要（选填，限500字）"
          type="textarea"
          :rows="2"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="新闻内容" prop="content">
        <Editor v-model="formData.content" height="400px" />
        <div class="form-tip">内容限 2 万字以内，便于 App 端加载与排版</div>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择状态" class="!w-full">
          <el-option label="开启" :value="1" />
          <el-option label="关闭" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          placeholder="请输入备注（选填，限500字）"
          type="textarea"
          :rows="2"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import * as NewsApi from '@/api/hr/news'
import Editor from '@/components/Editor/src/Editor.vue'

defineOptions({ name: 'HrNewsForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<NewsApi.NewsVO>({
  id: undefined,
  title: '',
  summary: '',
  content: '',
  status: 1,
  remark: ''
})
const TITLE_MAX = 200
const SUMMARY_MAX = 500
const REMARK_MAX = 500
const CONTENT_MAX = 20000

const formRules = reactive({
  title: [
    { required: true, message: '新闻标题不能为空', trigger: 'blur' },
    { max: TITLE_MAX, message: `标题长度不能超过 ${TITLE_MAX} 个字符`, trigger: 'blur' }
  ],
  summary: [{ max: SUMMARY_MAX, message: `摘要长度不能超过 ${SUMMARY_MAX} 个字符`, trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }],
  content: [
    { required: true, message: '新闻内容不能为空', trigger: 'blur' },
    {
      validator: (_rule: any, value: string, callback: (e?: Error) => void) => {
        if (value && value.length > CONTENT_MAX) {
          callback(new Error(`内容长度不能超过 ${CONTENT_MAX} 个字符`))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  remark: [{ max: REMARK_MAX, message: `备注长度不能超过 ${REMARK_MAX} 个字符`, trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增新闻' : '编辑新闻'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const data = await NewsApi.getNews(id)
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
    const data = formData.value as NewsApi.NewsVO
    if (formType.value === 'create') {
      await NewsApi.createNews(data)
      message.success(t('common.createSuccess'))
    } else {
      await NewsApi.updateNews(data)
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
    summary: '',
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
