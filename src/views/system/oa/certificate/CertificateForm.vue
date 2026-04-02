<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="证照名称" prop="certificateName">
        <el-input v-model="formData.certificateName" placeholder="请输入证照名称" />
      </el-form-item>
      <el-form-item label="证照编号" prop="certificateNo">
        <el-input v-model="formData.certificateNo" placeholder="请输入证照编号" />
      </el-form-item>
      <el-form-item label="证照类型" prop="certificateType">
        <el-select v-model="formData.certificateType" placeholder="请选择" clearable>
          <el-option label="营业执照" :value="1" />
          <el-option label="医疗器械经营许可证" :value="2" />
          <el-option label="医疗器械注册证" :value="3" />
          <el-option label="ISO认证" :value="4" />
          <el-option label="其他" :value="9" />
        </el-select>
      </el-form-item>
      <el-form-item label="发证日期" prop="issueDate">
        <el-date-picker v-model="formData.issueDate" type="date" value-format="x" placeholder="选择日期" />
      </el-form-item>
      <el-form-item label="到期日期" prop="expiryDate">
        <el-date-picker v-model="formData.expiryDate" type="date" value-format="x" placeholder="选择日期" />
      </el-form-item>
      <el-form-item label="发证机关" prop="issuer">
        <el-input v-model="formData.issuer" placeholder="请输入发证机关" />
      </el-form-item>
      <el-form-item label="证照文件" prop="fileUrl">
        <UploadFile v-model="formData.fileUrl" :limit="1" />
      </el-form-item>
      <el-form-item label="保管人" prop="custodianId">
        <el-select v-model="formData.custodianId" placeholder="请选择" clearable filterable>
          <el-option v-for="user in userList" :key="user.id" :label="user.nickname" :value="user.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">正常</el-radio>
          <el-radio :value="1">即将到期</el-radio>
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
import { CertificateApi, CertificateVO } from '@/api/system/oa/asset'
import { UserApi } from '@/api/system/user'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<CertificateVO>({
  certificateName: '',
  status: 0
})
const formRules = reactive({
  certificateName: [{ required: true, message: '证照名称不能为空', trigger: 'blur' }],
  certificateType: [{ required: true, message: '证照类型不能为空', trigger: 'change' }]
})
const formRef = ref()
const userList = ref<any[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增证照' : '编辑证照'
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await CertificateApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
  await loadUsers()
}

const resetForm = () => {
  formData.value = { certificateName: '', status: 0 }
  formRef.value?.clearValidate()
}

const loadUsers = async () => {
  const data = await UserApi.getSimpleUserList()
  userList.value = data
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await CertificateApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await CertificateApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
const emit = defineEmits(['success'])
</script>
