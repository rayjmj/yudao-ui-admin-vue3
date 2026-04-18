<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800" :close-on-click-modal="false">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入数据集名称" />
      </el-form-item>
      <el-form-item label="所属目录" prop="folderId">
        <el-tree-select
          v-model="formData.folderId"
          :data="folderTree"
          :props="{ label: 'name', value: 'id', children: 'children' }"
          placeholder="请选择目录（可选）"
          clearable
          check-strictly
          class="!w-full"
        />
      </el-form-item>

      <!-- 按类型显示不同配置 -->
      <el-tabs v-if="!formData.id" v-model="formData.type" class="mb-16px">
        <el-tab-pane label="SQL 查询" name="SQL" />
        <el-tab-pane label="Excel 上传" name="Excel" />
        <el-tab-pane label="API 接口" name="API" />
        <el-tab-pane label="多表关联" name="JOIN" />
      </el-tabs>
      <el-form-item v-else label="类型">
        <el-tag>{{ formData.type }}</el-tag>
      </el-form-item>

      <!-- SQL 配置 -->
      <template v-if="formData.type === 'SQL'">
        <el-form-item label="数据源" prop="datasourceId">
          <el-select v-model="formData.datasourceId" placeholder="请选择数据源" class="!w-full">
            <el-option
              v-for="ds in datasourceList"
              :key="ds.id"
              :label="ds.name"
              :value="ds.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="SQL 语句" prop="sqlContent">
          <SqlEditor v-model="formData.sqlContent!" />
        </el-form-item>
        <el-form-item label="SQL 参数" prop="sqlParams">
          <el-input
            v-model="sqlParamsStr"
            type="textarea"
            :rows="3"
            placeholder='JSON 格式，如: [{"name":"startDate","type":"date","defaultValue":"2024-01-01"}]'
            style="font-family: monospace"
          />
        </el-form-item>
      </template>

      <!-- Excel 配置 -->
      <template v-if="formData.type === 'Excel'">
        <el-form-item label="上传文件" prop="excelFileUrl">
          <el-upload
            :auto-upload="false"
            :limit="1"
            accept=".xlsx,.xls,.csv"
            :on-change="handleExcelChange"
            :file-list="excelFileList"
          >
            <el-button type="primary" plain>
              <Icon icon="ep:upload-filled" class="mr-5px" /> 选择文件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">支持 xlsx / xls / csv 格式</div>
            </template>
          </el-upload>
        </el-form-item>
      </template>

      <!-- API 配置 -->
      <template v-if="formData.type === 'API'">
        <el-form-item label="接口地址" prop="apiUrl">
          <el-input v-model="formData.apiUrl" placeholder="https://api.example.com/data" />
        </el-form-item>
        <el-form-item label="请求方式" prop="apiMethod">
          <el-select v-model="formData.apiMethod" class="!w-full">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
          </el-select>
        </el-form-item>
        <el-form-item label="请求头" prop="apiHeaders">
          <el-input
            v-model="formData.apiHeaders"
            type="textarea"
            :rows="3"
            placeholder='JSON 格式，如: {"Authorization":"Bearer xxx"}'
            style="font-family: monospace"
          />
        </el-form-item>
        <el-form-item label="请求体" prop="apiBody">
          <el-input
            v-model="formData.apiBody"
            type="textarea"
            :rows="3"
            placeholder="POST 请求体（JSON 格式）"
            style="font-family: monospace"
          />
        </el-form-item>
        <el-form-item label="数据路径" prop="apiDataPath">
          <el-input v-model="formData.apiDataPath" placeholder="如: data.list 或 result.rows" />
        </el-form-item>
      </template>

      <!-- JOIN 配置 -->
      <template v-if="formData.type === 'JOIN'">
        <el-form-item label="关联配置">
          <JoinEditor v-model="formData.joinConfig" />
        </el-form-item>
      </template>

      <!-- 缓存配置 -->
      <el-divider content-position="left">缓存配置</el-divider>
      <el-form-item label="启用缓存" prop="cacheEnabled">
        <el-switch v-model="formData.cacheEnabled" />
      </el-form-item>
      <el-form-item v-if="formData.cacheEnabled" label="刷新策略" prop="cacheRefreshCron">
        <el-input v-model="formData.cacheRefreshCron" placeholder="Cron 表达式，如: 0 0 2 * * ?" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DatasetApi, DatasetVO } from '@/api/databi/dataset'
