<template>
  <ContentWrap>
    <!-- 操作工具栏 -->
    <el-button
      type="primary"
      plain
      @click="openCreate"
      v-hasPermi="['databi:plugin:create']"
    >
      <Icon icon="ep:plus" class="mr-5px" /> 注册插件
    </el-button>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="插件名称" align="center" prop="name" min-width="150" />
      <el-table-column label="类型" align="center" width="120">
        <template #default="scope">
          <el-tag size="small">{{ scope.row.type }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="实现类"
        align="center"
        prop="className"
        min-width="250"
        show-overflow-tooltip
      />
      <el-table-column label="版本" align="center" prop="version" width="100" />
      <el-table-column label="启用" align="center" width="100">
        <template #default="scope">
          <el-switch
            v-model="scope.row.enabled"
            @change="handleToggle(scope.row)"
            size="small"
            v-hasPermi="['databi:plugin:update']"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="100">
        <template #default="scope">
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['databi:plugin:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <!-- 表单弹窗：注册插件 -->
  <Dialog v-model="dialogVisible" title="注册插件" width="500">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入插件名称" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="formData.type" placeholder="请选择类型" class="!w-full">
          <el-option label="数据源" value="datasource" />
          <el-option label="图表" value="chart" />
          <el-option label="导出" value="export" />
        </el-select>
      </el-form-item>
      <el-form-item label="实现类名" prop="className">
        <el-input v-model="formData.className" placeholder="全限定类名" />
      </el-form-item>
      <el-form-item label="JAR路径" prop="jarUrl">
        <el-input v-model="formData.jarUrl" placeholder="请输入JAR路径" />
      </el-form-item>
      <el-form-item label="版本" prop="version">
        <el-input v-model="formData.version" placeholder="请输入版本号" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="handleCreate">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { PluginApi } from '@/api/databi/plugin'

defineOptions({ name: 'DatabiPlugin' })

const message = useMessage()
const loading = ref(false)
const list = ref<any[]>([])
const dialogVisible = ref(false)
const formLoading = ref(false)
const formRef = ref()

const formData = ref({
  name: '',
  type: 'datasource',
  className: '',
  jarUrl: '',
  version: ''
})

const formRules = reactive({
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '类型不能为空', trigger: 'change' }],
  className: [{ required: true, message: '实现类名不能为空', trigger: 'blur' }]
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    list.value = await PluginApi.getPluginList()
  } finally {
    loading.value = false
  }
}

/** 打开注册弹窗 */
const openCreate = () => {
  resetForm()
  dialogVisible.value = true
}

/** 注册插件 */
const handleCreate = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    await PluginApi.createPlugin(formData.value)
    message.success('注册成功')
    dialogVisible.value = false
    await getList()
  } finally {
    formLoading.value = false
  }
}

/** 切换启用状态 */
const handleToggle = async (row: any) => {
  await PluginApi.togglePlugin(row.id)
  message.success('已更新')
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await PluginApi.deletePlugin(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    name: '',
    type: 'datasource',
    className: '',
    jarUrl: '',
    version: ''
  }
  formRef.value?.resetFields()
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
