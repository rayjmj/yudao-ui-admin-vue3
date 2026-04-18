<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="650px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入报告名称" />
      </el-form-item>
      <el-form-item label="资源类型" prop="resourceType">
        <el-select
          v-model="formData.resourceType"
          placeholder="请选择"
          class="!w-full"
        >
          <el-option label="仪表盘" :value="1" />
          <el-option label="大屏" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="资源ID" prop="resourceId">
        <el-input-number v-model="formData.resourceId" :controls="false" placeholder="资源ID" class="!w-full" />
      </el-form-item>
      <el-form-item label="定时规则" prop="cronExpr">
        <el-input v-model="formData.cronExpr" placeholder="请输入 Cron 表达式，如 0 0 8 * * ?" />
      </el-form-item>
      <el-form-item label="推送渠道" prop="channel">
        <el-select v-model="formData.channel" placeholder="请选择" class="!w-full">
          <el-option label="邮件" value="email" />
          <el-option label="钉钉" value="dingtalk" />
          <el-option label="企业微信" value="wecom" />
          <el-option label="飞书" value="feishu" />
        </el-select>
      </el-form-item>
      <el-form-item label="渠道配置" prop="channelConfig">
        <el-input v-model="formData.channelConfig" type="textarea" :rows="3" placeholder="JSON 格式的渠道配置" />
      </el-form-item>
      <el-form-item label="导出格式" prop="format">
        <el-select v-model="formData.format" placeholder="请选择" class="!w-full">
          <el-option label="PDF" value="pdf" />
          <el-option label="PNG" value="png" />
        </el-select>
      </el-form-item>
      <el-form-item label="启用" prop="enabled">
        <el-switch v-model="formData.enabled" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确定</el-button>
      <el-button @click="dialogVisible = false">取消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ReportScheduleApi } from '@/api/databi/report'

defineOptions({ name: 'DatabiReportScheduleForm' })

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: '',
  resourceType: 1,
  resourceId: undefined,
  cronExpr: '',
  channel: 'email',
  channelConfig: '',
  format: 'pdf',
  enabled: true
})
const formRules = reactive({
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  resourceType: [{ required: true, message: '请选择资源类型', trigger: 'change' }],
  resourceId: [{ required: true, message: '请输入资源ID', trigger: 'blur' }],
  cronExpr: [{ required: true, message: '请输入 Cron 表达式', trigger: 'blur' }],
  channel: [{ required: true, message: '请选择推送渠道', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, row?: any) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新建定时报告' : '编辑定时报告'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (row) {
    const config = row.channelConfig
    formData.value = {
      ...row,
      channelConfig: config
        ? (typeof config === 'string' ? config : JSON.stringify(config, null, 2))
        : ''
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = {
      ...formData.value,
      channelConfig: formData.value.channelConfig ? JSON.parse(formData.value.channelConfig) : {}
    }
    if (formType.value === 'create') {
      await ReportScheduleApi.createReportSchedule(data)
      message.success('创建成功')
    } else {
      await ReportScheduleApi.updateReportSchedule(data)
      message.success('更新成功')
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
    resourceType: 1,
    resourceId: undefined,
    cronExpr: '',
    channel: 'email',
    channelConfig: '',
    format: 'pdf',
    enabled: true
  }
  formRef.value?.resetFields()
}
</script>