import { DatasourceApi } from '@/api/databi/datasource'
import { FolderApi } from '@/api/databi/folder'
import SqlEditor from './SqlEditor.vue'
import JoinEditor from './JoinEditor.vue'

defineOptions({ name: 'DatabiDatasetForm' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const datasourceList = ref<any[]>([])
const folderTree = ref<any[]>([])
const excelFileList = ref<any[]>([])
const excelFile = ref<File>()

const formData = ref<Partial<DatasetVO>>({
  id: undefined,
  name: '',
  type: 'SQL',
  datasourceId: undefined,
  sqlContent: '',
  sqlParams: undefined,
  apiUrl: '',
  apiMethod: 'GET',
  apiHeaders: '',
  apiBody: '',
  apiDataPath: '',
  excelFileUrl: '',
  joinConfig: undefined,
  cacheEnabled: false,
  cacheRefreshCron: '',
  folderId: undefined,
  status: 0
})

const sqlParamsStr = computed({
  get: () => {
    if (!formData.value.sqlParams) return ''
    return typeof formData.value.sqlParams === 'string'
      ? formData.value.sqlParams
      : JSON.stringify(formData.value.sqlParams, null, 2)
  },
  set: (val: string) => {
    formData.value.sqlParams = val
  }
})

const formRules = computed(() => {
  const rules: Record<string, any[]> = {
    name: [{ required: true, message: '名称不能为空', trigger: 'blur' }]
  }
  if (formData.value.type === 'SQL') {
    rules.datasourceId = [{ required: true, message: '请选择数据源', trigger: 'change' }]
    rules.sqlContent = [{ required: true, message: 'SQL 语句不能为空', trigger: 'blur' }]
  }
  if (formData.value.type === 'API') {
    rules.apiUrl = [{ required: true, message: '接口地址不能为空', trigger: 'blur' }]
    rules.apiMethod = [{ required: true, message: '请选择请求方式', trigger: 'change' }]
  }
  return rules
})
const formRef = ref()

const handleExcelChange = (file: any) => {
  excelFile.value = file.raw
}

const open = async (type: string, id?: number, datasetType?: string) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增数据集' : '编辑数据集'
  formType.value = type
  resetForm()
  if (datasetType) {
    formData.value.type = datasetType
  }
  // Load datasource list and folder tree
  try {
    const [dsList, folders] = await Promise.all([
      DatasourceApi.getDatasourceList(),
      FolderApi.getFolderTree(2) // 2=数据集
    ])
    datasourceList.value = dsList || []
    folderTree.value = folders || []
  } catch {}
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DatasetApi.getDataset(id)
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
    // Handle Excel upload
    if (formData.value.type === 'Excel' && excelFile.value) {
      const uploadResult = await DatasetApi.uploadExcel(excelFile.value)
      formData.value.excelFileUrl = uploadResult
    }
    const data = formData.value as unknown as DatasetVO
    if (formType.value === 'create') {
      await DatasetApi.createDataset(data)
      message.success('新增成功')
    } else {
      await DatasetApi.updateDataset(data)
      message.success('修改成功')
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
    name: '',
    type: 'SQL',
    datasourceId: undefined,
    sqlContent: '',
    sqlParams: undefined,
    apiUrl: '',
    apiMethod: 'GET',
    apiHeaders: '',
    apiBody: '',
    apiDataPath: '',
    excelFileUrl: '',
    joinConfig: undefined,
    cacheEnabled: false,
    cacheRefreshCron: '',
    folderId: undefined,
    status: 0
  }
  excelFileList.value = []
  excelFile.value = undefined
  formRef.value?.resetFields()
}
</script>
<style scoped lang="scss">
.mb-16px {
  margin-bottom: 16px;
}
</style>
