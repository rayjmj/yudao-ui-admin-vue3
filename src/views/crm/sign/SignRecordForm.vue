<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="业务类型" prop="bizType">
            <el-select v-model="formData.bizType" placeholder="请选择" class="!w-1/1">
              <el-option label="合同签署" value="contract" />
              <el-option label="订单确认" value="order" />
              <el-option label="收货确认" value="receipt" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="业务ID" prop="bizId">
            <el-input-number v-model="formData.bizId" :min="1" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="服务商" prop="provider">
            <el-select v-model="formData.provider" placeholder="请选择" class="!w-1/1">
              <el-option label="e签宝" value="esign" />
              <el-option label="法大大" value="fadada" />
              <el-option label="上上签" value="bestsign" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="签署状态" prop="status">
            <el-select v-model="formData.status" placeholder="请选择" class="!w-1/1">
              <el-option label="待签署" :value="0" />
              <el-option label="签署中" :value="1" />
              <el-option label="已完成" :value="2" />
              <el-option label="已拒签" :value="3" />
              <el-option label="已撤回" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="流程ID" prop="flowId">
        <el-input v-model="formData.flowId" placeholder="请输入电子签平台流程ID" />
      </el-form-item>
      <el-form-item label="文件地址" prop="documentUrl">
        <el-input v-model="formData.documentUrl" placeholder="请输入待签署文件地址" />
      </el-form-item>
      <el-form-item label="签署文件" prop="signedUrl">
        <el-input v-model="formData.signedUrl" placeholder="签署完成后的文件地址" />
      </el-form-item>
      <el-form-item label="签署人" prop="signers">
        <el-input type="textarea" v-model="formData.signers" placeholder="JSON 格式签署人信息" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ElectronicSignRecordApi, ElectronicSignRecordVO } from '@/api/system/sign'

defineOptions({ name: 'SignRecordForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, bizType: undefined, bizId: undefined, provider: undefined,
  flowId: undefined, documentUrl: undefined, signedUrl: undefined,
  signers: undefined, status: 0
})
const formRules = reactive({
  bizType: [{ required: true, message: '业务类型不能为空', trigger: 'change' }],
  bizId: [{ required: true, message: '业务ID不能为空', trigger: 'blur' }],
  provider: [{ required: true, message: '服务商不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await ElectronicSignRecordApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as ElectronicSignRecordVO
    if (formType.value === 'create') {
      await ElectronicSignRecordApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await ElectronicSignRecordApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, bizType: undefined, bizId: undefined, provider: undefined,
    flowId: undefined, documentUrl: undefined, signedUrl: undefined,
    signers: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
