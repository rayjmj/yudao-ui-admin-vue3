<template>
  <Dialog v-model="dialogVisible" title="导出为模板" width="600px">
    <el-form
      ref="formRef"
      v-loading="loading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="资源类型" prop="resourceType">
        <el-select
          v-model="formData.resourceType"
          placeholder="请选择类型"
          class="!w-full"
          @change="handleResourceTypeChange"
        >
          <el-option label="仪表盘" value="dashboard" />
          <el-option label="大屏" value="screen" />
        </el-select>
      </el-form-item>
      <el-form-item label="选择资源" prop="resourceId">
        <el-select
          v-model="formData.resourceId"
          placeholder="请选择资源"
          filterable
          class="!w-full"
        >
          <el-option
            v-for="item in resourceList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="模板名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入模板名称" />
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入模板描述"
        />
      </el-form-item>
      <el-form-item label="分类" prop="category">
        <el-select v-model="formData.category" placeholder="请选择分类" class="!w-full">
          <el-option label="仪表盘" value="dashboard" />
          <el-option label="大屏" value="screen" />
        </el-select>
      </el-form-item>
      <el-form-item label="标签">
        <el-select
          v-model="formData.tags"
          multiple
          filterable
          allow-create
          default-first-option
          placeholder="输入标签后回车"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="下载文件">
        <el-checkbox v-model="formData.downloadFile">
          同时下载为 .DET2 文件（便于跨环境导入）
        </el-checkbox>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleExport">导出</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { TemplateApi } from '@/api/databi/template'
import { DashboardApi } from '@/api/databi/dashboard'
import { ScreenApi } from '@/api/databi/screen'

defineOptions({ name: 'DatabiTemplateExportDialog' })

const message = useMessage()
const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const loading = ref(false)
const submitting = ref(false)
const formRef = ref()
const resourceList = ref<any[]>([])

const formData = reactive({
  resourceType: 'dashboard' as string,
  resourceId: undefined as number | undefined,
  name: '',
  description: '',
  category: 'dashboard' as string,
  tags: [] as string[],
  downloadFile: true
})

const formRules = reactive({
  resourceType: [{ required: true, message: '请选择资源类型', trigger: 'change' }],
  resourceId: [{ required: true, message: '请选择资源', trigger: 'change' }],
  name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
})

const handleResourceTypeChange = async () => {
  formData.resourceId = undefined
  formData.category = formData.resourceType
  loading.value = true
  try {
    if (formData.resourceType === 'dashboard') {
      const data = await DashboardApi.getDashboardPage({ pageNo: 1, pageSize: 1000 })
      resourceList.value = data.list
    } else {
      const data = await ScreenApi.getScreenPage({ pageNo: 1, pageSize: 1000 })
      resourceList.value = data.list
    }
  } finally {
    loading.value = false
  }
}

const open = () => {
  dialogVisible.value = true
  formData.resourceType = 'dashboard'
  formData.resourceId = undefined
  formData.name = ''
  formData.description = ''
  formData.category = 'dashboard'
  formData.tags = []
  resourceList.value = []
  formRef.value?.resetFields()
  handleResourceTypeChange()
}

const handleExport = async () => {
  const valid = await formRef.value?.validate()
  if (!valid) return
  submitting.value = true
  try {
    const exportResult: any = await TemplateApi.exportTemplate(
      formData.resourceId!,
      formData.resourceType
    )
    // 下载本地文件：结果里需要带 snapshotData / 后端返回的完整结构
    if (formData.downloadFile) {
      const snapshot =
        typeof exportResult?.snapshotData === 'string'
          ? safeParseJson(exportResult.snapshotData)
          : exportResult?.snapshotData || exportResult || {}
      const det2 = {
        name: formData.name || exportResult?.name,
        dvType: formData.resourceType === 'screen' ? 'dataV' : 'dashboard',
        nodeType: 'template',
        version: '1.0',
        exportTime: new Date().toISOString(),
        snapshot: exportResult?.thumbnailUrl || '',
        canvasStyleData: snapshot?.canvasStyleData || null,
        componentData: snapshot?.componentData || [],
        canvasViewInfo: snapshot?.canvasViewInfo || {},
        dynamicData: snapshot?.dynamicData || {},
        appData: snapshot?.appData || {},
        staticResource: snapshot?.staticResource || {}
      }
      downloadJsonAsFile(det2, `${formData.name || 'template'}.DET2`)
    }
    message.success('导出成功')
    dialogVisible.value = false
    emit('success')
  } catch (e: any) {
    message.error(e?.message || '导出模板失败')
  } finally {
    submitting.value = false
  }
}

const safeParseJson = (s: string): any => {
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}

const downloadJsonAsFile = (data: any, filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

defineExpose({ open })
</script>
