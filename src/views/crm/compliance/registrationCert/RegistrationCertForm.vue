<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="注册证编号" prop="certNo">
            <el-input v-model="formData.certNo" placeholder="请输入注册证编号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="注册证名称" prop="certName">
            <el-input v-model="formData.certName" placeholder="请输入注册证名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="器械分类" prop="deviceClass">
        <el-radio-group v-model="formData.deviceClass">
          <el-radio :value="1">一类</el-radio>
          <el-radio :value="2">二类</el-radio>
          <el-radio :value="3">三类</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="注册人" prop="registrant">
            <el-input v-model="formData.registrant" placeholder="请输入注册人/备案人" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="生产企业" prop="manufacturer">
            <el-input v-model="formData.manufacturer" placeholder="请输入生产企业" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="有效期开始" prop="validFrom">
            <el-date-picker v-model="formData.validFrom" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效期截止" prop="validTo">
            <el-date-picker v-model="formData.validTo" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="适用范围" prop="scope">
        <el-input type="textarea" v-model="formData.scope" placeholder="请输入产品适用范围" />
      </el-form-item>
      <el-form-item label="证书文件" prop="fileUrl">
        <el-input v-model="formData.fileUrl" placeholder="请输入证书文件地址" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">有效</el-radio>
          <el-radio :value="1">即将过期</el-radio>
          <el-radio :value="2">已过期</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RegistrationCertApi, RegistrationCertVO } from '@/api/crm/compliance/registrationCert'

defineOptions({ name: 'RegistrationCertForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, certNo: undefined, certName: undefined,
  deviceClass: 2, registrant: undefined, manufacturer: undefined,
  validFrom: undefined, validTo: undefined, scope: undefined, fileUrl: undefined, status: 0
})
const formRules = reactive({
  certNo: [{ required: true, message: '注册证编号不能为空', trigger: 'blur' }],
  certName: [{ required: true, message: '注册证名称不能为空', trigger: 'blur' }],
  deviceClass: [{ required: true, message: '器械分类不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await RegistrationCertApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as RegistrationCertVO
    if (formType.value === 'create') {
      await RegistrationCertApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await RegistrationCertApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, productId: undefined, certNo: undefined, certName: undefined,
    deviceClass: 2, registrant: undefined, manufacturer: undefined,
    validFrom: undefined, validTo: undefined, scope: undefined, fileUrl: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
