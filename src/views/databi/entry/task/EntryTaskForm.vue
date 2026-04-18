<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="任务名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入任务名称" />
      </el-form-item>
      <el-form-item label="关联表单" prop="formId">
        <el-input-number v-model="formData.formId" :controls="false" placeholder="表单ID" class="!w-full" />
      </el-form-item>
      <el-form-item label="分配类型" prop="assignType">
        <el-select v-model="formData.assignType" placeholder="请选择" class="!w-full">
          <el-option label="用户" value="user" />
          <el-option label="角色" value="role" />
          <el-option label="部门" value="dept" />
        </el-select>
      </el-form-item>
      <el-form-item label="分配对象" prop="assignIds">
        <el-input v-model="formData.assignIds" placeholder="ID列表，逗号分隔" />
      </el-form-item>
      <el-form-item label="开始时间" prop="startTime">
        <el-date-picker v-model="formData.startTime" type="datetime" placeholder="请选择开始时间" class="!w-full" />
      </el-form-item>
      <el-form-item label="截止时间" prop="endTime">
        <el-date-picker v-model="formData.endTime" type="datetime" placeholder="请选择截止时间" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { EntryApi } from '@/api/databi/entry'

defineOptions({ name: 'EntryTaskForm' })

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: '',
  formId: undefined,
  assignType: 'user',
  assignIds: '',
  startTime: undefined,
  endTime: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  formId: [{ required: true, message: '请选择表单', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, row?: any) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新建任务' : '编辑任务'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    formData.value = { ...row }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value
    if (formType.value === 'create') {
      await EntryApi.createEntryTask(data)
      message.success('新增成功')
    } else {
      await EntryApi.updateEntryTask(data)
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
    name: '',
    formId: undefined,
    assignType: 'user',
    assignIds: '',
    startTime: undefined,
    endTime: undefined
  }
  formRef.value?.resetFields()
}
</script>
