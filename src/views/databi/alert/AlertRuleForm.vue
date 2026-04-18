<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="550px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="规则名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入规则名称" />
      </el-form-item>
      <el-form-item label="数据集" prop="datasetId">
        <el-input-number v-model="formData.datasetId" :controls="false" placeholder="数据集ID" class="!w-full" />
      </el-form-item>
      <el-form-item label="指标字段" prop="metricFieldId">
        <el-input-number v-model="formData.metricFieldId" :controls="false" placeholder="字段ID" class="!w-full" />
      </el-form-item>
      <el-form-item label="聚合方式" prop="aggregation">
        <el-select v-model="formData.aggregation" placeholder="请选择" class="!w-full">
          <el-option v-for="a in aggregationOptions" :key="a" :label="a" :value="a" />
        </el-select>
      </el-form-item>
      <el-form-item label="条件" prop="conditionOp">
        <div class="flex items-center w-full">
          <el-select v-model="formData.conditionOp" class="!w-100px mr-8px">
            <el-option v-for="o in conditionOpOptions" :key="o" :label="o" :value="o" />
          </el-select>
          <el-input-number v-model="formData.threshold" :controls="false" placeholder="阈值" class="flex-1" />
        </div>
      </el-form-item>
      <el-form-item label="检查频率" prop="checkCron">
        <el-input v-model="formData.checkCron" placeholder="Cron 表达式" />
      </el-form-item>
      <el-form-item label="通知渠道" prop="notifyChannel">
        <el-select v-model="formData.notifyChannel" placeholder="请选择" class="!w-full">
          <el-option label="邮件" value="email" />
          <el-option label="钉钉" value="dingtalk" />
          <el-option label="企微" value="wecom" />
          <el-option label="飞书" value="feishu" />
          <el-option label="Webhook" value="webhook" />
        </el-select>
      </el-form-item>
      <el-form-item label="通知配置" prop="notifyConfig">
        <el-input v-model="formData.notifyConfig" type="textarea" :rows="3" placeholder="JSON 格式的通知配置" />
      </el-form-item>
      <el-form-item label="冷却时间" prop="cooldownMinutes">
        <el-input-number v-model="formData.cooldownMinutes" :min="1" /> 分钟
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
import { AlertApi } from '@/api/databi/alert'

defineOptions({ name: 'AlertRuleForm' })

const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: '',
  datasetId: undefined,
  metricFieldId: undefined,
  aggregation: 'SUM',
  conditionOp: 'gt',
  threshold: 0,
  checkCron: '0 */30 * * *',
  notifyChannel: 'email',
  notifyConfig: '',
  cooldownMinutes: 60,
  enabled: true
})
const formRules = reactive({
  name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
  datasetId: [{ required: true, message: '请选择数据集', trigger: 'blur' }],
  metricFieldId: [{ required: true, message: '请选择指标字段', trigger: 'blur' }],
  checkCron: [{ required: true, message: '请输入 Cron 表达式', trigger: 'blur' }],
  notifyChannel: [{ required: true, message: '请选择通知渠道', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

const aggregationOptions = ['SUM', 'AVG', 'COUNT', 'MAX', 'MIN']
const conditionOpOptions = ['gt', 'lt', 'gte', 'lte', 'eq', 'ne']

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新建告警规则' : '编辑告警规则'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AlertApi.getAlertRule(id)
    } finally {
      formLoading.value = false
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
    const data = formData.value
    if (formType.value === 'create') {
      await AlertApi.createAlertRule(data)
      message.success('新增成功')
    } else {
      await AlertApi.updateAlertRule(data)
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
    datasetId: undefined,
    metricFieldId: undefined,
    aggregation: 'SUM',
    conditionOp: 'gt',
    threshold: 0,
    checkCron: '0 */30 * * *',
    notifyChannel: 'email',
    notifyConfig: '',
    cooldownMinutes: 60,
    enabled: true
  }
  formRef.value?.resetFields()
}
</script>
