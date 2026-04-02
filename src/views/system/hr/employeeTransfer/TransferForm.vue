<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="650px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading"
             :disabled="formType === 'detail'">
      <el-form-item label="员工ID" prop="employeeId">
        <el-input-number v-model="formData.employeeId" :min="1" controls-position="right" placeholder="员工ID" />
      </el-form-item>
      <el-form-item label="异动类型" prop="transferType">
        <el-select v-model="formData.transferType" placeholder="请选择异动类型">
          <el-option label="调岗" :value="1" />
          <el-option label="调薪" :value="2" />
          <el-option label="晋升" :value="3" />
          <el-option label="降级" :value="4" />
          <el-option label="转正" :value="5" />
          <el-option label="离职" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item label="生效日期" prop="effectiveDate">
        <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" />
      </el-form-item>
      <!-- 调岗相关 -->
      <template v-if="formData.transferType === 1">
        <el-form-item label="原部门ID"><el-input-number v-model="formData.oldDeptId" :min="0" controls-position="right" /></el-form-item>
        <el-form-item label="新部门ID"><el-input-number v-model="formData.newDeptId" :min="0" controls-position="right" /></el-form-item>
        <el-form-item label="原岗位ID"><el-input-number v-model="formData.oldPostId" :min="0" controls-position="right" /></el-form-item>
        <el-form-item label="新岗位ID"><el-input-number v-model="formData.newPostId" :min="0" controls-position="right" /></el-form-item>
      </template>
      <!-- 调薪相关 -->
      <template v-if="formData.transferType === 2">
        <el-form-item label="原薪资"><el-input-number v-model="formData.oldSalary" :precision="2" :min="0" controls-position="right" /></el-form-item>
        <el-form-item label="新薪资"><el-input-number v-model="formData.newSalary" :precision="2" :min="0" controls-position="right" /></el-form-item>
      </template>
      <!-- 晋升/降级 -->
      <template v-if="formData.transferType === 3 || formData.transferType === 4">
        <el-form-item label="原职级"><el-input-number v-model="formData.oldJobLevel" :min="0" controls-position="right" /></el-form-item>
        <el-form-item label="新职级"><el-input-number v-model="formData.newJobLevel" :min="0" controls-position="right" /></el-form-item>
      </template>
      <el-form-item label="异动原因" prop="reason">
        <el-input v-model="formData.reason" type="textarea" placeholder="请输入异动原因" :rows="3" />
      </el-form-item>
      <el-form-item label="附件" prop="attachmentUrls">
        <el-input v-model="formData.attachmentUrls" placeholder="附件URL" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { EmployeeTransferApi } from '@/api/system/hr/employeeTransfer'
import type { EmployeeTransferVO } from '@/api/system/hr/employeeTransfer'

defineOptions({ name: 'TransferForm' })

const message = useMessage()
const { t } = useI18n()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<EmployeeTransferVO>>({})
const formRules = reactive({
  employeeId: [{ required: true, message: '请输入员工ID', trigger: 'blur' }],
  transferType: [{ required: true, message: '请选择异动类型', trigger: 'change' }],
  effectiveDate: [{ required: true, message: '请选择生效日期', trigger: 'change' }],
  reason: [{ required: true, message: '请输入异动原因', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? '新建员工异动' : type === 'update' ? '编辑员工异动' : '员工异动详情'
  formData.value = {}
  if (id) {
    formLoading.value = true
    try { formData.value = await EmployeeTransferApi.getTransfer(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as EmployeeTransferVO
    if (formType.value === 'create') { await EmployeeTransferApi.createTransfer(data) } else { await EmployeeTransferApi.updateTransfer(data) }
    message.success(t('common.operationSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const emit = defineEmits(['success'])
</script>
