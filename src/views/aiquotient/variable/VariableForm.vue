<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="formData.datasourceId" placeholder="请选择数据源" clearable class="!w-1/1">
          <el-option
            v-for="item in datasourceList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入名称" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="formData.type" placeholder="请选择类型" class="!w-1/1">
          <el-option label="静态值" :value="0" />
          <el-option label="API获取" :value="1" />
        </el-select>
      </el-form-item>
      <!-- 静态值字段 -->
      <el-form-item v-if="formData.type === 0" label="静态值" prop="staticValue">
        <el-input v-model="formData.staticValue" placeholder="请输入静态值" />
      </el-form-item>
      <!-- API获取字段 -->
      <template v-if="formData.type === 1">
        <el-form-item label="API地址" prop="apiUrl">
          <el-input v-model="formData.apiUrl" placeholder="请输入API地址" />
        </el-form-item>
        <el-form-item label="请求方式" prop="apiMethod">
          <el-select v-model="formData.apiMethod" placeholder="请选择请求方式" class="!w-1/1">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
          </el-select>
        </el-form-item>
        <el-form-item label="请求头" prop="apiHeaders">
          <el-input
            v-model="formData.apiHeaders"
            type="textarea"
            :rows="3"
            placeholder="请输入请求头(JSON格式)"
          />
        </el-form-item>
        <el-form-item label="请求体" prop="apiBody">
          <el-input
            v-model="formData.apiBody"
            type="textarea"
            :rows="3"
            placeholder="请输入请求体(JSON格式)"
          />
        </el-form-item>
        <el-form-item label="取值路径" prop="valuePath">
          <el-input v-model="formData.valuePath" placeholder="请输入取值路径" />
        </el-form-item>
      </template>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">开启</el-radio>
          <el-radio :value="1">关闭</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { AqVariableApi, AqVariableVO } from '@/api/aiquotient/variable'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'

defineOptions({ name: 'VariableForm' })

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  datasourceId: undefined,
  name: '',
  type: 0,
  staticValue: '',
  apiUrl: '',
  apiMethod: 'GET',
  apiHeaders: '',
  apiBody: '',
  valuePath: '',
  status: 0
})
const formRules = reactive({
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '类型不能为空', trigger: 'change' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

// 数据源列表
const datasourceList = ref<any[]>([])
const loadDatasourceList = async () => {
  datasourceList.value = await AqDatasourceApi.getDatasourceList()
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增' : '修改'
  formType.value = type
  resetForm()
  // 加载数据源列表
  await loadDatasourceList()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AqVariableApi.getVariable(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as AqVariableVO
    if (formType.value === 'create') {
      await AqVariableApi.createVariable(data)
      message.success('新增成功')
    } else {
      await AqVariableApi.updateVariable(data)
      message.success('修改成功')
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    datasourceId: undefined,
    name: '',
    type: 0,
    staticValue: '',
    apiUrl: '',
    apiMethod: 'GET',
    apiHeaders: '',
    apiBody: '',
    valuePath: '',
    status: 0
  }
  formRef.value?.resetFields()
}
</script>
