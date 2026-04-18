<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="680">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="110px"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入数据源名称" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择数据库类型"
          class="!w-full"
          @change="handleTypeChange"
        >
          <el-option label="MySQL" value="mysql" />
          <el-option label="PostgreSQL" value="postgresql" />
          <el-option label="Oracle" value="oracle" />
          <el-option label="ClickHouse" value="clickhouse" />
          <el-option label="SQLServer" value="sqlserver" />
          <el-option label="DM（达梦）" value="dm" />
          <el-option label="Doris" value="doris" />
        </el-select>
      </el-form-item>
      <el-form-item label="主机" prop="host">
        <el-input v-model="formData.host" placeholder="请输入主机地址" />
      </el-form-item>
      <el-form-item label="端口" prop="port">
        <el-input-number
          v-model="formData.port"
          :min="1"
          :max="65535"
          controls-position="right"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item label="数据库名" prop="dbName">
        <el-input v-model="formData.dbName" placeholder="请输入数据库名" />
      </el-form-item>
      <el-form-item label="用户名" prop="username">
        <el-input v-model="formData.username" placeholder="请输入用户名" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input
          v-model="formData.password"
          type="password"
          placeholder="请输入密码"
          show-password
        />
      </el-form-item>

      <!-- SSH 隧道配置 -->
      <el-collapse v-model="activeCollapse" class="form-collapse">
        <el-collapse-item title="SSH 隧道配置" name="ssh">
          <el-form-item label="启用 SSH" prop="sshEnabled">
            <el-switch v-model="formData.sshEnabled" />
          </el-form-item>
          <template v-if="formData.sshEnabled">
            <el-form-item label="SSH 主机" prop="sshHost">
              <el-input v-model="formData.sshHost" placeholder="请输入 SSH 主机地址" />
            </el-form-item>
            <el-form-item label="SSH 端口" prop="sshPort">
              <el-input-number
                v-model="formData.sshPort"
                :min="1"
                :max="65535"
                controls-position="right"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="SSH 用户名" prop="sshUsername">
              <el-input v-model="formData.sshUsername" placeholder="请输入 SSH 用户名" />
            </el-form-item>
            <el-form-item label="SSH 密码" prop="sshPassword">
              <el-input
                v-model="formData.sshPassword"
                type="password"
                placeholder="密码或留空使用密钥"
                show-password
              />
            </el-form-item>
            <el-form-item label="SSH 密钥" prop="sshKey">
              <el-input
                v-model="formData.sshKey"
                type="textarea"
                :rows="3"
                placeholder="粘贴 SSH 私钥内容（可选）"
              />
            </el-form-item>
          </template>
        </el-collapse-item>
      </el-collapse>

      <!-- 高级配置 -->
      <el-form-item label="额外参数" prop="extraParams">
        <el-input v-model="formData.extraParams" placeholder="如: useSSL=false&serverTimezone=UTC" />
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="连接池最小" prop="poolMin">
            <el-input-number
              v-model="formData.poolMin"
              :min="1"
              :max="100"
              controls-position="right"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="连接池最大" prop="poolMax">
            <el-input-number
              v-model="formData.poolMax"
              :min="1"
              :max="200"
              controls-position="right"
              class="!w-full"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="描述" prop="description">
        <el-input v-model="formData.description" type="textarea" placeholder="请输入描述" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :loading="testLoading" @click="handleTestConnection">测试连接</el-button>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DatasourceApi, type DatasourceVO } from '@/api/databi/datasource'

defineOptions({ name: 'DatabiDatasourceForm' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const testLoading = ref(false)
const formType = ref('')
const activeCollapse = ref<string[]>([])

/** 默认端口映射 */
const defaultPorts: Record<string, number> = {
  mysql: 3306,
  postgresql: 5432,
  oracle: 1521,
  clickhouse: 8123,
  sqlserver: 1433,
  dm: 5236,
  doris: 9030
}

const formData = ref({
  id: undefined as number | undefined,
  name: '',
  type: 'mysql',
  host: '',
  port: 3306,
  dbName: '',
  username: '',
  password: '',
  description: '',
  extraParams: '',
  poolMin: 5,
  poolMax: 20,
  sshEnabled: false,
  sshHost: '',
  sshPort: 22,
  sshUsername: '',
  sshPassword: '',
  sshKey: '',
  status: 0
})

const formRules = reactive({
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '类型不能为空', trigger: 'change' }],
  host: [{ required: true, message: '主机不能为空', trigger: 'blur' }],
  port: [{ required: true, message: '端口不能为空', trigger: 'blur' }],
  dbName: [{ required: true, message: '数据库名不能为空', trigger: 'blur' }],
  username: [{ required: true, message: '用户名不能为空', trigger: 'blur' }]
})
const formRef = ref()

/** 数据库类型切换 — 自动填充默认端口 */
const handleTypeChange = (type: string) => {
  if (defaultPorts[type]) {
    formData.value.port = defaultPorts[type]
  }
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增数据源' : '编辑数据源'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DatasourceApi.getDatasource(id)
      if (formData.value.sshEnabled) {
        activeCollapse.value = ['ssh']
      }
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as DatasourceVO
    if (formType.value === 'create') {
      await DatasourceApi.createDatasource(data)
      message.success('新增成功')
    } else {
      await DatasourceApi.updateDatasource(data)
      message.success('修改成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 测试连接：先保存再测试 */
const handleTestConnection = async () => {
  // 校验表单
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  testLoading.value = true
  try {
    // 先保存数据源
    const data = formData.value as unknown as DatasourceVO
    if (formType.value === 'create') {
      const id = await DatasourceApi.createDatasource(data)
      formData.value.id = id
      formType.value = 'update' // 保存后切换为编辑模式
    } else {
      await DatasourceApi.updateDatasource(data)
    }
    // 再测试连接
    await DatasourceApi.testConnection(formData.value.id!)
    message.success('连接成功')
    emit('success')
  } catch {}
  testLoading.value = false
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    type: 'mysql',
    host: '',
    port: 3306,
    dbName: '',
    username: '',
    password: '',
    description: '',
    extraParams: '',
    poolMin: 5,
    poolMax: 20,
    sshEnabled: false,
    sshHost: '',
    sshPort: 22,
    sshUsername: '',
    sshPassword: '',
    sshKey: '',
    status: 0
  }
  activeCollapse.value = []
  formRef.value?.resetFields()
}
</script>
<style scoped lang="scss">
.form-collapse {
  margin-bottom: 16px;
  border: none;

  :deep(.el-collapse-item__header) {
    font-weight: 600;
    color: #606266;
    background-color: #fafafa;
    padding: 0 12px;
    border-radius: 4px;
  }

  :deep(.el-collapse-item__wrap) {
    border-bottom: none;
  }

  :deep(.el-collapse-item__content) {
    padding-top: 16px;
    padding-bottom: 0;
  }
}
</style>
